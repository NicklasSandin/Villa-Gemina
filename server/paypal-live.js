import {verifyPassword} from './auth.js';
import {HttpError,bad,newId,uuid} from './validation.js';
import {transaction} from './database.js';
import {seal,unseal,instruction} from './payments.js';

const host='https://api-m.paypal.com';
const shop='https://www.villagemina.store';
const hook=shop+'/api/gemina?action=paypal-notify';
const events=['CHECKOUT.ORDER.APPROVED','PAYMENT.CAPTURE.COMPLETED'];
const one=async(db,q,args=[])=>(await db.query(q,args)).rows[0];
const valid=x=>typeof x==='string'&&/^[A-Z0-9]{8,32}$/.test(x);
const fail=m=>{throw new HttpError(409,m)};
const unavailable=()=>{throw new HttpError(503,'PayPal kunde inte bekräfta åtgärden. Kontrollera status innan du försöker igen.')};
async function call(send,path,options){
 try{
  const r=await send(host+path,{...options,redirect:'error',signal:AbortSignal.timeout(4500)});
  if(r.ok)return await r.json();
 }catch{}
 unavailable();
}
async function client(send,credentials){
 const auth=Buffer.from(credentials.client+':'+credentials.key).toString('base64');
 const token=await call(send,'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+auth,'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});
 if(!token.access_token)unavailable();
 return (path,body,id)=>call(send,path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token.access_token,
  'Content-Type':'application/json',Prefer:'return=representation',...(id?{'PayPal-Request-Id':id}:{})},body:body?JSON.stringify(body):undefined});
}
const config=async(db,cfg)=>{
 const row=await one(db,"SELECT sealed FROM vg_automation WHERE kind='paypal-live'");
 return row?unseal(cfg.secret,row.sealed):null;
};
export async function enabled(db,cfg){
 try{return cfg.configured&&!!(await config(db,cfg))?.webhook}catch{return false}
}
export async function connect(db,b,cfg,send){
 if(!verifyPassword(cfg,b.password))throw new HttpError(403,'Kontrollera administratörslösenordet.');
 return transaction(db,async c=>{
  await c.query("LOCK TABLE vg_automation IN SHARE ROW EXCLUSIVE MODE");
  if(await one(c,"SELECT id FROM vg_payments WHERE provider='paypal' AND invoice IS NULL AND state='open' LIMIT 1"))fail('Stäm av öppna PayPal-order först.');
  if(b.disable===true){
   await c.query("DELETE FROM vg_automation WHERE kind='paypal-live'");
   return {notice:'PayPal Live är avstängt. Ta bort webhook och återkalla nycklar i PayPal om det behövs.'};
  }
  if(![b.client,b.key].every(x=>typeof x==='string'&&/^[A-Za-z0-9._-]{24,256}$/.test(x))||!valid(b.merchant)||b.checked!==true)bad('Kontrollera Live-uppgifterna och bekräfta mottagaren.');
  const s={client:b.client,key:b.key,merchant:b.merchant};
  const api=await client(send,s);
  const hooks=await api('/v1/notifications/webhooks');
  let w=hooks.webhooks?.find(x=>x.url===hook);
  if(!w)w=await api('/v1/notifications/webhooks',{url:hook,event_types:events.map(name=>({name}))});
  if(!w?.id||w.url!==hook||!events.every(name=>w.event_types?.some(e=>e.name===name||e.name==='*')))fail('Kontrollera webhookens URL och händelser i PayPal.');
  s.webhook=w.id;
  await c.query("INSERT INTO vg_automation(kind,sealed) VALUES('paypal-live',$1) ON CONFLICT(kind) DO UPDATE SET sealed=EXCLUDED.sealed",[seal(cfg.secret,s)]);
  return {notice:'PayPal Live anslutet för nya betalningslänkar.'};
 });
}
const money=p=>({currency_code:'EUR',value:(p.amount/100).toFixed(2)});
const matches=(a,p)=>a?.currency_code==='EUR'&&a.value===money(p).value;
function verify(o,p,s){
 const u=o.purchase_units?.[0];
 if(!valid(o.id)||(p.pp_order&&o.id!==p.pp_order)||o.intent!=='CAPTURE'||o.purchase_units?.length!==1||
  u?.reference_id!==p.id||u.payee?.merchant_id!==s.merchant||!matches(u.amount,p))fail('Fel mottagare, belopp, valuta eller PayPal-order.');
 return u;
}
const lookup=`SELECT p.*,o.delivery,o.ref,o.contact_name,o.status,o.total_cents,o.shipping_cents FROM vg_payments p
 JOIN vg_orders o ON p.order_id=o.id WHERE p.provider='paypal' AND p.invoice IS NULL AND p.id=$1`;
const check=p=>{
 if(!p||p.state!=='open'||p.status!=='confirmed'||!p.delivery||p.amount!==p.total_cents+p.shipping_cents)fail('Betalningen är inte öppen.');
};
export async function start(db,b,cfg,send){
 const info=await instruction(db,b,cfg);
 if(!info.checkout||info.state!=='open')bad('Ogiltig länk.');
 return transaction(db,async c=>{
  const p=await one(c,lookup+' FOR UPDATE OF p',[b.token.split('.')[0]]);
  check(p);
  if(p.pp_capture_started||Date.parse(p.expires)<=Date.now())fail('Kontrollera betalningsstatus.');
  if(p.pp_order)return {url:p.pp_approval,order:p.pp_order};
  const s=await config(c,cfg);if(!s)unavailable();
  const api=await client(send,s),d=p.delivery;
  const o=await api('/v2/checkout/orders',{intent:'CAPTURE',purchase_units:[{reference_id:p.id,invoice_id:p.id,
   description:'Villa Gemina '+p.ref,amount:money(p),shipping:{name:{full_name:p.contact_name},
    address:{address_line_1:d.address,admin_area_2:d.city,postal_code:d.postcode||undefined,country_code:d.country}}}],
   payment_source:{paypal:{experience_context:{landing_page:'GUEST_CHECKOUT',shipping_preference:'SET_PROVIDED_ADDRESS',user_action:'PAY_NOW',
    return_url:shop+'/pay.html?pp=return',cancel_url:shop+'/pay.html?pp=cancel'}}}},p.id);
  verify(o,p,s);
  const url=o.links?.find(x=>['payer-action','approve'].includes(x.rel))?.href;
  if(!url||!/^https:\/\/www\.paypal\.com\//.test(url))unavailable();
  await c.query('UPDATE vg_payments SET pp_order=$2,pp_approval=$3 WHERE id=$1',[p.id,o.id,url]);
  return {url,order:o.id};
 });
}
// Only a server lookup at PayPal can authorize capture. Reserve before remote I/O so
// a lost response cannot allow a second invoice, a void or a replacement payment.
async function reconcile(db,id,order,s,api){
 const p=await one(db,lookup,[id]);
 if(!p||p.pp_order!==order||!valid(order))fail('Okänd order.');
 if(p.state==='paid')return {state:'paid'};
 check(p);
 const path='/v2/checkout/orders/'+order;
 let o=await api(path);
 verify(o,p,s);
 if(o.status==='APPROVED'){
  const reserved=await one(db,`UPDATE vg_payments SET pp_capture_started=true WHERE id=$1 AND pp_order=$2
   AND state='open' AND (expires>now() OR pp_capture_started) RETURNING id`,[id,order]);
  if(!reserved)fail('Kontrollera orderstatus.');
  o=await api(path+'/capture',{},'vg-'+order);
 }
 const captures=verify(o,p,s).payments?.captures;
 const cap=captures?.[0];
 if(o.status!=='COMPLETED'||captures?.length!==1||cap?.status!=='COMPLETED'||!valid(cap.id)||!matches(cap.amount,p))return {state:'waiting'};
 const f=cap.seller_receivable_breakdown?.paypal_fee;
 const fee=f?.currency_code==='EUR'&&/^\d+\.\d{2}$/.test(f.value)?Math.round(Number(f.value)*100):null;
 return transaction(db,async c=>{
  const updated=await one(c,`UPDATE vg_payments SET state='paid',paid_at=now(),receipt=$3,pp_fee=$4,pp_approval=NULL
   WHERE id=$1 AND pp_order=$2 AND state='open' RETURNING order_id`,[id,order,cap.id,fee]);
  if(updated)await c.query("INSERT INTO vg_audit(id,action,target) VALUES($1,'payment:paypal', $2)",[newId(),updated.order_id]);
  else if(!await one(c,"SELECT id FROM vg_payments WHERE id=$1 AND state='paid' AND receipt=$2",[id,cap.id]))fail('Stäm av betalningen manuellt.');
  return {state:'paid'};
 });
}
export async function sync(db,b,cfg,send,admin=false){
 if(!admin)await instruction(db,b,cfg);
 const id=uuid(admin?b.id:b.token.split('.')[0]);
 const row=await one(db,lookup,[id]);
 if(!row?.pp_order||row.pp_order!==b.order)bad('Ogiltig order.');
 const s=await config(db,cfg);if(!s)unavailable();
 const r=await reconcile(db,id,b.order,s,await client(send,s));
 return {...r,notice:r.state==='paid'?'Betalningen är verifierad.':'PayPal har inte bekräftat betalningen ännu.'};
}
export async function notify(db,req,e,cfg,send){
 if(!events.includes(e.event_type))return {ok:true};
 const order=e.event_type===events[0]?e.resource?.id:e.resource?.supplementary_data?.related_ids?.order_id;
 if(!valid(order))bad('Invalid order');
 const p=await one(db,"SELECT id FROM vg_payments WHERE pp_order=$1 AND state='open'",[order]);
 if(!p)return {ok:true};
 const get=n=>req.headers.get('paypal-'+n);
 const cert=get('cert-url');
 if(!/^https:\/\/api(?:-m)?\.paypal\.com\/v1\/notifications\/certs\/[\w-]+$/.test(cert||'')||!get('transmission-sig'))bad('Invalid headers');
 const s=await config(db,cfg);if(!s)unavailable();
 const api=await client(send,s);
 const v=await api('/v1/notifications/verify-webhook-signature',{auth_algo:get('auth-algo'),cert_url:cert,
  transmission_id:get('transmission-id'),transmission_sig:get('transmission-sig'),transmission_time:get('transmission-time'),
  webhook_id:s.webhook,webhook_event:e});
 if(v.verification_status!=='SUCCESS')bad('Invalid signature');
 const r=await reconcile(db,p.id,order,s,api);
 if(r.state!=='paid')unavailable();
 return {ok:true};
}

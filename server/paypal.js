// This adapter can only reach PayPal Sandbox. No production order or ledger writes.
import {newId,HttpError,bad} from './validation.js';
import {verifyPassword} from './auth.js';
import {seal,unseal} from './payments.js';
import {transaction} from './database.js';

const base='https://api-m.sandbox.paypal.com';
const back='https://www.villagemina.store/admin.html#payments';
const kind='paypal-test';
const one=async c=>(await c.query('SELECT sealed FROM vg_automation WHERE kind=$1',[kind])).rows[0];
const fail=m=>{throw new HttpError(409,m)};
const idOK=s=>typeof s==='string'&&/^[A-Z0-9]{8,32}$/.test(s);
const rightAmount=a=>a?.currency_code==='EUR'&&a.value==='10.00';
function summary(s){
 return {connected:!!s,state:s?.state||'off',order:s?.order||null,approval:s?.state==='waiting'?s.approval:null,receipt:s?.receipt||null};
}
export async function sandboxStatus(db,cfg){
 const row=await one(db);
 try{return summary(row?unseal(cfg.secret,row.sealed):null)}
 catch{return {connected:false,state:'locked'}}
}
async function request(send,path,init){
 try{
  const r=await send(base+path,{...init,signal:AbortSignal.timeout(5500),redirect:'error'});
  if(r.ok)return await r.json();
 }catch{}
 throw new HttpError(502,'PayPal Sandbox kunde inte bekräfta anropet. Kontrollera testnycklarna och försök igen.');
}
export async function sandbox(db,cfg,b,send){
 if(!['connect','disconnect','create','check'].includes(b.op))bad('Okänd teståtgärd.');
 const config=['connect','disconnect'].includes(b.op);
 if(config&&!verifyPassword(cfg,b.password))throw new HttpError(403,'Kontrollera administratörslösenordet.');
 return transaction(db,async c=>{
  await c.query('SELECT pg_advisory_xact_lock(78421002)');
  if(b.op==='disconnect'){
   await c.query('DELETE FROM vg_automation WHERE kind=$1',[kind]);
   return {notice:'Testappen är frånkopplad. Inga nycklar har återkallats hos PayPal.'};
  }
  const row=await one(c);
  let s;
  if(config){
   if(![b.client,b.key].every(v=>typeof v==='string'&&/^[a-zA-Z0-9._-]{24,256}$/.test(v)))bad('Ange Client ID och Secret från Sandbox.');
   s={client:b.client,key:b.key,state:'ready'};
  }else{
   if(!row)fail('Anslut testappen först.');
   s=unseal(cfg.secret,row.sealed);
   if(b.op==='check'&&(!idOK(s.order)||s.order!==b.order))fail('Uppdatera testsidan.');
   if(b.op==='check'&&s.receipt)return {notice:'Testbetalningen är redan registrerad.'};
   if(b.op==='create'&&s.state==='waiting'&&Date.now()-s.created<10800000)fail('Öppna den befintliga testordern först.');
  }
  const auth=Buffer.from(s.client+':'+s.key).toString('base64');
  const oauth=await request(send,'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+auth,'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});
  if(!oauth.access_token)fail('PayPal nekade åtkomst.');
  const api=(path,body,key)=>request(send,'/v2/checkout/orders'+path,{
   method:body?'POST':'GET',headers:{Authorization:'Bearer '+oauth.access_token,'Content-Type':'application/json',Prefer:'return=representation',...(key?{'PayPal-Request-Id':key}:{})},
   body:body?JSON.stringify(body):undefined});
  let notice='PayPal Sandbox är anslutet. Inga riktiga betalningar har aktiverats.';
  if(b.op==='create'){
   const ref=newId();
   const o=await api('',{intent:'CAPTURE',purchase_units:[{reference_id:ref,description:'Villa Gemina - Sandbox test',amount:{currency_code:'EUR',value:'10.00'}}],
    payment_source:{paypal:{experience_context:{shipping_preference:'NO_SHIPPING',user_action:'PAY_NOW',return_url:back,cancel_url:back}}}},ref);
   const href=o.links?.find(l=>['payer-action','approve'].includes(l.rel))?.href;
   if(!idOK(o.id)||!href||new URL(href).origin!=='https://www.sandbox.paypal.com')fail('Ingen giltig testlänk från PayPal.');
   s={client:s.client,key:s.key,ref,order:o.id,approval:href,created:Date.now(),state:'waiting'};
   notice='Öppna testkassan och använd ett separat köparkonto i Sandbox.';
  }
  if(b.op==='check'){
   const path='/'+s.order;
   const verify=o=>{
    const u=o.purchase_units?.[0];
    if(o.id!==s.order||o.purchase_units?.length!==1||u?.reference_id!==s.ref||!rightAmount(u.amount))fail('Fel testorder, belopp eller valuta. Ingen betalning registrerad.');
    return u;
   };
   let o=await api(path);
   verify(o);
   if(o.status==='APPROVED')o=await api(path+'/capture',{},'vg-'+s.order);
   const captures=verify(o).payments?.captures;
   const cap=captures?.[0];
   if(o.status!=='COMPLETED'||captures?.length!==1||cap?.status!=='COMPLETED'||!idOK(cap.id)||!rightAmount(cap.amount))fail('Testbetalningen är inte slutförd. Kontrollera den i PayPal Sandbox.');
   s.state='completed';s.receipt=cap.id;delete s.approval;
   notice='Testbetalningen på 10,00 EUR är verifierad. Ingen kundorder har ändrats.';
  }
  await c.query('INSERT INTO vg_automation(kind,sealed) VALUES($1,$2) ON CONFLICT(kind) DO UPDATE SET sealed=EXCLUDED.sealed',[kind,seal(cfg.secret,s)]);
  return {notice};
 });
}

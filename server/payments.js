import {createCipheriv,createDecipheriv,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {transaction} from './database.js';
import {HttpError,bad,text,integer,uuid,newId} from './validation.js';
import {verifyPassword} from './auth.js';
import {retailById} from '../data/retail.js';

const one=async(c,q,a=[])=>(await c.query(q,a)).rows[0];
const conflict=m=>{throw new HttpError(409,m)};
const sign=(secret,value)=>createHmac('sha256',secret).update('vg-pay-v1/'+value).digest();
const audit=(c,action,id)=>c.query('INSERT INTO vg_audit(id,action,target) VALUES($1,$2,$3)',[newId(),'payment:'+action,id]);
const active=c=>one(c,'SELECT * FROM vg_bank WHERE active');
const bankKey=secret=>sign(secret,'bank');
function seal(secret,value){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',bankKey(secret),iv);
 const bytes=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString('base64');
}
function unseal(secret,value){
 const b=Buffer.from(value,'base64'),d=createDecipheriv('aes-256-gcm',bankKey(secret),b.subarray(0,12));
 d.setAuthTag(b.subarray(12,28));
 return JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString());
}
function bankFields(b){
 const holder=text(b.holder,'Kontohavare',{min:2,max:120});
 const iban=text(b.iban,'IBAN',{min:15,max:55}).replace(/\s/g,'').toUpperCase();
 const bic=text(b.bic,'BIC',{max:15}).toUpperCase();
 if(/[\x00-\x1f]/.test(holder)||!/^([A-Z]{2})[0-9]{2}[A-Z0-9]{11,30}$/.test(iban))bad('Kontrollera namn och IBAN.');
 if(bic&&!/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic))bad('Ogiltig BIC.');
 let rem=0;
 for(const ch of iban.slice(4)+iban.slice(0,4))rem=(rem*(ch<='9'?10:100)+(ch<='9'?Number(ch):ch.charCodeAt(0)-55))%97;
 if(rem!==1)bad('IBAN har fel kontrollsiffror.');
 return {holder,iban,bic};
}
export {seal,unseal,token};
const token=(secret,id)=>id+'.'+sign(secret,'link/'+id).toString('base64url');
export async function instruction(db,body,cfg){
 const invalid=()=>{throw new HttpError(404,'Invalid or expired link')};
 if(!cfg.configured||typeof body.token!=='string'||!/^[a-f0-9-]{36}\.[\w-]{43}$/.test(body.token))invalid();
 const id=uuid(body.token.split('.')[0]);
 if(!timingSafeEqual(Buffer.from(body.token),Buffer.from(token(cfg.secret,id))))invalid();
 const p=await one(db,`SELECT p.provider,p.pp_capture_started,p.state,p.amount,p.expires,o.ref,o.total_cents,o.shipping_cents,b.sealed,
   o.status FROM vg_payments p JOIN vg_orders o ON o.id=p.order_id LEFT JOIN vg_bank b ON b.id=p.bank_id
   WHERE p.id=$1 AND (p.provider='wise' OR p.invoice IS NULL)`,[id]);
 if(!p||p.state==='void')invalid();
 const result={ref:p.ref,state:p.state,amount:p.amount,goods:p.total_cents,shipping:p.shipping_cents};
 if(p.provider==='paypal')Object.assign(result,{checkout:true,processing:p.pp_capture_started});
 if(p.state!=='open')return result;
 if(p.status!=='confirmed'||Date.parse(p.expires)<=Date.now()||p.amount!==p.total_cents+p.shipping_cents)invalid();
 if(result.checkout)return {...result,expires:p.expires};
 return {...result,expires:p.expires,...unseal(cfg.secret,p.sealed)};
}
const cents=(n,label)=>integer(n,label,0,20000000);
const code=v=>text(v,'Referens',{min:2,max:100}).toUpperCase();
export async function payments(db,b,cfg,env,inside=null){
 const paypal=env.PAYPAL_INVOICING_ENABLED==='true';
 if(!b){
  const bank=await active(db);
  const list=(await db.query(`SELECT p.*,o.ref,o.contact_email,o.status,b.suffix FROM vg_payments p
    JOIN vg_orders o ON o.id=p.order_id LEFT JOIN vg_bank b ON b.id=p.bank_id
    ORDER BY p.created_at DESC`)).rows;
  let details=null;
  if(bank){
   try{details={id:bank.id,suffix:bank.suffix,...unseal(cfg.secret,bank.sealed)}}
   catch{details={suffix:bank.suffix,holder:'Kontot kan inte läsas. Kontrollera servernyckeln innan du fortsätter.',locked:true}}
  }
  return {paypal,bank:details,
   list:list.map(p=>({...p,token:(p.provider==='wise'||!p.invoice)&&p.state==='open'?token(cfg.secret,p.id):null}))};
 }
 const run=async c=>{
  if(b.op==='bank'||b.op==='disable'){
   if(!verifyPassword(cfg,b.password))throw new HttpError(403,'Kontrollera administratörslösenordet.');
   await c.query('LOCK TABLE vg_bank IN SHARE ROW EXCLUSIVE MODE');
   if(await one(c,"SELECT id FROM vg_payments WHERE provider='wise' AND state='open' LIMIT 1"))
    conflict('Stäm av eller makulera öppna Wise-underlag innan du ändrar kontot.');
   await c.query('UPDATE vg_bank SET active=false WHERE active');
   const id=newId();
   if(b.op==='bank'){
    const value=bankFields(b);
    if(b.checked!==true)bad('Bekräfta EUR-kontot i Wise.');
    await c.query('INSERT INTO vg_bank(id,sealed,suffix,active) VALUES($1,$2,$3,true)',[id,seal(cfg.secret,value),value.iban.slice(-4)]);
   }
   await audit(c,b.op,id);return {ok:true};
  }
  const id=uuid(b.id),o=await one(c,'SELECT * FROM vg_orders WHERE id=$1 FOR UPDATE',[id]);
  if(!o||!o.delivery)bad('Välj en leveransorder.');
  const p=await one(c,'SELECT * FROM vg_payments WHERE order_id=$1 FOR UPDATE',[id]);
  if(b.op==='issue'){
   if(o.status!=='confirmed'||o.shipping_cents==null||p&&p.state!=='void')conflict('Kontrollera orderstatus, frakt och befintlig betalning.');
   const live=b.provider==='paypal'&&b.checkout===true;
   if(o.delivery.payment&&o.delivery.payment!==b.provider)conflict('Välj kundens önskade betalsätt.');
   if(live&&!await one(c,"SELECT kind FROM vg_automation WHERE kind='paypal-live' FOR SHARE"))bad('Anslut PayPal Live först.');
   if(b.provider!=='wise'&&!(b.provider==='paypal'&&(paypal||live)))bad('Betalsättet är inte aktiverat.');
   const amount=o.total_cents+o.shipping_cents;
   if(b.amount!==amount||b.checked!==true)bad('Bekräfta totalsumman och att ordern kan levereras.');
   const lines=(await c.query(`SELECT i.*,d.cost_cents,d.extra_cents,d.vat_bp,d.stage,d.supplier
     FROM vg_order_items i LEFT JOIN vg_purchasing d ON i.product_id=d.product_id WHERE order_id=$1`,[id])).rows;
   if(!lines.length||lines.some(l=>!retailById[l.product_id]||retailById[l.product_id].wine))conflict('Vin och oklassificerade varor är spärrade för betalning.');
   const cost=cents(b.shipping_cost,'Fraktkostnad'),vat=integer(b.shipping_vat,'Fraktmoms',0,10000),fee=cents(b.fee,'Betalavgift')+(live?Math.ceil(amount*44/1000)+35:0);
   let net=o.shipping_cents*10000/(10000+vat),expenses=cost+fee;
   for(const l of lines){
    const allocation=o.allocations?.find(a=>a.product_id===l.product_id&&a.site==='supplier');
    if(l.cost_cents==null||l.vat_bp==null||l.stage!=='agreed'||(allocation&&allocation.supplier!==l.supplier))
     conflict('Bekräfta inköpspris, moms och leverantörsavtal för '+l.product_name);
    net+=l.price_cents*l.quantity*10000/(10000+l.vat_bp);
    expenses+=(l.cost_cents+l.extra_cents)*l.quantity;
   }
   const margin=Math.floor(10000*(net-expenses)/net+1e-7);
   if(!net||margin<3500)conflict('Marginal efter kostnader '+(net?margin/100:0)+' %. Minst 35 % krävs.');
   let bank=null,invoice=null;
   if(b.provider==='wise'){
    const a=await one(c,'SELECT * FROM vg_bank WHERE active FOR SHARE');
    if(!a||a.suffix!==b.suffix||a.id!==b.bank_id)conflict('Kontrollera Wise-kontot och uppdatera vyn.');
    unseal(cfg.secret,a.sealed);bank=a.id;
   }else if(!live)invoice=code(b.invoice);
   if(p)await c.query('DELETE FROM vg_payments WHERE order_id=$1 AND state=\'void\'',[id]);
   await c.query(`INSERT INTO vg_payments(id,order_id,provider,bank_id,invoice,state,amount,shipping_cost,shipping_vat,fee,margin_bp,expires)
    VALUES($1,$2,$3,$4,$5,'open',$6,$7,$8,$9,$10,now()+interval '7 days')`,[newId(),id,b.provider,bank,invoice,amount,cost,vat,fee,margin]);
  }else{
   if(!p||b.payment!==p.id||b.checked!==true)conflict('Bekräfta avstämningen och uppdatera betalningen.');
   if(p.provider==='paypal'&&!p.invoice&&p.state==='open'&&(p.pp_capture_started||b.op==='paid'))conflict('Synkronisera betalningen med PayPal först.');
   if(b.op==='renew'&&p.state==='open'&&p.provider==='wise'&&o.status==='confirmed'){
    await c.query("UPDATE vg_payments SET id=$2,mail_state=NULL,mail_started=NULL,mail_id=NULL,expires=now()+interval '7 days' WHERE order_id=$1",[id,newId()]);
   }else if(b.op==='void'&&p.state==='open'){
    await c.query("UPDATE vg_payments SET state='void' WHERE order_id=$1",[id]);
   }else if((b.op==='paid'&&p.state==='open'&&o.status==='confirmed')||(b.op==='refunded'&&p.state==='paid')){
    if(cents(b.amount,'Belopp')!==p.amount||b.currency!=='EUR')bad('Endast exakt hela beloppet i EUR kan registreras.');
    const receipt=code(b.receipt);
    if(b.op==='paid')await c.query("UPDATE vg_payments SET state='paid',receipt=$2,paid_at=now() WHERE order_id=$1",[id,receipt]);
    else await c.query("UPDATE vg_payments SET state='refunded',refund=$2,refunded_at=now() WHERE order_id=$1",[id,receipt]);
   }else conflict('Ogiltig ändring av betalstatus.');
  }
  await audit(c,b.op,id);return {ok:true};
 };
 if(inside)return run(inside);
 return transaction(db,run).catch(e=>{if(e.code==='23505')conflict('Referensen är redan registrerad.');throw e});
}

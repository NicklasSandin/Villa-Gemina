import {verify} from 'node:crypto';
import {verifyPassword} from './auth.js';
import {bad,email,HttpError,uuid,newId,text} from './validation.js';
import {transaction} from './database.js';
import {seal,unseal,token} from './payments.js';

const one=async(c,q,a=[])=>(await c.query(q,a)).rows[0];
const record=(c,action,id)=>c.query('INSERT INTO vg_audit(id,action,target) VALUES($1,$2,$3)',[newId(),'automation:'+action,id]);
const fail=message=>{throw new HttpError(409,message)};
const bank=c=>one(c,'SELECT id,suffix FROM vg_bank WHERE active');
async function settings(db,cfg,env){
 const account=await bank(db);
 const data={account};
 if(env.RESEND_API_KEY&&(env.PAYMENT_FROM||env.RFQ_FROM))data.mail={key:env.RESEND_API_KEY,from:env.PAYMENT_FROM||env.RFQ_FROM};
 for(const row of (await db.query('SELECT * FROM vg_automation')).rows){
  if(row.kind==='wise'&&row.bank_id!==account?.id)continue;
  try{data[row.kind]=unseal(cfg.secret,row.sealed)}catch{data[row.kind]=null}
 }
 return data;
}
export async function status(db,cfg,env){
 const {account,mail,wise,['paypal-live']:live}=await settings(db,cfg,env);
 return {live:!!live?.webhook,account,from:mail?.from||'',watch:!!wise,automatic:!!(wise?.details&&env.WISE_INCOMING_TOKEN)};
}
export async function events(db){
 return (await db.query('SELECT * FROM vg_wise_events WHERE NOT reviewed ORDER BY occurred DESC LIMIT 100')).rows;
}
export async function setup(db,b,cfg){
 if(b.kind==='review'){
  const movement=text(b.movement,'ID',{min:1,max:110});
  await db.query('UPDATE vg_wise_events SET reviewed=true WHERE movement=$1',[movement]);
  return {ok:true};
 }
 if(!verifyPassword(cfg,b.password))throw new HttpError(403,'Kontrollera administratörslösenordet.');
 if(!['wise','mail'].includes(b.kind))bad('Ogiltig tjänst.');
 return transaction(db,async c=>{
  let value,bankId=null;
  if(b.disable===true)value=null;
  else if(b.kind==='mail'){
   const from=email(b.from);
   if(!/^[^@]+@([a-z0-9-]+\.)*villagemina\.store$/.test(from)||!/^re_[\w-]{8,256}$/.test(b.key||''))bad('Kontrollera avsändaren och Resend-nyckeln.');
   value={from,key:b.key};
  }else{
   const a=await bank(c);if(!a)fail('Aktivera Wise först.');
   bankId=a.id;
   const number=x=>{if(!/^[1-9]\d{0,17}$/.test(x||''))bad('Ange numeriska ID från Wise.');return String(x)};
   value={subscription:uuid(b.subscription),profile:number(b.profile),balance:number(b.balance),details:b.details?number(b.details):null};
  }
  await c.query('INSERT INTO vg_automation(kind,sealed,bank_id) VALUES($1,$2,$3) ON CONFLICT(kind) DO UPDATE SET sealed=EXCLUDED.sealed,bank_id=EXCLUDED.bank_id',[b.kind,seal(cfg.secret,value),bankId]);
  await record(c,b.kind,newId());return {ok:true};
 });
}
const copy={
 sv:['Betalningsuppgifter','Din order är bekräftad. Totalt inklusive frakt','Öppna länken för SEPA-uppgifter. Ange orderreferensen och betala bara en gång.','Giltig till'],
 en:['Payment instructions','Your order is confirmed. Total including delivery','Open the link for SEPA details. Include the order reference and pay only once.','Valid until'],
 es:['Datos de pago','Tu pedido está confirmado. Total con envío','Abre el enlace para consultar los datos SEPA. Incluye la referencia del pedido y paga una sola vez.','Válido hasta']
};
export async function sendLink(db,payment,cfg,env,transport){
 const {mail}=await settings(db,cfg,env);
 if(!mail)fail('Anslut Resend under Betalningar först.');
 const p=await one(db,`UPDATE vg_payments p SET mail_state='sending',mail_started=COALESCE(mail_started,now())
  FROM vg_orders o JOIN vg_customers c ON c.id=o.customer_id
  WHERE p.id=$1 AND o.id=p.order_id AND o.status='confirmed' AND p.state='open' AND (p.provider='wise' OR p.invoice IS NULL) AND NOT COALESCE(p.pp_capture_started,false)
   AND p.expires>now() AND (mail_started IS NULL OR mail_started>now()-interval '23 hours')
   AND (mail_state IS NULL OR mail_state IN ('queued','failed') OR (mail_state='sending' AND mail_started<now()-interval '2 minutes'))
  RETURNING p.provider,p.id,p.amount,p.expires,o.ref,o.contact_email,c.language`,[uuid(payment)]);
 if(!p)fail('Utskicket är redan hanterat eller länken behöver förnyas.');
 const t=copy[p.language]||copy.en;
 const url='https://www.villagemina.store/pay.html#'+token(cfg.secret,p.id);
 const content=[t[1]+' '+(p.amount/100).toFixed(2)+' EUR.',p.ref,p.provider==='paypal'?({sv:'Betala via PayPal med länken nedan.',es:'Paga con PayPal mediante el siguiente enlace.'}[p.language]||'Pay via PayPal using the link below.'):t[2],url,t[3]+' '+new Date(p.expires).toISOString().slice(0,16).replace('T',' ')+' UTC','Villa Gemina'].join('\n\n');
 let sent=null;
 try{
  const r=await transport('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(9000),
   headers:{Authorization:'Bearer '+mail.key,'Content-Type':'application/json','Idempotency-Key':'vg-sepa-'+p.id},
   body:JSON.stringify({to:[p.contact_email],from:mail.from,reply_to:cfg.email,subject:'Villa Gemina · '+t[0]+' · '+p.ref,text:content})});
  if(r.ok)sent=(await r.json()).id||null;
 }catch{}
 await db.query("UPDATE vg_payments SET mail_state=$2,mail_id=$3 WHERE id=$1 AND mail_state='sending'",[p.id,sent?'sent':'failed',sent]);
 return {ok:true,notice:sent?'Betalningsmejlet har tagits emot av Resend.':'Kunde inte bekräfta utskicket. Kontrollera Resend och försök igen under Betalningar.'};
}
// Wise production verification key from docs.wise.com/guides/developer/webhooks/event-handling
const pub=`-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAvO8vXV+JksBzZAY6GhSO
XdoTCfhXaaiZ+qAbtaDBiu2AGkGVpmEygFmWP4Li9m5+Ni85BhVvZOodM9epgW3F
bA5Q1SexvAF1PPjX4JpMstak/QhAgl1qMSqEevL8cmUeTgcMuVWCJmlge9h7B1CS
D4rtlimGZozG39rUBDg6Qt2K+P4wBfLblL0k4C4YUdLnpGYEDIth+i8XsRpFlogx
CAFyH9+knYsDbR43UJ9shtc42Ybd40Afihj8KnYKXzchyQ42aC8aZ/h5hyZ28yVy
Oj3Vos0VdBIs/gAyJ/4yyQFCXYte64I7ssrlbGRaco4nKF3HmaNhxwyKyJafz19e
HwIDAQAB
-----END PUBLIC KEY-----`;
export async function wiseHook(req,getDb,cfg,env,transport,publicKey=pub){
 const sig=req.headers.get('x-signature-sha256');
 if(!sig||sig.length>1024||Number(req.headers.get('content-length'))>64000)bad('Invalid webhook');
 const bytes=Buffer.from(await req.arrayBuffer());
 if(bytes.length>64000||!verify('RSA-SHA256',bytes,publicKey,Buffer.from(sig,'base64')))throw new HttpError(403,'Invalid signature');
 const e=JSON.parse(bytes.toString()),d=e.data;
 const ack={status:'ok'};
 if(req.headers.has('x-test-notification')||!cfg.configured)return ack;
 const db=await getDb(),{account,wise}=await settings(db,cfg,env);
 if(!account||!wise||e.subscription_id!==wise.subscription)return ack;
 let movement,amount,occurred,ref=null;
 if(e.event_type==='balances#update'){
  if(d.transaction_type!=='credit'||d.currency!=='EUR'||String(d.resource?.profile_id)!==wise.profile||
   String(d.balance_id)!==wise.balance||!Number.isSafeInteger(d.step_id)||d.step_id<=0)return ack;
  movement='STEP-'+d.step_id;amount=d.amount;occurred=d.occurred_at;
 }else if(e.event_type==='incoming-transfer#credited'&&wise.details&&env.WISE_INCOMING_TOKEN){
  const id=uuid(d.incoming_transfer_id);
  const r=await transport('https://api.wise.com/2026Q4/incoming-transfers/'+id,{redirect:'error',signal:AbortSignal.timeout(8000),headers:{Authorization:'Bearer '+env.WISE_INCOMING_TOKEN}});
  if(!r.ok)throw new HttpError(503,'Wise lookup failed');
  const t=await r.json();
  if(t.id!==id||t.state!=='CREDITED'||String(t.profileId)!==wise.profile||String(t.balanceId)!==wise.balance||
   String(t.accountDetailsId)!==wise.details||t.amounts?.credited?.currency!=='EUR'||!['SEPA','SEPA_INSTANT'].includes(t.scheme))return ack;
  movement='IN-'+id;amount=t.amounts.credited.value;occurred=t.creditedTime;
  const value=String(t.unstructuredReference||'').trim().toUpperCase();
  if(/^VG-O-[A-F0-9]{12}$/.test(value))ref=value;
 }else return ack;
 const cents=Math.round(Number(amount)*100);
 if(!Number.isSafeInteger(cents)||cents<=0||Math.abs(Number(amount)*100-cents)>0.00001||!Number.isFinite(Date.parse(occurred))||Date.parse(occurred)>Date.now()+60000)return ack;
 await transaction(db,async c=>{
  const added=await one(c,'INSERT INTO vg_wise_events(movement,bank_id,amount,occurred,ref) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING movement',[movement,account.id,cents,occurred,ref]);
  if(!added||!ref)return;
  const order=await one(c,"SELECT * FROM vg_orders WHERE ref=$1 AND status='confirmed' FOR UPDATE",[ref]);
  if(!order||order.total_cents+order.shipping_cents!==cents)return;
  const updated=await one(c,`UPDATE vg_payments SET state='paid',paid_at=$4,receipt=$5 WHERE order_id=$1 AND bank_id=$2 AND amount=$3
   AND provider='wise' AND state='open' AND created_at<=$4 AND expires>=$4 AND expires>now() RETURNING id`,[order.id,account.id,cents,occurred,movement]);
  if(updated){
   await c.query('UPDATE vg_wise_events SET matched=true WHERE movement=$1',[movement]);
   await record(c,'wise-paid',order.id);
  }
 });
 return ack;
}

export async function bookingMail(db,cfg,env,transport,ref,b){
 try{
  const {mail}=await settings(db,cfg,env);
  if(!mail)throw Error();
  const copy={
   sv:['Vi har fått din bokningsförfrågan','Vi återkommer om tillgänglighet och pris. Bokningen är ännu inte bekräftad.','MC-tur'],
   en:['We received your booking request','We will contact you about availability and price. Your booking is not yet confirmed.','Motorcycle tour'],
   es:['Hemos recibido tu solicitud de reserva','Te contactaremos para confirmar disponibilidad y precio. Tu reserva aún no está confirmada.','Ruta en moto']
  };
  const t=Object.hasOwn(copy,b.language)?copy[b.language]:copy.en;
  const place=b.destination==='caravaca'?'Caravaca de la Cruz':'Priego de Córdoba';
  const details=label=>[ref,place,b.service==='motor-tour'?label:b.service,b.date,'× '+b.guests].join(' · ');
  async function send(role,to,reply,title,body){
   for(let i=0;i<2;i++){
    try{
     const r=await transport('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(6000),
      headers:{Authorization:'Bearer '+mail.key,'Content-Type':'application/json','Idempotency-Key':'vg-booking-'+ref+'-'+role},
      body:JSON.stringify({from:mail.from,to:[to],reply_to:reply,subject:'Villa Gemina · '+title+' · '+ref,text:body})});
     if(r.ok&&(await r.json()).id)return true;
     if(r.status<500&&r.status!==429)break;
    }catch{}
    if(!i)await new Promise(resolve=>setTimeout(resolve,1100));
   }
   console.error('Booking email not accepted',ref,role);
   return false;
  }
  const [guest]=await Promise.all([
   send('guest',b.email,cfg.email,t[0],t[0]+'\n\n'+details(t[2])+'\n\n'+t[1]+'\nVilla Gemina'),
   send('admin',env.BOOKING_NOTIFY_TO||cfg.email,b.email,'Ny bokningsförfrågan',details('MC-tur')+'\n'+b.email+'\nSe detaljer i adminportalen.')
  ]);
  return guest;
 }catch{console.error('Booking mail unavailable',ref);return false}
}

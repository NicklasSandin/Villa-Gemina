import {createHmac,timingSafeEqual} from 'node:crypto';
import {transaction} from './database.js';
import {sourcing} from './sourcing.js';
import {retailById} from '../data/retail.js';
import {HttpError,bad,email,integer,text,uuid} from './validation.js';

// Keep supplier contact details and Spanish request payloads server-side.
const addresses={
 'Harinera Las Mercedes':'harimersa@harimersa.es',
 'Aceitunas Lanzas':'grupopedrotirado@gmail.com',
 'Legatum':'info@legatumaove.com',
 'Cortijo La Reina':'comercial@cortijolareina.com',
 'Queserías Villa Vieja':'villavieja@queseriasvillavieja.com',
 'Navisa':'administracion@navisa.es',
 'El Palancar':'queseriaelpalancar@hotmail.com'
};
const vendors=new Map();
const inputs={
  'panis-gemina':'Harina para pan de masa madre, saco de 25 kg',
  'caravaca-pilgrim-bread':'Harina panificable para pan de peregrino, 25 kg',
  'panis-aureus':'Azafrán en hebras para panadería, precio por gramo',
  'panis-olivarum':'Aceituna para panadería, precio por kg escurrido',
  'panis-artolaganus':'AOVE para panadería, 3 × 5 litros',
  'priego-orange-oil-cake':'AOVE para repostería, tarifa por litro',
  'caravaca-heritage-box':'Surtido de dulces para cajas de regalo, por unidad',
  'priego-milflores':'Miel de flores de la Subbética 1 kg, ¿podrían facilitarnos el contacto del apicultor?',
  'honey':'Miel de flores 25 kg o envasada en tarros de 250 g',
  'caravaca-thyme':'Miel de tomillo, 5/10/25 kg o tarros de 250 g'
 };
for(const [id,{direct:d}] of Object.entries(sourcing.entries)){
 if(!d)continue;
 const name=d.name, via=name==='Aceitunas Lanzas';
 if(!vendors.has(name))vendors.set(name,{name,phone:d.phone,url:d.url,address:d.email||addresses[name],via,items:[]});
 const p=retailById[id],size=p.description.es.match(/^([0-9]+ (?:ml|g)) · /)?.[1];
 const label=inputs[id]||p.name_es+(p.wine?(id==='caravaca-wine-8'?' · 50 cl':' · 75 cl'):size?' · '+size:'');
 vendors.get(name).items.push({id,label,ingredient:Boolean(inputs[id]&&id!=='priego-milflores')});
}
function letter(v,reminder){
 return [v.via?'Buenos días, equipo de Grupo Pedro Tirado. Nos interesa su gama de Aceitunas Lanzas.':'Buenos días, equipo de '+v.name+'.',
 '',reminder?'¿Han podido revisar nuestra solicitud de oferta? Agradeceríamos su respuesta cuando les sea posible.':'En Villa Gemina estamos preparando una tienda de productos gastronómicos para venta en finca y por internet. Nos gustaría conocer sus condiciones de suministro para los siguientes artículos.',
 '',...v.items.map(x=>'• '+x.label),'',
 '¿Podrían indicar el precio neto sin IVA, el formato y las unidades por caja, el pedido mínimo, los descuentos por volumen y la vigencia de la oferta?',
 '¿Ofrecen envío directo al consumidor con embalaje neutro? Indiquen países y códigos postales admitidos, pedido mínimo, coste por paquete, seguimiento, plazos, actualización de existencias y gestión de daños y devoluciones. Incluyan ingredientes, alérgenos y requisitos de transporte en frío, si procede.',
 'Para España peninsular, Portugal, Francia, Alemania, Suecia y Finlandia, detallen por país la tarifa neta de 1, 2 y 5 kg, recargos por zona, coste de preparación y posibilidad de combinar referencias. Confirmen EAN, peso embalado, precio neto por unidad terminada, pedido de prueba y validez de la oferta.',
 'Indiquen también el origen, los plazos y los portes a Priego de Córdoba y a Caravaca de la Cruz por separado. Nos interesan las condiciones de reventa, conservación y caducidad.',
 '', 'Pueden responder a este correo o utilizar el enlace privado al final del mensaje. Esta consulta no constituye un pedido.',
 '', 'Muchas gracias,','Villa Gemina'].join('\n');
}
const conflict=msg=>{throw new HttpError(409,msg)};
const mailbox=value=>{
 const address=email(value);
 if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address))bad('Kontrollera e-postadress.');
 return address;
};
const base=env=>env.RFQ_ORIGIN||'https://villa-gemina.vercel.app';
export async function dashboard(db,env){
 const {rows}=await db.query(`SELECT r.*,now()>expires_at AS expired,
  COALESCE((SELECT json_agg(m ORDER BY seq DESC) FROM vg_rfq_mail m WHERE request_id=r.id),'[]') AS mail
  FROM vg_rfq r ORDER BY r.created_at DESC`);
 return {vendors:[...vendors.values()].map(v=>({...v,letter:letter(v,false),reminder:letter(v,true)})),
  records:rows,from:env.RFQ_FROM||'',replyTo:env.RFQ_REPLY_TO||env.ADMIN_EMAIL,configured:!!env.RESEND_API_KEY,origin:base(env)};
}
const signing=(secret,id)=>createHmac('sha256',secret).update('villa-gemina/rfq/v1/'+id).digest('hex');
async function find(db,id,lock=false){
 const r=(await db.query('SELECT *,now()>expires_at AS expired FROM vg_rfq WHERE id=$1'+(lock?' FOR UPDATE':''),[uuid(id)])).rows[0];
 if(!r)throw new HttpError(404,'Solicitud no encontrada.');
 return r;
}
export async function answer(db,b,secret){
 const id=uuid(b.id);
 if(secret){
  const token=text(b.token,'Enlace',{max:64});
  if(!/^[0-9a-f]{64}$/.test(token)||!timingSafeEqual(Buffer.from(token),Buffer.from(signing(secret,id))))throw new HttpError(403,'Enlace no válido.');
 }
 return transaction(db,async c=>{
  const r=await find(c,id,true);
  if(r.closed||r.reply||(secret&&r.expired))conflict('Solicitud cerrada, caducada o ya contestada.');
  if(secret&&!(await c.query("SELECT 1 FROM vg_rfq_mail WHERE request_id=$1 AND status='sent'",[id])).rows.length)conflict('Solicitud no disponible.');
  if(secret&&b.view===true)return {vendor:r.vendor,items:r.items};
  if(!Array.isArray(b.lines)||b.lines.length>r.items.length)bad('Formato incorrecto.');
  const seen=new Set();
  const lines=b.lines.map(l=>{
   if(!r.items.some(x=>x.id===l?.id)||seen.has(l.id))bad('Artículo no válido.');
   seen.add(l.id);
   return {id:l.id,net:integer(l.net,'Precio',1,100000000),units:integer(l.units,'Cantidad',1,100000),format:text(l.format,'Formato',{min:1,max:120})};
  });
  const notes=text(b.notes,'Notas',{max:2000});
  if(!lines.length&&!notes)bad('Indique un precio o un comentario.');
  await c.query('UPDATE vg_rfq SET reply=$2,answered_at=now() WHERE id=$1',[id,{lines,notes,source:secret?'formular':'manual'}]);
  return {ok:true};
 });
}
export async function dispatch(db,b,env,cfg,transport){
 const v=vendors.get(b.vendor);
 if(!v||b.confirm!==true||v.via&&b.via!==true)bad('Granska och bekräfta mottagaren.');
 const to=mailbox(b.to),from=mailbox(env.RFQ_FROM||b.from),key=env.RESEND_API_KEY||b.key;
 if(typeof key!=='string'||!/^re_[\w-]{6,256}$/.test(key))bad('Ange en giltig Resend-nyckel.');
 const reply_to=mailbox(env.RFQ_REPLY_TO||cfg.email);
 const origin=base(env);
 if(!/^https:\/\/[a-z0-9.-]+$/i.test(origin))bad('Kontrollera RFQ_ORIGIN.');
 const id=uuid(b.id),seq=integer(b.seq,'Utskick',1,30);
 const subject=(seq>1?'Seguimiento':'Solicitud de oferta')+' · Villa Gemina · '+id.slice(0,8);
 const content=letter(v,seq>1);
 const send=await transaction(db,async c=>{
  if(seq===1)await c.query('INSERT INTO vg_rfq(id,vendor,recipient,items) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[id,v.name,to,JSON.stringify(v.items)]);
  const r=await find(c,id,true);
  if(r.closed||r.expired||r.reply||r.vendor!==v.name||r.recipient!==to)conflict('Förfrågan har ändrats eller stängts.');
  const last=(await c.query("SELECT *, now()>started+interval '23 hours' AS stale, now()<started+interval '45 seconds' AS recent FROM vg_rfq_mail WHERE request_id=$1 ORDER BY seq DESC LIMIT 1",[id])).rows[0];
  if(last?.seq===seq&&last.status==='sent')return false;
  if(last?.seq===seq){
   if(last.stale||last.status==='sending'&&last.recent||last.content!==content)conflict('Kontrollera utskicket i Resend innan ny förfrågan.');
   await c.query("UPDATE vg_rfq_mail SET status='sending' WHERE request_id=$1 AND seq=$2",[id,seq]);
  }else{
   if(seq!==(last?.seq||0)+1||last&&(last.status!=='sent'||last.recent))conflict('Kontrollera senaste utskick innan påminnelse.');
   await c.query("INSERT INTO vg_rfq_mail(request_id,seq,status,subject,content) VALUES($1,$2,'sending',$3,$4)",[id,seq,subject,content]);
  }
  return true;
 });
 if(!send)return {ok:true};
 let provider=null,status='unknown';
 try{
  const res=await transport('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(12000),
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'vg-'+id+'-'+seq},
   body:JSON.stringify({from:'Villa Gemina <'+from+'>',to:[to],reply_to,subject,text:content+'\n\n'+origin+'/oferta.html#'+id+'.'+signing(cfg.secret,id)})});
  if(res.ok){provider=(await res.json()).id;if(provider)status='sent';}
  else if([400,401,403,422,429].includes(res.status))status='failed';
 }catch{/* Provider acceptance unknown. Retry only with the same idempotency key. */}
 await db.query("UPDATE vg_rfq_mail SET status=$3,provider_id=$4 WHERE request_id=$1 AND seq=$2 AND status<>'sent'",[id,seq,status,provider]);
 if(status!=='sent')throw new HttpError(502,status==='failed'?'Resend avvisade mejlet. Kontrollera domän, nyckel och kvot.':'Oklar leverans. Kontrollera Resend innan du försöker igen.');
 return {ok:true};
}
export async function closeRequest(db,b){
 const r=await db.query('UPDATE vg_rfq SET closed=true WHERE id=$1 AND NOT closed RETURNING id',[uuid(b.id)]);
 if(!r.rows.length)conflict('Redan avslutad.');
 return {ok:true};
}

import {review} from './review.js';
import {euCountries} from '../data/retail.js';
import {day} from './validation.js';
export async function dropBoard(db){
 const originals=[...vendors.values()].map(({name,address,phone,items})=>({
  name,contact:[address,phone].filter(Boolean).join(' · '),items,...review.original[name]
 }));
 const {rows}=await db.query('SELECT payload,created_at FROM vg_drop_quotes ORDER BY created_at DESC LIMIT 300');
 return {checked:review.checked,originals,extra:review.extra,samples:review.samples,saved:rows};
}
export async function saveDrop(db,b){
 const q={};
 for(const [k,max] of Object.entries({supplier:160,product:200,source:400,country:2}))
  q[k]=text(b[k],k,{min:2,max});
 if(!euCountries.includes(q.country))bad('Ogiltigt land');
 q.valid=day(b.valid);
 for(const k of ['qty','price','vat','cost','extra','ship','billed','shipVat','fee','fixed'])
  q[k]=integer(b[k],k,['qty','cost','price'].includes(k)?1:0,k==='qty'?20:['vat','shipVat','fee'].includes(k)?10000:10000000);
 await db.query('INSERT INTO vg_drop_quotes(payload) VALUES($1::jsonb)',[JSON.stringify(q)]);
 return {ok:true};
}

// Manual registration only. Never send mail or infer receipt from Gmail SENT.
export async function supplierMail(db,b){
 if(!b)return {rows:(await db.query('SELECT *,due::text AS due FROM vg_supplier_threads ORDER BY sent DESC')).rows};
 if(b.messages){
  const sender=mailbox(b.sender);
  if(!Array.isArray(b.messages)||!b.messages.length||b.messages.length>100)bad('Kontrollera antalet mejl.');
  const records=b.messages.map(m=>{
   if(!m||!(review.extra.some(v=>v.name===m.vendor)||
    (m.external===true&&typeof m.vendor==="string"&&/^[\p{L}\p{N}][\p{L}\p{N} .&()'’-]{1,119}$/u.test(m.vendor)))||!validId(m.id)||!validId(m.thread)||
    typeof m.sent!=='string'||!/^\d{4}-\d\d-\d\dT/.test(m.sent)||!Number.isFinite(Date.parse(m.sent)))bad('Kontrollera utskicksfilen.');
   return {id:m.id,thread:m.thread,sender,recipient:mailbox(m.recipient),vendor:m.vendor,notes:text(m.notes,"Anteckningar",{max:4000}),
    subject:text(m.subject,'Ämne',{min:1,max:400}),sent:new Date(m.sent).toISOString()};
  });
  const {rows}=await db.query(`INSERT INTO vg_supplier_threads(id,thread,sender,recipient,vendor,subject,sent,notes,due)
   SELECT id,thread,sender,recipient,vendor,subject,sent,notes,(sent AT TIME ZONE 'Europe/Madrid')::date+7
   FROM jsonb_to_recordset($1::jsonb) AS x(id text,thread text,sender text,recipient text,vendor text,subject text,sent timestamptz,notes text)
   ON CONFLICT (id) DO NOTHING RETURNING id`,[JSON.stringify(records)]);
  return {added:rows.length};
 }
 if(!validId(b.id)||!['waiting','answered','quoted','bounced','closed'].includes(b.state))bad('Okänd status eller meddelande.');
 const r=await db.query('UPDATE vg_supplier_threads SET state=$2,notes=$3,due=$4,version=version+1,updated_at=now() WHERE id=$1 AND version=$5 RETURNING id',
 [b.id,b.state,text(b.notes,'Anteckningar',{max:4000}),day(b.due),integer(b.version,'Version',0,2147483647)]);
 if(!r.rows.length)throw new HttpError(409,'Uppdatera sidan. Posten saknas eller har ändrats.');
 return {ok:true};
}
function validId(s){return typeof s==='string'&&/^[a-f0-9]{8,40}$/i.test(s)}

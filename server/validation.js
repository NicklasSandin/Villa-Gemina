import { randomUUID } from 'node:crypto';
export class HttpError extends Error {constructor(status,message){super(message);this.status=status}}
export const bad=message=>{throw new HttpError(400,message)};
export function text(value,field,{max=200,min=0}={}) {
 if(typeof value!=='string') { if(value==null&&min===0)return ''; bad(field+' is required.'); }
 const t=value.trim(); if(t.length<min||t.length>max)bad(field+' is invalid.'); return t;
}
export function integer(value,field,min,max){if(typeof value!=='number'||!Number.isInteger(value)||value<min||value>max)bad(field+' is invalid.');return value;}
export function email(value){const s=text(value,'Email',{min:3,max:254}).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))bad('Enter a valid email address.');return s;}
export function uuid(value,field='ID'){const s=text(value,field,{min:36,max:36});if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))bad(field+' is invalid.');return s;}
export function slug(value,field='ID'){const s=text(value,field,{min:1,max:80});if(!/^[a-z0-9][a-z0-9-]*$/.test(s))bad(field+' is invalid.');return s;}
export function day(value,field='Date'){const s=text(value,field,{min:10,max:10});if(!/^\d{4}-\d{2}-\d{2}$/.test(s))bad(field+' is invalid.');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(d.valueOf())||d.toISOString().slice(0,10)!==s)bad(field+' is invalid.');return s;}
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function addDays(s,n){const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export const diffDays=(from,to)=>Math.round((Date.parse(to+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000);
export function futureDay(value){const d=day(value);if(d<today()||d>addDays(today(),730))bad('Choose a date within the next two years.');return d;}
export function contact(body){if(body.consent!==true)bad('Confirm that we may process your contact details for this request.');return {name:text(body.name,'Name',{min:2,max:120}),email:email(body.email),phone:text(body.phone,'Phone',{max:40}),language:['en','es','sv'].includes(body.language)?body.language:'en',note:text(body.note,'Note',{max:1000})};}
export function destination(value,{shared=false}={}){if(value==null)return 'priego';if(value==='priego'||value==='caravaca'||(shared&&value==='shared'))return value;bad('Choose a valid destination.');}
export const newId=()=>randomUUID();
export function bookingQuote(service,body){
 const from=futureDay(body.start_date);const guests=integer(body.guests,'Guests',1,service.max_guests);
 let end,units,total;
 if(service.unit==='package'){end=addDays(from,service.nights);units=guests;total=service.price_cents*guests;}
 else if(service.unit==='night'){const nights=integer(body.nights,'Nights',1,30);end=addDays(from,nights);units=1;total=service.price_cents*nights;}
 else {end=addDays(from,1);units=guests;total=service.price_cents*(service.unit==='family'?1:guests);}
 if(service.unit==='family'&&guests!==4)bad('Family programme is for four guests.');return {from,end,guests,units,total};
}
export function capacityAvailable(existing,from,end,units,capacity){
 for(let d=from;d<end;d=addDays(d,1)){
  const occupied=existing.filter(b=>b.start_date<=d&&b.end_date>d).reduce((a,b)=>a+Number(b.units),0);
  if(occupied+units>capacity)return false;
 }
 return true;
}
export function allowedTransition(type,current,next){const m=type==='booking'?{pending:['confirmed','declined','cancelled'],confirmed:['completed','cancelled']}:{pending:['confirmed','declined','cancelled'],confirmed:['fulfilled','cancelled']};return (m[current]||[]).includes(next);}

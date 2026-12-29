import {proposal} from './data/offers.js';

const money=n=>(n/100).toFixed(2);
const stamp=s=>new Date(s).toLocaleString('sv-SE',{dateStyle:'short',timeStyle:'short'});
const state=r=>{
 if(!r)return 'Ny';
 if(r.reply)return 'Svar';
 if(r.expired)return 'Utgången';
 if(r.mail[0]?.status!=='sent')return r.mail[0]?.status==='failed'?'Avvisad':'Kontrollera';
 return Date.now()-Date.parse(r.mail[0].started)>=7*86400000?'Följ upp':'Väntar';
};
let sending=false;
export async function renderOffers(root,{api,data,refresh,el,button,panel,note,euro,metric,multiline,externalLink}){
 const heading=panel('Leverantörsförfrågningar');
 root.append(heading);
 if(sending){heading.append(note('Utskick pågår. Vänta tills det är klart.'));return;}
 const info=await api('rfq');
 if(!root.contains(heading))return;
 const list=info.vendors.map(v=>{
  const history=info.records.filter(r=>r.vendor===v.name);
  const current=history.find(r=>!r.closed);
  return {v,r:current,history,status:state(current)};
 });
 const stats=el('div',null,'metrics');
 stats.append(metric('Leverantörer',list.length),...['Väntar','Följ upp','Svar'].map(s=>metric(s,list.filter(x=>x.status===s).length)));
 heading.append(stats);
 const field=(box,title,type='text',value='')=>{
  const label=el('label',title),i=el('input');i.type=type;i.value=value;
  if(type==='number'){i.min='0';i.step='0.01';i.required=true;}
  label.append(i);box.append(label);return i;
 };
 const result=el('p',null,'form-message');result.role='status';
 const settings=el('details');settings.open=!info.configured||!info.from;
 settings.append(el('summary','Avsändare och svar'));
 const fields=el('div',null,'admin-form');settings.append(fields);
 const from=field(fields,'Verifierad Resend-adress','email',info.from);from.readOnly=!!info.from;
 let key;
 if(!info.configured){key=field(fields,'Resend-nyckel för detta utskick','password');key.autocomplete='off';}
 settings.append(note('Vanliga mejlsvar går till '+info.replyTo+'. Svar via den privata länken registreras här automatiskt. Andra svar lägger du in manuellt. Länken gäller i 30 dagar på '+info.origin+'.'),
 note('För permanent konfiguration i Vercel används RESEND_API_KEY och RFQ_FROM. Uppgifter som anges här sparas inte som inställningar.'));
 const controls=el('div',null,'toolbar'),search=field(controls,'Sök','search'),filter=el('select');
 filter.setAttribute('aria-label','Filtrera offertstatus');
 for(const s of ['Alla','Ny','Väntar','Följ upp','Svar','Avvisad','Kontrollera','Utgången'])filter.add(new Option(s,s));
 controls.append(filter);
 heading.append(settings,note('Varje mottagare får ett separat mejl. Håll sidan öppen tills alla är skickade. Granska adresser, produktformat och spansk text. Efter sju dagar visas obesvarade utskick under Följ upp. Skickat betyder accepterat av Resend, inte bekräftad leverans.'),controls,result);
 const section=panel('Kontakter och svar');root.append(section);
 const send=button('Skicka valda',()=>run(list.filter(x=>x.check.checked&&!x.box.hidden)),'btn');
 const update=()=>{const n=list.filter(x=>x.check.checked&&!x.box.hidden).length;send.textContent='Skicka valda ('+n+')';send.disabled=!n||sending;};
 controls.append(button('Välj synliga nya',()=>{for(const x of list)x.check.checked=!x.box.hidden&&!x.r&&!x.v.via;update();}),button('Rensa val',()=>{for(const x of list)x.check.checked=false;update();}),send);
 const log=el('div');heading.append(log);
 async function run(selected){
  if(sending||!selected.length)return;
  if(!from.value||!from.checkValidity()||(key&&!key.value)){settings.open=true;result.textContent='Fyll i verifierad avsändare och Resend-nyckel.';return;}
  if(selected.some(x=>!x.address.value||!x.address.checkValidity())){result.textContent='Kontrollera mottagaradresserna.';return;}
  const plan=selected.map(({r,v,address})=>({vendor:v.name,to:address.value,id:r?.id||crypto.randomUUID(),seq:r?(r.mail[0].seq+(r.mail[0].status==='sent'?1:0)):1,via:v.via,confirm:true}));
  if(new Set(plan.map(p=>p.to.trim().toLowerCase())).size!==plan.length){result.textContent='Samma adress förekommer flera gånger. Kontrollera urvalet.';return;}
  if(!confirm('Skicka '+plan.length+' separata mejl från '+from.value+' nu?\n'+plan.map(p=>p.vendor+(p.via?' via Grupo Pedro Tirado':'')+' · '+p.to).join('\n')))return;
  const credentials={from:from.value,key:key?.value.trim()};
  if(key)key.value='';
  sending=true;controls.inert=settings.inert=section.inert=true;
  let ok=0;log.replaceChildren();
  try{
   for(const item of plan){
    if(!root.contains(section))break;
    result.textContent='Skickar '+item.vendor+' …';
    try{await api('rfq-send',{...item,...credentials});ok++;log.append(note(item.vendor+' · accepterat'));}catch(e){log.append(note(item.vendor+' · '+e.message));break;}
    if(ok<plan.length)await new Promise(resolve=>setTimeout(resolve,650));
   }
  }finally{
   sending=false;controls.inert=settings.inert=false;
   result.textContent=ok+' av '+plan.length+' accepterade. Uppdatera listan innan nästa utskick.';
   heading.append(button('Hämta senaste status',refresh));
   controls.inert=true;
   if(ok===plan.length&&root.contains(section))await refresh();
  }
 }
 async function action(btn,kind,body,msg){
  btn.disabled=true;
  try{await api(kind,body);await refresh();}
  catch(e){msg.textContent=e.message;btn.disabled=false;}
 }
 function manual(box,r){
  const d=el('details');d.append(el('summary','Registrera mejl- eller telefonsvar'));box.append(d);
  const entries=r.items.map(item=>{
   d.append(el('strong',item.label));const g=el('div',null,'admin-form');d.append(g);
   const amount=field(g,'Nettopris för partiet (€)','number'),units=field(g,'Antal i partiet','number','1'),format=field(g,'Format per enhet');
   units.step=1;units.min=1;amount.min=.01;
   return ()=>amount.value?{id:item.id,net:Math.round(amount.value*100),units:+units.value,format:format.value}:null;
  });
  const notes=field(d,'Villkor eller besked utan pris'),msg=note('');
  const save=button('Spara svar',()=>action(save,'rfq-record',{id:r.id,lines:entries.map(fn=>fn()).filter(Boolean),notes:notes.value},msg));
  d.append(save,msg);
 }
 function review(box,r){
  box.append(multiline('Svar · '+stamp(r.answered_at)+(r.reply.source==='manual'?' · manuellt':' · formulär'),r.reply.notes));
  for(const line of r.reply.lines){
   const id=line.id,item=r.items.find(x=>x.id===id),p=data.products.find(x=>x.id===id);
   box.append(multiline(p.name_sv,item.label,euro(line.net)+' exkl. moms / '+line.units+' × '+line.format));
   if(r.applied[id]){box.append(note('Publicerat · '+euro(r.applied[id].price)));continue;}
   if(r.closed||!p)continue;
   const e=data.sourcing.entries[id].estimate,old=data.purchases.find(x=>x.product_id===id);
   if(old)box.append(note('Befintligt inköp · '+old.supplier+' ('+old.stage+')'+(old.cost_cents!=null?' '+euro(old.cost_cents):'')));
   const g=el('div',null,'admin-form');
   const units=field(g,'Säljenheter från hela partiet','number',item.ingredient?'':line.units);
   units.step=1;units.min=1;units.max=100000;
   const add=field(g,'Övrig råvara och arbete €/st','number',item.ingredient?'':'0');
   const extra=field(g,'Infrakt och emballage €/st','number',money(old?.extra_cents??e.extra));
   const vat=field(g,'Försäljningsmoms %','number',money(old?.vat_bp??e.vat*100));vat.max=100;
   const calc=el('p'),msg=note('');
   let payload;
   const publish=button('Godkänn offert och publicera pris',()=>{
    if(!payload)return;
    if(confirm('Ersätt aktuellt inköp för '+p.name_sv+' med offerten från '+r.vendor+' och ändra butikspriset från '+euro(p.price_cents)+' till '+euro(payload.acceptFloor)+'?'))action(publish,'purchase-save',payload,msg);
   });
   function recalc(){
    payload=null;publish.disabled=true;
    if(![units,add,extra,vat].every(i=>i.checkValidity())){calc.textContent='Ange utbyte och alla kostnader per säljenhet.';return;}
    const a=Math.round(+add.value*100),x=Math.round(+extra.value*100),v=Math.round(+vat.value*100);
    const q=proposal(line,+units.value,a,x,v,p.price_cents);
    calc.textContent='Nettoinköp '+euro(q.cost)+' · Nu '+euro(p.price_cents)+' ('+q.before.toFixed(2)+' %) · Förslag '+euro(q.price)+' ('+q.after.toFixed(2)+' %) · Jämförelse '+euro(e.market);
    if(q.price>1000000)return;
    publish.disabled=false;
    payload={id,rfq:r.id,previous:p.price_cents,version:old?.updated_at??null,units:+units.value,add:a,extra_cents:x,vat_bp:v,cost_cents:q.cost,acceptFloor:q.price,stage:'quoted',supplier:r.vendor,contact:r.recipient,notes:('Offert '+r.id+' · '+line.format+' · '+r.reply.notes).slice(0,2000)};
   }
   box.append(note('Kontrollera vikt, utbyte, giltighet och moms. Vid bulk ska säljenheter avse färdiga produkter efter svinn.'),g,calc,publish,msg);g.oninput=recalc;recalc();
  }
 }
 for(const x of list){
  const {v,r,history,status}=x;
  const box=x.box=el('section');box.style.cssText='border-top:1px solid #d2cbb9;padding:1rem 0;overflow-wrap:anywhere';
  const row=el('div',null,'toolbar'),check=x.check=el('input');check.type='checkbox';check.style.width='auto';check.setAttribute('aria-label','Välj '+v.name);check.disabled=!!r;check.onchange=update;
  row.append(check,el('strong',v.name),el('span',status,'pill-status'));
  const address=x.address=field(row,'Till','email',r?.recipient||history[0]?.recipient||v.address);address.readOnly=!!r;
  box.append(row);
  if(v.name==='Harinera Las Mercedes'||v.name==='El Palancar')box.append(note('Adress från företagsregister. Kontrollera med leverantören före utskick.'));
  if(v.via)box.append(note('Indirekt kontakt via Grupo Pedro Tirado. Välj separat eller ange en direktadress innan utskick.'));
  const detail=el('details');detail.append(el('summary','Granska · '+v.items.length+' artiklar'+(r?' · '+stamp(r.created_at):'')),externalLink(v.url,'Kontaktuppgifter'),note(v.phone));
  const preview=el('pre',r?.mail[0]?.status==='sent'?v.reminder:v.letter);preview.style.cssText='white-space:pre-wrap;font:inherit;line-height:1.55';
  if(!r?.reply&&!r?.expired)detail.append(preview,note('En privat svarslänk läggs till vid utskick.'));
  if(!r)row.append(button('Skicka',()=>run([x])));
  else{
   const last=r.mail[0];
   if(!r.reply&&!r.expired)row.append(button(last?.status==='sent'?'Påminn':'Försök igen',()=>run([x])));
   if(r.reply)review(detail,r);else manual(detail,r);
   const msg=note('');
   const close=button('Avsluta förfrågan',()=>{if(confirm('Stäng svarslänken och arkivera förfrågan?'))action(close,'rfq-close',{id:r.id},msg);});
   detail.append(close,msg);
  }
  if(history.length){
   const past=el('details');past.append(el('summary','Historik · '+history.length+' förfrågningar'));
   for(const h of history){
    past.append(multiline(h.recipient,h.closed?'Avslutad':'Aktiv'));
    for(const m of h.mail)past.append(note(stamp(m.started)+' · '+m.subject+' · '+({sent:'Accepterad',failed:'Avvisad',sending:'Pågår / kontrollera',unknown:'Oklar'}[m.status])+' '+(m.provider_id||'')));
    if(h.reply&&h.closed)review(past,h);
   }
   detail.append(past);
  }
  box.append(detail);section.append(box);
 }
 search.oninput=filter.onchange=()=>{
  for(const x of list)x.box.hidden=(filter.value!=='Alla'&&filter.value!==x.status)||![x.v.name,x.address.value,...x.v.items.flatMap(i=>[i.label,retailByIdName(i.id)])].join(' ').toLowerCase().includes(search.value.toLowerCase());
  update();
 };
 function retailByIdName(id){return data.products.find(p=>p.id===id)?.name_sv;}
 update();
}

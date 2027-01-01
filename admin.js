import {marketing} from './assets/marketing.js';
import {renderPayments} from './payment-ui.js';
import {renderDrop} from './drop-ui.js';
import {renderOffers} from './rfq-ui.js';
import {calculatePurchase,floor35,minimumPrice,negotiationGap} from './data/pricing.js';
import {retailById,euCountries} from './data/retail.js';
import {destinationNames} from './data/destinations.js';
const $=id=>document.getElementById(id);
let data=null,tab=location.hash==='#payments'?'payments':location.hash==='#supplier-mail'||location.hash==='#dropshipping'?'dropshipping':location.hash==='#funding'?'funding':location.hash==='#project'?'project':'overview',filter='',statusFilter='',busy=false,seq=0,locationFilter='all';
const locName=id=>destinationNames[id]||(id==='shared'?'Gemensamt':'Priego de Córdoba');
const locationRows=rows=>locationFilter==='all'?rows:rows.filter(r=>(r.destination||'priego')===locationFilter);
const bookingValue=r=>r.service_id==='motor-tour'&&Number(r.total_cents)===0?'Pris på förfrågan':euro(r.total_cents);
let month=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).slice(0,7);
const euro=n=>new Intl.NumberFormat('sv-SE',{style:'currency',currency:'EUR'}).format(Number(n||0)/100);
const date=s=>s?String(s).slice(0,10):'—';
const statuses={pending:'Förfrågan',confirmed:'Bekräftad',completed:'Genomförd',fulfilled:'Expedierad',declined:'Avböjd',cancelled:'Avbokad'};
const categories={'Lodging':'Boende','Camping':'Camping','Shop':'Butik','Bakery':'Bageri','Experiences':'Upplevelser','Other income':'Övriga intäkter','Food & supplies':'Mat och förbrukning','Staff':'Personal','Rent':'Arrende','Utilities':'Drift','Marketing':'Marknadsföring','Insurance':'Försäkring','Maintenance':'Underhåll','Equipment':'Utrustning','Permits':'Tillstånd','Other expense':'Övriga kostnader'};
const names={marketing:'Marknadsföring',payments:'Betalningar',dropshipping:'Dropshipping EU',funding:'Bidrag & finansiering',offers:'Offertcenter',project:'Projekt & kommunmöten',purchasing:'Leverantörer & inköp',overview:'Översikt',bookings:'Bokningar',customers:'Kundregister',orders:'Beställningar',products:'Butik & lager',services:'Priser & kapacitet',finance:'Ekonomi',audit:'Aktivitetslogg'};
const subtitles={marketing:'Kampanjer, besök och försäljning',payments:'Wise Business · SEPA i euro och manuell avstämning',dropshipping:'Leverantörer, frakt och lönsamhet per order',funding:'Planering 2027 · Underlag 30 december 2026',offers:'Spanska förfrågningar, svar och prissättning',project:'Välj kommun och öppna ett separat fönster innan du delar skärmen.',purchasing:'Kandidater för offert. Kontrollera artikel, vikt, minimiorder och leveransvillkor före inköp.',overview:'Verksamhetens aktuella läge',bookings:'Förfrågningar måste bekräftas manuellt. Kapacitet kontrolleras vid bekräftelse.',customers:'Kontakter från boknings- och orderförfrågningar.',orders:'Kontrollera produktinformation, leveransvillkor och eventuell kylkedja. Stäm av frakt och totalpris med kunden före bekräftelse. Ingen onlinebetalning.',products:'Ändra sortiment, försökspriser och verkligt lagersaldo.',services:'Priser i EUR och delad kapacitet för bokningsbara resurser.',finance:'Planerat och faktiskt utfall hålls separat från obetalda förfrågningar.',audit:'De senaste 50 administrativa ändringarna.'};
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined&&txt!==null)e.textContent=String(txt);if(cls)e.className=cls;return e;}
function button(label,fn,cls='small-btn'){const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;}
function panel(title){const p=el('section',null,'panel admin-panel');p.append(el('h2',title));return p;}
function note(s){return el('p',s,'date-note');}
function message(id,s='',err=false){$(id).textContent=s;$(id).className='form-message '+(s?(err?'error':'success'):'');}
async function api(action,body){const opts=body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};const r=await fetch('/api/gemina?action='+encodeURIComponent(action),{credentials:'same-origin',cache:'no-store',...opts});let result;try{result=await r.json()}catch{result={error:'Tjänsten är tillfälligt otillgänglig.'}}if(!r.ok){const e=new Error(result.error||'Anropet misslyckades.');e.status=r.status;throw e;}return result;}
function showLogin(s=''){data=null;seq++;if($('editor').open)$('editor').close();$('admin-content').replaceChildren();$('admin-view').hidden=true;$('login-view').hidden=false;$('operator').textContent='';$('logout').hidden=true;message('login-message',s,Boolean(s));}
async function refresh(){const token=++seq;try{const d=await api('admin');if(token!==seq)return;data=d;render();}catch(e){if(token!==seq)return;if(e.status===401)showLogin('Logga in igen.');else message('admin-message',e.message,true);}}
async function enter(email){$('operator').textContent=email;$('login-view').hidden=true;$('admin-view').hidden=false;$('logout').hidden=false;await refresh();}
$('login-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const b=form.querySelector('button');b.disabled=true;message('login-message','Ansluter…');try{const f=new FormData(form);const r=await api('login',{email:f.get('email'),password:f.get('password')});form.reset();await enter(r.email);}catch(e){message('login-message',e.message,true);}finally{b.disabled=false;}};
$('logout').onclick=async()=>{try{await api('logout',{});showLogin();}catch(e){message('admin-message','Utloggning misslyckades. Försök igen.',true);}};
$('refresh').onclick=refresh;
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
function go(next){tab=next;filter='';statusFilter='';message('admin-message');render();}
function table(headers,rows){const out=el('div',null,'table-scroll'),t=el('table',null,'data-table'),thead=el('thead'),tr=el('tr');headers.forEach(h=>tr.append(el('th',h)));thead.append(tr);t.append(thead);const tb=el('tbody');for(const row of rows){const line=el('tr');for(const v of row){const td=el('td');if(v instanceof Node)td.append(v);else td.textContent=v??'—';line.append(td);}tb.append(line);}if(!rows.length){const tr=el('tr'),td=el('td','Inga poster.');td.colSpan=headers.length;tr.append(td);tb.append(tr);}t.append(tb);out.append(t);return out;}
function status(s){return el('span',statuses[s]||s,'pill-status '+s)}
function multiline(...lines){const e=el('div');for(const [i,line] of lines.entries())if(line)e.append(el(i===0?'strong':'div',line));return e;}
function toolbar(p,kind,records){const bar=el('div',null,'toolbar'),q=el('input');q.type='search';q.placeholder='Sök namn, e-post, referens…';q.setAttribute('aria-label','Sök');q.value=filter;q.oninput=()=>{filter=q.value;update();};bar.append(q);if(kind==='status'){const select=el('select');select.setAttribute('aria-label','Status');for(const [v,l] of [['','Alla statusar'],...Object.entries(statuses)]){const o=el('option',l);o.value=v;select.append(o);}select.value=statusFilter;select.onchange=()=>{statusFilter=select.value;update();};bar.append(select);}p.append(bar);const target=el('div');p.append(target);function update(){const q=filter.toLowerCase();target.replaceChildren(records(q,statusFilter));}update();return bar;}
function match(row,q){return !q||Object.values(row).some(v=>typeof v==='string'&&v.toLowerCase().includes(q));}
async function mutate(action,payload,dialog=false){if(busy)return;busy=true;const id=dialog?'editor-message':'admin-message';message(id,'Sparar…');try{const response=await api(action,payload);if(dialog)$('editor').close();message(id);message('admin-message',response.notice||'Ändringen har sparats.');await refresh();}catch(e){if(e.status===401)showLogin('Sessionen har gått ut.');else message(id,e.message,true);}finally{busy=false;}}
function shippingAddress(r){
 return r.delivery?[r.delivery.address,r.delivery.postcode,r.delivery.city,r.delivery.country].join(' ')+(r.delivery.payment?' · '+(r.delivery.payment==='paypal'?'PayPal':'Wise'):''):'Hämtning · '+locName(r.destination)+' '+(r.pickup_date||'');
}
function orderValue(r){
 return r.delivery?multiline(euro(r.total_cents+(r.shipping_cents??0)),r.shipping_cents==null?'Frakt tillkommer':'Varor '+euro(r.total_cents)+' + frakt '+euro(r.shipping_cents)):euro(r.total_cents);
}
function autoMail(){return (data.automation?.account||data.automation?.live)&&data.automation.from}
function mailFields(r){
 if(!autoMail())return [];
 return [...(data.automation.live?[{key:'method',value:r.delivery?.payment||(data.automation.account?'wise':'paypal'),label:'Betalsätt enligt kundens val',options:[...(data.automation.account?[['wise','Wise · SEPA']]:[]),['paypal','PayPal Live · avgift tillkommer i kalkylen']]}]:[]),{key:'deliveryCost',type:'number',min:0,step:0.01,label:'Faktisk fraktkostnad exkl. moms (€)'},
 {key:'deliveryVat',type:'number',min:0,max:100,step:0.01,label:'Moms på kundens frakt (%)'},
 {key:'otherFee',type:'number',min:0,step:0.01,label:'Övriga kostnader (€) · PayPal lägger automatiskt till 4,4 % + 0,35 € i kalkylen',value:0},
 {key:'mailChecked',type:'checkbox',full:true,label:'Jag har kontrollerat order, frakt och moms. Skicka betalningslänk för '+euro(r.total_cents+r.shipping_cents)+' till '+r.contact_email+' när jag sparar.'}];
}
function billing(r,v){
 const a=data.automation?.account;
 if(!autoMail())return;
 return {amount:r.total_cents+r.shipping_cents,checkout:v.method==='paypal',bank_id:a?.id,suffix:a?.suffix,checked:v.mailChecked,
 shipping_cost:Math.round(v.deliveryCost*100),shipping_vat:Math.round(v.deliveryVat*100),fee:Math.round(v.otherFee*100)};
}
function directConfirmation(r){
 const fields=[],suppliers={},missing=[];
 for(const item of r.items){
  const d=data.purchases.find(x=>x.product_id===item.id);
  if(!d||d.stage!=='agreed'||!d.cost_cents||d.vat_bp==null||!d.supplier?.trim()||item.price_cents<minimumPrice(d)){
   missing.push(item.name);continue;
  }
  suppliers[item.id]=d.supplier;
  const m=calculatePurchase(item,d).margin;
  fields.push({key:'line_'+item.id,label:item.quantity+' × '+item.name+' · '+m.toFixed(1)+' % varumarginal',value:d.supplier,readonly:true,full:true});
 }
 if(missing.length){
  message('admin-message','Kontrollera avtal, inköpspris, moms och minst 35 % varumarginal under Leverantörer & inköp för '+missing.join(', ')+'.',true);return;
 }
 fields.push({key:'total',label:'Varor och frakt till kunden',value:euro(r.total_cents)+' + '+euro(r.shipping_cents)+' = '+euro(r.total_cents+r.shipping_cents),readonly:true,full:true},
  {key:'reference',label:'Referenser från leverantörerna för samtliga varor',type:'textarea',full:true},
  {key:'verified',type:'checkbox',full:true,label:'Jag har kontrollerat varor, lager, fraktkostnader, leveranstider, livsmedelsinformation och kundens godkännande. Leverantörerna har bekräftat direktleverans. Spara bekräftar ordern utan uttag från eget lager.'});
 if(r.items.some(i=>retailById[i.id]?.wine))fields.push({key:'wine',type:'checkbox',full:true,label:'Jag har verifierat ålder, skatter och villkoren för vinleverans till mottagaren.'});
 fields.push(...mailFields(r));
 edit('Direktleverans · '+r.ref,fields,'order-status',v=>({id:r.id,status:'confirmed',direct:true,billing:billing(r,v),reference:v.reference,verified:v.verified,wine_verified:v.wine===true,shipping_cents:r.shipping_cents,suppliers}));
}
function actionButtons(r,type){const box=el('div',null,'table-actions');if(type==='booking'&&r.status==='pending'&&r.service_id==='motor-tour')box.append(button('Ange turpris',()=>edit('Överenskommet totalpris för MC-tur',[{key:'total',label:'Totalpris (€)',type:'number',min:0.01,step:0.01,value:r.total_cents?r.total_cents/100:''}],'booking-quote',v=>({id:r.id,total_cents:Math.round(Number(v.total)*100)}))));if(r.delivery&&r.status==='pending')box.append(button('Ange frakt',()=>edit('Överenskommen frakt till '+r.delivery.city,[{key:'freight',label:'Frakt (€)',type:'number',min:0,step:0.01,value:r.shipping_cents==null?'':r.shipping_cents/100}],'shipping-quote',v=>({id:r.id,shipping_cents:Math.round(Number(v.freight)*100)}))));
 const supplierOrder=r.allocations?.some(a=>a.site==='supplier');
 if(r.delivery&&r.status==='pending'&&r.shipping_cents!=null)box.append(button('Bekräfta direktleverans',()=>directConfirmation(r)));
 if(r.delivery&&['confirmed','fulfilled'].includes(r.status))box.append(button('Betalning · '+({paid:'Betald',open:'Inväntas',refunded:'Återbetald',void:'Makulerad'}[r.payment_state]||'Skapa underlag'),()=>{location.hash='payments';go('payments')}));
 if(supplierOrder&&r.status==='confirmed'&&r.payment_state==='paid')box.append(button('Registrera sändning',()=>edit('Markera hela ordern som skickad',[{key:'tracking',type:'textarea',full:true,label:'Transportör och spårningsnummer eller referens för varje paket'}],'order-status',v=>({id:r.id,status:'fulfilled',tracking:v.tracking}))));
 const available=r.status==='pending'?['confirmed','declined','cancelled']:r.status==='confirmed'?[type==='booking'?'completed':'fulfilled','cancelled']:[];const actionText={confirmed:r.delivery?'Bekräfta från eget lager':'Bekräfta',declined:'Avböj',cancelled:'Avboka',completed:'Genomförd',fulfilled:r.delivery?'Skickad':'Utlämnad'};for(const s of available.filter(s=>!(r.delivery&&s==='fulfilled'&&(supplierOrder||r.payment_state!=='paid'))&&(s!=='confirmed'||!r.delivery||r.shipping_cents!=null)))box.append(button(actionText[s],()=>{const wine=s==='confirmed'&&r.items?.some(item=>retailById[item.id]?.wine);
 if(s==='confirmed'&&r.delivery&&autoMail())return edit('Bekräfta från eget lager · '+r.ref,mailFields(r),'order-status',v=>({id:r.id,status:'confirmed',billing:billing(r,v),wine_verified:false}));
 if(supplierOrder&&s==='cancelled'&&!confirm('Avbryt även hos leverantörerna. Inget meddelande skickas automatiskt. Fortsätt?'))return;
 if(confirm(wine?'Har du verifierat köparens ålder och att vin får säljas och levereras till mottagaren, inklusive skatter och transportvillkor? Bekräfta '+r.ref+'?':actionText[s]+' '+r.ref+'?'))mutate(type+'-status',{id:r.id,status:s,wine_verified:!!wine});},'small-btn '+(s==='confirmed'?'primary':s==='cancelled'?'danger':'')));return box;}
function metric(l,v){const c=el('div',null,'metric-card');c.append(el('span',l),el('strong',v));return c;}
function csv(filename,headers,rows){const cell=x=>{let s=String(x??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};const blob=new Blob(['\ufeff'+[headers,...rows].map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download=filename+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);}
function edit(title,fields,action,transform){$('editor-title').textContent=title;const f=$('editor-form');f.replaceChildren();message('editor-message');for(const {key,label,value='',type='text',required=true,options,full=false,min,max,step,readonly=false} of fields){const wrapper=el('label',label,full?'full':null);let input;if(options){input=el('select');for(const [v,l] of options){const o=el('option',l);o.value=v;input.append(o);}}else if(type==='textarea'){input=el('textarea');input.rows=3;}else{input=el('input');input.type=type;}if(type==='password')input.autocomplete=key==='password'?'current-password':'off';input.name=key;input.required=required;if(type==='checkbox'){input.checked=!!value;input.required=false;}else input.value=value??'';if(min!==undefined)input.min=min;if(max!==undefined)input.max=max;if(step!==undefined)input.step=step;if(readonly)input.readOnly=true;wrapper.append(input);f.append(wrapper);}const save=el('button','Spara','btn');save.type='submit';f.append(save);f.onsubmit=async e=>{e.preventDefault();const values=Object.fromEntries(new FormData(f));fields.filter(x=>x.type==='checkbox').forEach(x=>values[x.key]=f.elements[x.key].checked);save.disabled=true;try{await mutate(action,transform(values),true);}catch(e){message('editor-message',e.message,true);}finally{save.disabled=false;}};$('editor').showModal();}
$('editor').addEventListener('close',()=>{$('editor-form').reset();$('editor-form').replaceChildren();$('editor-form').onsubmit=null;});
$('editor-close').onclick=()=>$('editor').close();
function render(){if(!data)return;document.querySelectorAll('[data-tab]').forEach(b=>{if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});$('page-title').textContent=names[tab];$('page-subtitle').textContent=subtitles[tab];const root=$('admin-content');root.replaceChildren();if(['overview','bookings','orders','finance'].includes(tab)){const toolbar=el('div',null,'toolbar'),label=el('label','Destination'),select=el('select');select.setAttribute('aria-label','Destination');for(const [v,l] of [['all','Alla destinationer'],['priego',destinationNames.priego],['caravaca',destinationNames.caravaca],...(tab==='finance'?[['shared','Gemensamt']]:[])]){const o=el('option',l);o.value=v;select.append(o);}if(![...select.options].some(o=>o.value===locationFilter))locationFilter='all';select.value=locationFilter;select.onchange=()=>{locationFilter=select.value;render()};toolbar.append(label,select);root.append(toolbar);}
 if(tab==='marketing'){marketing(root,{el,panel,button,table,csv,note,euro,orders:data.orders});return}
 if(tab==='overview'){const s=data.summary,m=el('div',null,'metrics');m.append(metric('Bokningar – båda platser',s.pending_bookings),metric('Beställningar – båda platser',s.pending_orders),metric('Kunder – gemensamt',s.customer_count),metric('Bekräftat värde – båda platser',euro(Number(s.confirmed_bookings_cents)+Number(s.confirmed_orders_cents))));root.append(m);const p=panel('Nya bokningsförfrågningar');p.append(table(['Referens','Destination','Gäst','Upplevelse','Datum','Värde','Åtgärd'],locationRows(data.bookings).filter(r=>r.status==='pending').slice(0,8).map(r=>[r.ref,locName(r.destination),r.contact_name,r.service_name,r.start_date,bookingValue(r),actionButtons(r,'booking')])),button('Alla bokningar',()=>go('bookings')));root.append(p);const o=panel('Nya beställningar');o.append(table(['Referens','Destination','Kund','Värde','Åtgärd'],locationRows(data.orders).filter(r=>r.status==='pending').slice(0,8).map(r=>[r.ref,locName(r.destination),r.contact_name,orderValue(r),button('Öppna orderregister',()=>go('orders'))])),button('Alla beställningar',()=>go('orders')));root.append(o);return;}
 if(tab==='bookings'){const p=panel('Bokningsregister');const bar=toolbar(p,'status',(q,s)=>table(['Referens / kontakt','Destination','Upplevelse','Period','Gäster','Värde','Status','Åtgärd'],locationRows(data.bookings).filter(r=>match(r,q)&&(!s||r.status===s)).map(r=>[multiline(r.ref,r.contact_name,r.contact_email,r.contact_phone,r.note),locName(r.destination),r.service_name,r.start_date+' – '+r.end_date,r.guests,bookingValue(r),status(r.status),actionButtons(r,'booking')])));bar.append(button('Exportera CSV',()=>csv('villa-gemina-bokningar',['Referens','Destination','Namn','E-post','Telefon','Upplevelse','Start','Slut','Gäster','EUR','Status'],locationRows(data.bookings).map(r=>[r.ref,locName(r.destination),r.contact_name,r.contact_email,r.contact_phone,r.service_name,r.start_date,r.end_date,r.guests,r.total_cents/100,statuses[r.status]]))));p.append(note('Visar de senaste 500 bokningarna. Slutdatum för boende avser utcheckning.'));root.append(p);return;}
 if(tab==='customers'){const p=panel('Kunder');const bar=toolbar(p,'search',q=>table(['Namn','Kontakt','Språk','Bokningar','Ordrar','Anteckningar','Åtgärd'],data.customers.filter(r=>match(r,q)).map(r=>[r.name,multiline(r.email,r.phone),r.language.toUpperCase(),r.booking_count,r.order_count,r.notes,button('Redigera',()=>edit('Redigera kund',[{key:'name',label:'Namn',value:r.name},{key:'email',label:'E-post',type:'email',value:r.email},{key:'phone',label:'Telefon',value:r.phone,required:false},{key:'language',label:'Språk',value:r.language,options:[['sv','Svenska'],['en','Engelska'],['es','Spanska']]},{key:'notes',label:'Anteckningar',value:r.notes,type:'textarea',full:true,required:false}],'customer-save',v=>({...v,id:r.id})))])));bar.append(button('Ny kund',()=>edit('Ny kund',[{key:'name',label:'Namn'},{key:'email',label:'E-post',type:'email'},{key:'phone',label:'Telefon',required:false},{key:'language',label:'Språk',value:'sv',options:[['sv','Svenska'],['en','Engelska'],['es','Spanska']]},{key:'notes',label:'Anteckningar',type:'textarea',full:true,required:false}],'customer-save',v=>v),'small-btn primary'),button('Exportera CSV',()=>csv('villa-gemina-kunder',['Namn','E-post','Telefon','Språk','Bokningar','Ordrar'],data.customers.map(r=>[r.name,r.email,r.phone,r.language,r.booking_count,r.order_count]))));p.append(note('Visar de senaste 500 kontakterna. Kunduppgifter är skyddade av inloggningen.'));root.append(p);return;}
 if(tab==='payments'){
  const host=el('div');root.append(host);
  renderPayments(host,{api,mutate,data,el,button,panel,note,euro,metric,table,multiline,go,edit,csv,statuses,retailById}).catch(e=>{if(e.status===401)showLogin('Logga in igen.');else host.append(note(e.message));});return;
 }
 if(tab==='orders'){const p=panel('Orderregister');const bar=toolbar(p,'status',(q,s)=>table(['Referens / kontakt','Destination','Varor','Leverans / plocklista','Värde','Status','Åtgärd'],locationRows(data.orders).filter(r=>match(r,q)&&(!s||r.status===s)).map(r=>[multiline(r.ref,r.contact_name,r.contact_email,r.contact_phone,r.note),locName(r.destination),multiline(...r.items.map(i=>i.quantity+' × '+i.name)),multiline(shippingAddress(r),...(r.allocations||[]).map(a=>(a.site==='supplier'?'Direkt från '+a.supplier:locName(a.site))+' · '+a.quantity+' × '+a.product_id),...[r.allocations?.[0]?.reference,r.delivery?.tracking].filter(Boolean)),orderValue(r),status(r.status),actionButtons(r,'order')])));bar.append(button('Exportera CSV',()=>csv('villa-gemina-bestallningar',['Referens','Destination','Kund','E-post','Leverans','Varor EUR','Frakt EUR','Status'],locationRows(data.orders).map(r=>[r.ref,locName(r.destination),r.contact_name,r.contact_email,shippingAddress(r),r.total_cents/100,r.shipping_cents==null?'':r.shipping_cents/100,statuses[r.status]]))));p.append(note('Visar de senaste 500 beställningarna. Ange frakt först. Direktleverans kräver avtal för alla varor. Kontakta leverantörerna manuellt och kontrollera frakt per paket innan du bekräftar.'));root.append(p);return;}
 if(tab==='funding'){const view=el('div',null,'funding-view');root.append(view);renderFunding(view);return;}
 if(tab==='project'){renderProject(root);return;}
 if(tab==='dropshipping'){
  const box=panel('Nya kollektioner · offertuppföljning');
  const input=el('input'), view=el('div');
  input.type='file';input.accept='.json';input.setAttribute('aria-label','Privat leverantörsfil');
  box.append(note('Läs in Villa-Gemina-Offerter.json lokalt. Filen skickas inte till servern. Öppna mejltråden för aktuella svar.'),input,view);
  root.append(box);
  input.onchange=async()=>{
    view.replaceChildren();
    try{
      if(!input.files.length)return;
      const data=JSON.parse(await input.files[0].text());
      if(data.version!=='vg-collections-1'||!Array.isArray(data.orders))throw Error();
      const list=data.orders.map(o=>{
        if(!/^[a-f0-9]{12,24}$/.test(o.thread))throw Error();
        const a=el('a','Öppna i Gmail ↗');a.href='https://mail.google.com/mail/u/0/#all/'+o.thread;a.target='_blank';a.rel='noopener noreferrer';
        return [o.date,o.name,o.address,o.products,o.status,a]
      });
      view.append(table(['Datum','Leverantör','Kontakt','Förfrågan','Vid kontroll','Mejl'],list));
    }catch{view.append(note('Kontrollera att du valt rätt JSON-fil.'))}
  };
  const host=el('div',null,'drop-board');root.append(host);
  renderDrop(host,{api,data,el,button,panel,note,euro,metric,table,multiline,externalLink,go,editPurchase,stages,csv}).catch(e=>host.append(note(e.message)));
  return;
 }
 if(tab==='offers'){root.append(button('Gmail · följ upp direktleveranser',()=>{location.hash='supplier-mail';go('dropshipping')}))}
 if(tab==='offers'){renderOffers(root,{api,data,refresh,el,button,panel,note,euro,metric,table,multiline,externalLink}).catch(e=>root.append(note(e.message)));return;}
 if(tab==='purchasing'){renderPurchasing(root);return;}
 if(tab==='products'){const p=panel('Produktregister');p.append(button('Ny produkt',()=>productEdit({}), 'small-btn primary'));p.append(table(['Produkt','Kategori','Gårdsbutik','Pris','Lager Priego','Lager Caravaca','Aktiv','Åtgärd','Direktbetalning'],data.products.map(r=>[multiline(r.name_sv,r.id),r.category,({priego:'Priego',caravaca:'Caravaca',both:'Båda'}[retailById[r.id]?.where]||'Båda'),euro(r.price_cents),r.stock??'Ej inventerat',r.stock_caravaca??'Ej inventerat',r.active?'Ja':'Nej',button('Redigera',()=>productEdit(r)),retailById[r.id]&&!retailById[r.id].wine?button(r.instant?(Date.parse(r.instant.expires)>Date.now()&&r.instant.remaining&&r.price_cents===r.instant.price?r.instant.country+' · '+r.instant.remaining+' kvar':'Pausad'):'Ställ in',()=>instantEdit(r)):'—'])));p.append(note('Tomt lagersaldo = ännu inte inventerat. Ange faktisk kvantitet innan du bekräftar en order.'));root.append(p);return;}
 if(tab==='services'){const p=panel('Bokningsbara tjänster');p.append(table(['Tjänst','Pris','Enhet','Aktiv','Åtgärd'],data.services.filter(r=>!r.id.startsWith('castrum-')).map(r=>[r.name_sv,euro(r.price_cents),({package:'per person / paket',night:'per plats / natt',person:'per person',family:'per familj'})[r.unit],r.active?'Ja':'Nej',button('Redigera',()=>edit(r.name_sv,[{key:'price',label:'Pris (€)',type:'number',value:r.price_cents/100,min:0,step:0.01},{key:'active',label:'Aktiv tjänst',type:'checkbox',value:r.active}],'service-save',v=>({id:r.id,price_cents:Math.round(Number(v.price)*100),active:v.active})))])));root.append(p);const c=panel('Kapacitet');c.append(table(['Destination','Resurs','Kapacitet','Åtgärd'],data.resources.filter(r=>r.id!=='castrum').map(r=>[r.id.startsWith('caravaca-')?destinationNames.caravaca:destinationNames.priego,r.name,r.capacity,button('Ändra',()=>edit('Ändra kapacitet',[{key:'capacity',label:'Kapacitet',type:'number',value:r.capacity,min:0,max:10000,step:1}],'capacity-save',v=>({id:r.id,capacity:Number(v.capacity)})))])));c.append(note('Kapaciteten är en preliminär planeringsgräns. Justera efter verkligt tillstånd och bemanning.'));root.append(c);return;}
 if(tab==='finance'){finance(root);return;}
 if(tab==='audit'){const p=panel('Ändringshistorik');p.append(table(['Tid','Händelse','Post'],data.auditLog.map(r=>[new Date(r.created_at).toLocaleString('sv-SE',{timeZone:'Europe/Madrid'}),r.action,r.target])));root.append(p);}
}
function productEdit(r){edit(r.id?'Redigera produkt':'Ny produkt',[{key:'id',label:'Produkt-ID (a-z, 0-9, bindestreck)',value:r.id||'',readonly:!!r.id},{key:'category',label:'Kategori',value:r.category||'Mercatus'},{key:'name_sv',label:'Namn på svenska',value:r.name_sv||'',full:true},{key:'name_en',label:'Namn på engelska',value:r.name_en||'',full:true},{key:'name_es',label:'Namn på spanska',value:r.name_es||'',full:true},{key:'price',label:'Pris (€)',type:'number',value:r.price_cents===undefined?'':r.price_cents/100,min:0,step:0.01},{key:'stock',label:'Lager Priego (tomt = ej inventerat)',type:'number',value:r.stock??'',required:false,min:0,step:1},{key:'stock_caravaca',label:'Lager Caravaca (tomt = ej inventerat)',type:'number',value:r.stock_caravaca??'',required:false,min:0,step:1},{key:'active',label:'Aktiv produkt',type:'checkbox',value:r.active??true}],'product-save',v=>({id:v.id.trim(),category:v.category,name_sv:v.name_sv,name_en:v.name_en,name_es:v.name_es,price_cents:Math.round(Number(v.price)*100),stock:v.stock===''?null:Number(v.stock),stock_caravaca:v.stock_caravaca===''?null:Number(v.stock_caravaca),active:v.active}));}
function finance(root){const project=data.project;const p=panel('Månadsutfall'),bar=el('div',null,'toolbar'),input=el('input');input.type='month';input.value=month;input.setAttribute('aria-label','Månad');input.onchange=()=>{month=input.value;render();};bar.append(input,button('Ny ekonomipost',()=>edit('Ny ekonomipost',[{key:'entry_date',label:'Datum',type:'date',value:month+'-01'},{key:'destination',label:'Destination',value:locationFilter==='all'?'shared':locationFilter,options:[['priego',destinationNames.priego],['caravaca',destinationNames.caravaca],['shared','Gemensamt']]},{key:'amount',label:'Belopp (€)',type:'number',min:0.01,step:0.01},{key:'kind',label:'Typ',value:'planned',options:[['planned','Planerat'],['actual','Faktiskt']]},{key:'direction',label:'Inkomst / utgift',value:'income',options:[['income','Inkomst'],['expense','Utgift']]},{key:'category',label:'Kategori',options:data.financeCategories.map(k=>[k,categories[k]||k])},{key:'description',label:'Beskrivning',full:true}],'finance-add',v=>({...v,amount_cents:Math.round(Number(v.amount)*100)})),'small-btn primary'),button('Exportera CSV',()=>csv('villa-gemina-ekonomi',['Datum','Destination','Beskrivning','Kategori','Typ','Riktning','EUR'],locationRows(data.finance).map(r=>[r.entry_date,locName(r.destination),r.description,r.category,r.kind,r.direction,r.amount_cents/100]))));p.append(bar);const list=locationRows(data.finance).filter(r=>r.entry_date.startsWith(month)),sum=(kind,dir)=>list.filter(r=>r.kind===kind&&r.direction===dir).reduce((n,r)=>n+Number(r.amount_cents),0);p.append(table(['Status','Intäkter','Kostnader','Netto'],[['Planerat',euro(sum('planned','income')),euro(sum('planned','expense')),euro(sum('planned','income')-sum('planned','expense'))],['Faktiskt',euro(sum('actual','income')),euro(sum('actual','expense')),euro(sum('actual','income')-sum('actual','expense'))]]));p.append(table(['Datum','Destination','Beskrivning','Kategori','Typ','In/ut','Belopp','Åtgärd'],list.map(r=>[r.entry_date,locName(r.destination),r.description,categories[r.category]||r.category,r.kind==='actual'?'Faktiskt':'Planerat',r.direction==='income'?'In':'Ut',euro(r.amount_cents),button('Ta bort',()=>{if(confirm('Ta bort denna ekonomipost?'))mutate('finance-delete',{id:r.id});},'small-btn danger')])));p.append(note('Registrera verkliga betalningar manuellt. Detta är verksamhetsplanering, inte ett komplett bokföringsprogram. Visar högst 2 000 senaste poster.'));root.append(p);const s=panel('Preliminär gemensam grundkalkyl – per plats');const pausedCapital=project.capital.filter(([k])=>k.includes('Castrum')).reduce((n,[,v])=>n+v,0);
 s.append(note('Utgår från den tidigare Priego-kalkylen, utan det pausade aktivitetsområdet. Samma grundkoncept används i Caravaca men platsens faktiska markhyra, tillstånd, bemanning och kostnader behöver verifieras. Beloppen är per plats, inte summan av två etableringar. Resultat och kassaflöde måste räknas om innan budgeten används.'),
 table(['Månadsscenario','Bruttointäkter utan pausade aktiviteter','Kostnader exkl. direkta materialkostnader för pausad aktivitet'],project.scenarios.map(r=>[({Low:'Låg',Base:'Bas',High:'Hög'})[r.name],euro((r.receipts-r.revenues[4])*100),euro((r.cost-r.costs[5])*100)])),
 table(['Investering','Preliminär budget'],[...project.capital.filter(([k])=>!k.includes('Castrum')).map(([k,n])=>[k,euro(n*100)]),['Reserv (oförändrad)',euro(project.contingency*100)],['Lager / deposition',euro(project.stockDeposit*100)],['Rörelsekapital (oförändrat)',euro(project.workingCapital*100)],['Preliminärt kapitalbehov',euro((project.totalFunding-pausedCapital)*100)]]));root.append(s);}

const stages={lead:'Begär offert',requested:'Offert begärd',quoted:'Offert mottagen',agreed:'Avtalat pris'};
function externalLink(url,label){
 const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function editPurchase(p,r){
 const numeric=(key,label,value,max)=>({key,label,value:value==null?'':value/100,type:'number',min:0,max,step:0.01,required:false});
 const cents=v=>v===''?null:Math.round(Number(v)*100);
 edit(p.name_sv+' · '+euro(p.price_cents),[
  {key:'supplier',label:'Leverantör',value:r.supplier,full:true},
  {key:'contact',label:'Kontaktuppgifter',value:r.contact,full:true,required:false},
  {key:'stage',label:'Inköpsstatus',value:r.stage,options:Object.entries(stages)},
  numeric('cost','Endast offert eller avtal, exkl. moms (€)',r.cost_cents,1000000),
  numeric('extra','Infrakt och emballage per enhet exkl. moms (€)',r.extra_cents,1000000),
  numeric('vat','Moms i butikens pris (%), tomt för schablon',r.vat_bp,100),
  {key:'notes',type:'textarea',label:'Offertnummer, förpackning, minimiorder och giltighet',full:true,value:r.notes,required:false}
 ],'purchase-save',v=>({id:p.id,supplier:v.supplier,contact:v.contact,stage:v.stage,cost_cents:cents(v.cost),extra_cents:cents(v.extra)??0,vat_bp:cents(v.vat),notes:v.notes,acceptFloor:v.acceptFloor?Number(v.acceptFloor):null}));
 const form=$('editor-form'),msg=el('div',null,'full'),label=el('label','Godkänn höjning av butikens pris till angivet belopp','full'),accept=el('input');
 accept.name='acceptFloor';accept.type='checkbox';label.prepend(accept);
 const save=form.querySelector('button[type=submit]');
 form.insertBefore(msg,save);form.insertBefore(label,save);
 function preview(){
  const fields=form.elements;
  const min=minimumPrice({cost_cents:cents(fields.cost.value),extra_cents:cents(fields.extra.value)??0,vat_bp:cents(fields.vat.value)},data.sourcing.entries[p.id]?.estimate);
  const raise=min!=null&&min>p.price_cents;
  accept.checked=false;accept.value=String(min);accept.disabled=!raise;accept.required=raise;label.hidden=!raise;
  msg.textContent=min==null?'':(raise?'Nytt försäljningspris krävs för 35 % marginal · ':'Minimipris för 35 % · ')+euro(min);
 }
 for(const name of ['cost','extra','vat'])form.elements[name].oninput=preview;
 preview();
}
function renderPurchasing(root){
 const {suppliers,entries,checked}=data.sourcing;
 const saved=new Map(data.purchases.map(r=>[r.product_id,r]));
 const all=data.products.map(p=>{
  const lead=entries[p.id]||{},s=suppliers[lead.key];
  const r=saved.get(p.id)??{supplier:s?.name||'',contact:[s?.phone,s?.email].filter(Boolean).join(' · '),stage:'lead',extra_cents:lead.estimate?.extra??0};
  const calc=calculatePurchase(p,r,lead.estimate);
  return {p,r,s,lead,...calc,gap:negotiationGap(calc.cost,r.extra_cents,calc.vat,lead.estimate?.market)};

 });
 const box=panel('Inköp per säljenhet'),stats=el('div',null,'metrics');
 const priced=all.filter(x=>x.r.cost_cents!=null);
 stats.append(metric('Produkter',all.length),metric('Uppskattade inköp',all.filter(x=>x.estimated&&x.cost!=null).length),metric('Offert eller avtal',priced.length),metric('Minst 35 %',all.filter(x=>x.margin>=35).length),metric('Kräver lägre kostnad för att matcha',all.filter(x=>x.gap>0).length));
 root.append(stats,box);
 box.append(note('Direktinköp · välj ett filter eller sök på producent. De 80 granskade varorna jämförs med tidigare referenspriser. En ny källa kan även sälja billigare direkt till konsumenten. Kontakterna är förslag och sortimentet behöver bekräftas. För egna recept gäller inköpstaket hela receptkostnaden per enhet.'),
 note('Offentliga priser kontrollerade '+checked+'. De gäller angiven förpackning och kan avse andra varianter. De används aldrig som avtalade inköpspriser.'),
 note('Uppskattat = offentligt jämförelsepris eller receptkalkyl, utan antagen återförsäljarrabatt. Belopp i euro. Om moms saknas i källan antar vi normalt bruttopris. Kontrollera fabrikat, vikt, moms och minimiorder före köp.'),
 note('Täckningsbidrag per enhet = försäljning utan moms − inköp − infrakt och emballage. Marginalen räknas på nettoförsäljningen. Kundfrakt, avgifter, svinn, fasta kostnader och arbete utöver angiven receptkostnad återstår.'),
 note('Spanska jämförelsepriser inkluderar moms och kan gälla en liknande produkt, kampanj eller omräknad vikt. Inköpstaket visar vad ni högst får betala netto för att matcha jämförelsepriset med 35 % marginal. Kontrollera leverans, förpackning och ursprung före köp.'),
 note('Planering med spansk moms 4, 10 eller 21 %. Anpassa till varan och leveranslandet. Infrakt och emballage börjar på 0,40 €, kylt 0,80 €, vin 1,25 € och presentlådor 1,50 €. Redigera för att ersätta schabloner. Sparade inköpspriser har företräde.'));
 const target=el('input');target.type='number';target.min=0;target.max=100;target.step=1;target.value=35;
 const control=el('label','Kalkylmål i % (simulering) ');control.append(target);
 const phase=el('select');phase.setAttribute('aria-label','Inköpsstatus');
 for(const [k,v] of [['','Alla statusar'],...Object.entries(stages),['estimate','Uppskattat inköp'],['direct','Direktinköp · 80 granskade'],['near','Nära målet · högst 1 € kvar'],['matched','Matchar tidigare jämförelse'],['gap','Störst förhandlingsbehov'],['newcost','Senast sänkta inköpskalkyler'],['alternative','Billigare inköpsalternativ'],['market','Över jämförelsepriset'],['low','Under marginalmål'],['loss','Negativ marginal']])phase.add(new Option(v,k));
 let visible=[];
 const bar=toolbar(box,'search',q=>{
  visible=all.filter(({p,r,s,lead,margin,estimated,profit,gap})=>{
   const mode=phase.value;
   const ok=(mode==='direct'&&lead.direct)||(mode==='near'&&lead.direct&&gap>0&&gap<=100)||(mode==='matched'&&lead.direct&&gap===0&&p.price_cents<=lead.estimate.market)||(mode==='gap'&&gap>0)||(mode==='newcost'&&lead.estimate?.round===3)||(mode==='alternative'&&lead.estimate?.alternative)||(mode==='market'&&p.price_cents>lead.estimate?.market)||!mode||mode===r.stage||(mode==='estimate'&&estimated)||(mode==='loss'&&profit<0)||(mode==='low'&&margin!=null&&margin<Number(target.value));
   return ok&&[p,r,s,lead.direct,lead.reference,lead.estimate].some(x=>x&&match(x,q));
  });
  if(phase.value==='near')visible.sort((a,b)=>a.gap-b.gap);
  if(phase.value==='gap')visible.sort((a,b)=>b.gap-a.gap);
  return table(['Produkt','Inköp exkl. moms','Försäljning','Bidrag / marginal','Maxinköp vid mål','Prisjämförelse','Offert','Leverantör / kontakt','Kalkylunderlag'],visible.map(({p,r,s,lead,net,profit,margin,cost,vat,estimated,gap})=>{
   const vendor=multiline(r.supplier||'Ej vald',r.contact);
   if(s){
    vendor.append(externalLink(s.url,'Källa · '+s.name+' · '+s.town));
    if(r.supplier===s.name)vendor.append(button('Offerttext på spanska',()=>requestPrices(s,all.filter(x=>x.s===s&&x.r.supplier===s.name&&x.p.active&&x.r.stage!=='agreed'||x.p.id===p.id))));
   }
   const d=lead.direct;
   if(d){
    const related=all.filter(x=>x.lead.direct?.name===d.name&&((x.p.active&&x.r.stage!=='agreed')||x.p.id===p.id));
    vendor.append(el('hr'),multiline('Offertspår · '+d.name,d.town,d.phone,d.email,d.note),
     externalLink(d.url,'Underlag / kontakt'),button('Spanskt utkast · '+related.length+' varor',()=>requestPrices(d,related,true)));
   }
   const ref=lead.reference,e=lead.estimate,benchmark=multiline('Uppskattning '+(e?euro(e.cents):'saknas'),e?.basis);
   if(d&&vat!=null&&e?.market){
    const cap=Math.floor(e.market*6500/(10000+Math.round(vat*100)))-r.extra_cents;
    const pack={'priego-oil':[24,0,'24 flaskor'],'honey':[100,45,'25 kg före tappning'],'caravaca-thyme':[20,45,'5 kg före tappning'],'priego-sheep':[5,0,'1 kg före svinn'],'priego-turrolate':[12,0,'24 st à 50 g']}[p.id];
    if(pack&&cap>=pack[1])vendor.append(note('Nettotak för '+pack[2]+' · '+euro((cap-pack[1])*pack[0])));
    if(gap>0&&cost>0&&cap>=0)vendor.append(note('Behöver sänkas '+(Math.ceil(gap*1000/cost)/10).toFixed(1)+' % jämfört med nuvarande inköpskostnad.'));
   }
   if(e?.previousCost)benchmark.append(multiline(e.source,"Tidigare kalkyl "+euro(e.previousCost)));
   if(e?.round===3)benchmark.append(note('Ny kalkyl · inväntar offert. Kontrollera konsumentpris hos källan.'));
   if(e)benchmark.append(externalLink(e.url,e.alternative?'Billigare alternativ · kontrollera pris':'Kalkylkälla'));
   const market=el('div');
   if(e?.market&&vat!=null){
    const cap=Math.floor(e.market*6500/(10000+Math.round(vat*100)))-r.extra_cents;
    market.append(multiline(euro(e.market),e.marketLabel,((p.price_cents/e.market-1)*100).toFixed(1)+' % mot jämförelsen',cap<0?'Täcker inte omkostnaden':'Inköpstak 35 % '+euro(cap),gap>0?'Sänk kostnaden med '+euro(gap):'Ryms inom 35 %-kravet'),externalLink(e.marketUrl||e.url,'Jämför pris'));
   }else market.append(el('span','Saknas'));
   if(ref&&ref.url!==e?.url)benchmark.append(multiline(euro(ref.cents),ref.label));
   if(ref&&ref.url!==e?.url)benchmark.append(externalLink(ref.url,'Priskälla'));
   const quote=multiline(stages[r.stage],r.updated_at?date(r.updated_at):'',r.notes);
   quote.append(button('Redigera',()=>editPurchase(p,r)));
   const max=net==null||!target.value||!target.validity.valid?null:Math.floor(net*(1-Number(target.value)/100)-r.extra_cents);
   const contribution=multiline(profit==null?'—':euro(profit),margin==null?'—':margin.toFixed(1)+' %',profit<0?'Förlust':margin!=null&&margin<Number(target.value)?'Under mål':'');
   if(profit<0)contribution.className='loss';
   return [multiline(p.name_sv,p.id,lead.note),
    multiline(cost==null?'—':euro(cost),estimated?'Uppskattat':stages[r.stage],'+ '+euro(r.extra_cents)+' infrakt m.m.'+(saved.has(p.id)?'':' (schablon)')),
    multiline(euro(p.price_cents),cost!=null&&vat!=null?'Lägst 35 % · '+euro(floor35(cost,r.extra_cents,Math.round(vat*100))):'',net==null?'Moms saknas':euro(net)+' netto',vat==null?'':vat+' % moms'+(r.vat_bp==null?' (antagen)':'')),
    contribution,max==null?'—':euro(max),market,quote,vendor,benchmark];
  }));
 });
 const search=bar.querySelector('input');search.placeholder='Sök vara, leverantör, ort eller vin';
 phase.onchange=target.oninput=()=>search.oninput();
 bar.append(phase,control,button('Exportera urval',()=>csv('villa-gemina-inkop',['Produkt','Leverantör','Kontakt','Status','Pris EUR','Moms %','Momskälla','Prisgrund','Nettoinköp EUR','Infrakt och emballage EUR','Bidrag EUR','Marginal %','Källa','Jämförelse EUR','Förpackning','Priskälla','Kalkyl EUR','Kalkylgrund','Kalkylkälla','Marknadspris EUR','Jämförelsevara','Marknadskälla','Minimipris 35 % EUR','Förhandlingsbehov EUR','Alternativ kontakt','Anteckning','Offertspår','Ort','Telefon','E-post','Webb','Kontrollera','Max netto vid jämförelse EUR'],visible.map(({p,r,s,profit,margin,lead,cost,estimated,vat,gap})=>[p.name_sv,r.supplier,r.contact,stages[r.stage],p.price_cents/100,vat,r.vat_bp==null?'Antagen':'Angiven',estimated?'Uppskattat':stages[r.stage],cost==null?'':cost/100,r.extra_cents/100,profit==null?'':(profit/100).toFixed(2),margin==null?'':margin.toFixed(2),s?.url,lead.reference?lead.reference.cents/100:'',lead.reference?.label,lead.reference?.url,lead.estimate?lead.estimate.cents/100:'',lead.estimate?.basis,lead.estimate?.url,lead.estimate?.market?lead.estimate.market/100:'',lead.estimate?.marketLabel,lead.estimate?.market?(lead.estimate.marketUrl||lead.estimate.url):'',cost!=null&&vat!=null?floor35(cost,r.extra_cents,Math.round(vat*100))/100:'',gap==null?'':gap/100,lead.estimate?.source,r.notes,lead.direct?.name,lead.direct?.town,lead.direct?.phone,lead.direct?.email,lead.direct?.url,lead.direct?.note,vat==null||!lead.estimate?.market?'':(Math.floor(lead.estimate.market*6500/(10000+Math.round(vat*100)))-r.extra_cents)/100]))));
}

function requestPrices(s,rows,direct=false){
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
 const form=$('editor-form');form.replaceChildren();message('editor-message');
 $('editor-title').textContent='Offertunderlag · '+s.name;
 const body=el('textarea',null,'full');body.rows=16;body.setAttribute('aria-label','Spansk offertförfrågan');
 body.value=['Buenos días,','', 'En Villa Gemina estamos preparando una tienda de productos gastronómicos con venta en finca y por internet. Nos gustaría conocer su tarifa profesional para reventa de los siguientes productos o alternativas de su catálogo:', '',
 ...rows.map(({p})=>direct&&inputs[p.id]?'• '+inputs[p.id]:'• '+p.name_es+(retailById[p.id]?.description.es.match(/^([0-9]+ (?:ml|g)) · /)?.[1]?' · '+retailById[p.id].description.es.split(' · ')[0]:'')),
 ...(direct?['','¿Qué productos elaboran ustedes y cuáles proceden de terceros? Indiquen el origen y los precios por caja y por volumen (1, 2 y 5 cajas), con transporte desglosado. Si ofrecen vinos, confirmen denominación, añada, variedades y capacidad.']:[]),
 '', '¿Podrían indicarnos el precio neto sin IVA, el IVA aplicable, el peso o volumen por unidad, las unidades por caja, el pedido mínimo, los descuentos por volumen y la vigencia de la oferta?',
 '¿Ofrecen envío directo al consumidor con embalaje neutro? Indiquen países y códigos postales admitidos, pedido mínimo, coste por paquete, seguimiento, plazos, actualización de existencias y gestión de daños y devoluciones. Incluyan ingredientes, alérgenos y requisitos de transporte en frío, si procede.',
 'Nos interesa también conocer los portes y plazos a Priego de Córdoba y Caravaca de la Cruz, la disponibilidad, las fichas técnicas, los alérgenos, la caducidad y las condiciones de conservación y reventa en línea.',
 '', 'Muchas gracias,','Villa Gemina'].join('\n');
 form.onsubmit=e=>e.preventDefault();
 form.append(el('div',[s.phone,s.email].filter(Boolean).join(' · '),'full'),body,button('Markera text',()=>{body.focus();body.select()}));
 if(s.email)form.append(button('Öppna e-postutkast',()=>{location.href='mailto:'+s.email+'?subject='+encodeURIComponent('Villa Gemina — solicitud de tarifa profesional')+'&body='+encodeURIComponent(body.value)}));
 $('editor').showModal();
}

function renderProject(root){
 const pack=panel('Mötesmaterial på spanska');
 pack.append(note('Visa bara presentationsfliken. Byt bild med piltangenterna. Välj Imprimir / PDF för att spara ett mötesblad utan interna anteckningar. Stäng fliken efter mötet.'));
 const cards=el('div',null,'town-cards');
 for(const [id,t] of Object.entries(data.towns)){
  const card=el('article'),path='/api/gemina?action=meeting&town='+id+'&mode=';
  card.append(el('h3',t.name),el('p',t.headline),externalLink(path+'deck','Visa presentation · 7 bilder ↗'),externalLink(path+'brief','Mötesblad · A4 ↗'));
  cards.append(card);
 }
 pack.append(cards);root.append(pack);
 const contacts=panel('Internt · kommuner och möteslogg');
 contacts.append(note('Använd växeln för att be om tid med Alcaldía, Urbanismo och Turismo. Bekräfta mottagare och diarieväg innan något skickas. Anteckningarna lagras i databasen och ingår aldrig i presentationen.'));
 contacts.append(table(['Kommun','Växel','Förberedelse','Logg'],Object.entries(data.towns).map(([id,t])=>[
  externalLink(t.site,t.name),t.phone,t.team,button('Ny anteckning',()=>edit(t.name,[
   {key:'meeting_day',type:'date',label:'Mötesdatum',value:new Date().toISOString().slice(0,10)},
   {key:'notes',type:'textarea',label:'Anteckningar eller agenda',full:true},
   {key:'followup',label:'Nästa steg, ansvarig och datum',full:true,required:false}
  ],'meeting-add',v=>({...v,town:id})))
 ])));
 if(data.meetings.length)contacts.append(table(['Datum','Kommun','Anteckningar','Nästa steg'],data.meetings.map(m=>[m.meeting_day,data.towns[m.town]?.name,m.notes,m.followup])));
 root.append(contacts);
 const internal=panel('Arbetsplan och tekniskt underlag');
 const topics=[
 ['1 · Inför första mötet','Presentera ett familjeprojekt i planeringsfas. Fråga vem som kan ge skriftligt besked om tänkbara fastigheter. Be om ett tekniskt uppföljningsmöte och en lista över handlingar. Undvik löften om invigning, jobb eller finansiering.'],
 ['2 · Plats och tillstånd','Utred varje fastighet för sig. Begär fastighetsbeteckning, karta och besked om markanvändning, kulturmiljö, översvämning, brandrisk och räddningsväg före arrende. Pröva boende, camping, livsmedel och eventuell privat bostad separat. Fem tält och tio gäster är ett räkneexempel.'],
 ['3 · Vatten och sanitet','Ta fram vattenbalans vid full beläggning, provtagning, lagring och reservförsörjning. Separera dricksvatten, regnvatten, duschvatten, köksavlopp, toalettavfall och lakvatten. Utred fettavskiljning, sluten uppsamling och godkänd mottagare med tekniker. Planera ingen återanvändning eller utsläpp utan prövning.'],
 ['4 · Kretslopp och avfall','Kartlägg mängder av beskärningsrester, råvaruspill, frityrolja, glas och emballage. Undersök flis som marktäckning och dokumenterad kompost från lokala olivproducenter. Håll toalettfraktioner utanför odling och försäljning. Be om besked innan kompostering, biokol eller mulltoalett provas.'],
 ['5 · Motorcyklar och återställning','Planera tät uppställningsyta, droppskydd, spillutrustning och rutiner för omhändertagande. Separera fordon från gäster och kök. Rita in vändradie och utrymning. Inventera flyttbara installationer och budgetera för återställning. Flyttbarhet avgör inte tillståndsfrågan.'],
 ['6 · Lokal nytta och pilot','Begär offerter från odlare, bagerier, guider och avfallsentreprenörer. Börja med ett begränsat program först efter klartecken. Följ upp lokala inköp, gästnätter under lågsäsong, vatten per gästnatt och avfall. Utred stöd via GDR Subbética eller regionala organ i Murcia utan att räkna med bidrag.'],
 ['7 · Efter mötet','Registrera kontaktfunktion, frågor, ansvarig och uppföljningsdatum i mötesloggen. Begär skriftlig bekräftelse. Spara endast nödvändiga uppgifter.']
 ];
 for(const [title,body] of topics){const d=el('details');d.append(el('summary',title),el('p',body));internal.append(d);}
 internal.append(el('h3','Regionala ingångar'),externalLink('https://www.gruposubbetica.com/','GDR Subbética ↗'),el('span',' · '),externalLink('https://www.turismoregiondemurcia.es/','Turismo Región de Murcia ↗'));
 root.append(internal);
 const archive=panel('Äldre källmaterial · för intern genomgång');
 archive.append(note('Historiska planeringsversioner. De kan innehålla utgångna aktiviteter, priser och ekonomiska antaganden. Använd mötesbladen ovan för externa möten. Originalen finns även i det offentliga kodarkivet.'),externalLink('/api/gemina?action=archive&file=dossier','Projektdossier EN / ES · PDF'),el('span',' · '),externalLink('/api/gemina?action=archive&file=kitchen','Romersk gastronomi SV · PDF'));
 root.append(archive);
}

let fundingView='Plan',fundingDestination='priego';
const fundingNames={priego:'Priego de Córdoba / Almedinilla',caravaca:'Caravaca de la Cruz'};
async function renderFunding(root,notice=''){
 const loading=note('Hämtar underlag…');
 root.replaceChildren(loading);
 let plans;
 try{({plans}=await api('funding'));}
 catch(e){loading.textContent=e.message;return;}
 if(!root.isConnected)return;
 if(!plans){loading.textContent='Uppdatera sidan för att läsa destinationsplanerna.';return;}
 const bar=el('div',null,'toolbar'),label=el('label','Destination '),picker=el('select'),content=el('div');
 picker.setAttribute('aria-label','Destination');
 for(const [id,title] of Object.entries(fundingNames)){
  const option=el('option',title+(plans[id]?'':' · saknar underlag'));
  option.value=id;picker.append(option);
 }
 picker.value=fundingDestination;
 label.append(picker);bar.append(label);
 root.replaceChildren(bar);
 if(notice){const msg=note(notice);msg.setAttribute('role','status');root.append(msg);}
 if(!plans.priego||!plans.caravaca){
  const box=panel('Importera privat finansieringsunderlag');
  const input=el('input'),status=note('');
  input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Välj finansieringsfil');
  status.setAttribute('role','status');
  const save=button('Importera till admin',async()=>{
   const file=input.files[0];
   if(!file){status.textContent='Välj en JSON-fil först.';return;}
   save.disabled=true;
   try{
    if(file.size>90000)throw Error('Filen är för stor.');
    const value=JSON.parse(await file.text());
    if(value?.format!=='villa-gemina-funding-v2' && (!value?.sections||!value.contacts||plans.priego))
     throw Error('Välj den gemensamma filen för båda destinationerna.');
    const {added}=await api('funding',value);
    if(!root.isConnected)return;
    if(added.caravaca)fundingDestination='caravaca';
    else fundingDestination='priego';
    const names=Object.keys(fundingNames).filter(id=>added[id]).map(id=>fundingNames[id]);
    await renderFunding(root,'Import klar för '+names.join(' och ')+'. Tidigare planer är oförändrade.');
   }catch(e){status.textContent=e instanceof SyntaxError?'Ogiltigt JSON-format.':e.message;save.disabled=false;}
  });
  box.append(note('Välj den gemensamma JSON-filen. Bara saknade planer läggs till i databasen för inloggade administratörer. Den äldre filen gäller enbart Priego.'),input,save,status);
  root.append(box);
 }
 root.append(content);
 function draw(){
  fundingDestination=picker.value;
  content.replaceChildren();
  if(plans[fundingDestination])drawFunding(content,plans[fundingDestination],fundingDestination);
  else content.append(note('Importera underlag för '+fundingNames[fundingDestination]+'.'));
 }
 picker.onchange=draw;draw();
}

function drawFunding(root,funding,destination){
 const p=data.project,isMurcia=destination==='caravaca';
 const money=v=>typeof v==='number'?euro(Math.round(v*100)):v;
 const paused=p.capital.filter(([k])=>k.includes('Castrum')).reduce((sum,[,v])=>sum+v,0);
 const summary=el('div',null,'metrics');
 summary.append(metric('Gemensam grundkalkyl',money(p.totalFunding-paused)),metric('Full utbyggnad',money(p.totalFunding)) );
 const warning=panel('Källor och ansökan');
 if(isMurcia){
  const sources=[
   ['Integral · utlysning','https://www.integral.es/publicada-la-convocatoria-de-ayudas-leader-del-gal-integral/'],
   ['M3 · villkor','https://www.integral.es/wp-content/uploads/2026/07/Medida-3.pdf'],
   ['Poäng','https://www.integral.es/wp-content/uploads/2026/07/Baremos-Productivos.pdf'],
   ...[[4748,'LEADER'],[655,'Camping'],[2097,'SEF'],[4091,'Cuota Cero']].map(([id,title])=>[title+' '+id,'https://sede.carm.es/web/pagina?IDCONTENIDO='+id+'&IDTIPO=240'])
  ];
  const links=el('div',null,'toolbar');
  for(const [title,url] of sources)links.append(externalLink(url,title));
  warning.append(links);
 }else warning.append(externalLink('https://www.gruposubbetica.com/ayudas-leader-provisional/','Läs beskedet'),el('span',' · '),
 externalLink('https://www.juntadeandalucia.es/organismos/agriculturapescaaguaydesarrollorural/areas/desarrollo-rural/tramitacion-ayudas-dr-2023-2027/paginas/ayudas-leader-intervencion-7119-2-promotores.html','Villkor och ansökan'));
 const nav=el('div',null,'toolbar'),body=el('div');
 root.append(summary,warning,nav,body);
 function show(title,description,grid){
  const box=panel(title);
  if(description)box.append(el('p',description));
  if(grid)box.append(table(grid[0],grid.slice(1).map(row=>row.map(money))));
  body.append(box);
  return box;
 }
 function contacts(){
  const box=show('Kontakter i prioritetsordning'),input=el('input'),results=el('div');
  input.type='search'; input.placeholder='Sök organisation, ort eller uppgift';input.setAttribute('aria-label','Sök kontakt');
  const bar=el('div',null,'toolbar');bar.append(input);box.append(bar,results);
  function search(){
   results.replaceChildren();
   funding.contacts.forEach(([name,tel,email,url,task],i)=>{
    if(![name,tel,email,task].join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))return;
    const item=el('section'),links=el('div',null,'toolbar');
    item.append(el('h3',(i+1)+'. '+name),el('p',task),links);
    for(const num of tel.split(' ').filter(Boolean)){
     const a=el('a','+34 '+num.match(/.{3}/g).join(' '));a.href='tel:+34'+num;links.append(a);
    }
    if(email){const a=el('a',email);a.href='mailto:'+email;links.append(a);}
    links.append(externalLink(url,'Öppna webbplats ↗'));
    if(name==='MicroBank')links.append(externalLink('https://www.microbank.com/productos/prestamo-emprendedores-negocios.html','Företagslån'));
    results.append(item);
   });
   if(!results.childElementCount)results.append(note('Ingen träff. Prova en annan sökning.'));
  }
  input.oninput=search;search();
 }
 function draft(){
  const box=show(isMurcia?'Spanskt mejlutkast till Integral':'Spanskt mejlutkast till GDR',funding.contacts[0][2]);
  const area=el('textarea'),status=note('');
  area.rows=18;area.readOnly=true;area.lang='es';area.setAttribute('aria-label','Mejltext');area.value=funding.letter;
  status.setAttribute('role','status');
  function copy(label,value){return button(label,async()=>{
   try{await navigator.clipboard.writeText(value);status.textContent='Kopierat.';}
   catch{status.textContent='Markera och kopiera manuellt.';if(value===area.value)area.select();}
  });}
  const bar=el('div',null,'toolbar');
  bar.append(copy('Kopiera ämne',funding.subject),copy('Kopiera text',area.value));
  if(!isMurcia)bar.append(externalLink('/api/gemina?action=archive&file=dossier','Projektunderlag EN / ES'));
  box.append(note(isMurcia?'Kontrollera plats och budget. Inget skickas automatiskt.':'Granska belopp och datum och bifoga underlaget manuellt. Inget skickas här.'),el('h3',funding.subject),bar,status,area);
 }
 const views=new Map([...funding.sections.map(([name,blocks])=>[name,()=>blocks.forEach(b=>show(...b))]),['Kontakter',contacts],['Mejlutkast',draft]]);
 function select(name){
  fundingView=name;body.replaceChildren();
  for(const b of nav.children){b.setAttribute('aria-pressed',String(b.textContent===name));b.className=b.textContent===name?'btn':'small-btn';}
  views.get(name)();
 }
 for(const name of views.keys())nav.append(button(name,()=>select(name)));
 select(views.has(fundingView)?fundingView:funding.sections[0][0]);
}


function instantEdit(p){
 const rule=p.instant||{},deal=data.purchases.find(x=>x.product_id===p.id);
 const number=(key,label,value,step=1,min=0)=>({key,label,value,type:'number',step,min});
 const cents=x=>Math.round(Number(x)*100);
 edit('Direktbetalning · '+p.name_sv,[
  {key:'action',label:'Beslut',options:[['off','Stäng av'],['on','Aktivera eller ersätt hela saldot']],value:rule.revision?'on':'off'},
  {key:'country',label:'Leveransland',options:euCountries.map(c=>[c,c]),value:rule.country||'ES'},
  {key:'prefix',label:'Postnummer börjar med (tomt = hela landet)',value:rule.prefix,required:false},
  number('remaining','Nytt reserverat antal hos leverantören',rule.remaining??0),
  number('hours','Giltighet i timmar från nu (1–720)',24),
  number('shipping','Kundfrakt per styck inkl. moms (€)',(rule.shipping||0)/100,.01),
  number('cost','Verklig frakt per styck exkl. moms (€)',(rule.cost||0)/100,.01),
  number('vat','Fraktmoms (%)',(rule.vat||0)/100,.01),
  number('extra','Övrig kostnad per styck (€)',(rule.extra||0)/100,.01),
  {key:'reference',label:'Leverantörens underlag',value:rule.reference,required:false},
  {key:'checked',type:'checkbox',full:true,label:'Jag har bekräftat reserverat saldo, frakt per styck för hela området, livsmedelsinformation och moms med '+(deal?.supplier||'leverantören')+'. Kontrollera obetalda reservationer innan saldot ersätts. Tidigare giltighet upphör '+(rule.expires?new Date(rule.expires).toLocaleString('sv-SE'):'–')+'.'}
 ],'instant-save',v=>({id:p.id,revision:rule.revision??null,disable:v.action==='off',country:v.country,prefix:v.prefix.trim().toUpperCase(),supplier:deal?.supplier,
 remaining:Number(v.remaining),hours:Number(v.hours),shipping:cents(v.shipping),cost:cents(v.cost),vat:cents(v.vat),extra:cents(v.extra),reference:v.reference,checked:v.checked}));
}

import {sections} from './data/deli.js';
import {retailById,euCountries,productForDestination} from './data/retail.js';
import {menus,culinaryUI} from './data/culinary.js';
import {culinaryPhoto} from './culinary-ui.js';
import {destinations,destinationUI,destinationFromURL,destinationLink,selectDestination} from './data/destinations.js';
const page=document.body.dataset.page;
const $=id=>document.getElementById(id);
const dictionary={
 en:{home:'Home',shop:'Shop',book:'Book',bookingTitle:'Request your experience',bookingIntro:'Choose your experience and preferred dates. Nothing is booked or charged until our team confirms the request.',stayDetails:'Your visit',experience:'Experience',arrival:'Preferred arrival / visit date',guests:'Guests',nights:'Nights',contact:'Your contact details',name:'Name',email:'Email',phone:'Phone (optional)',notes:'Note (optional)',consent:'I agree that my contact details may be used to process this request. Do not include sensitive personal information.',sendBooking:'Send booking request',estimate:'ESTIMATED PRICE',estimateInfo:'The price is provisional. Dates, permits and availability are not confirmed.',how:'What happens next?',step1:'Send your request.',step2:'Our team checks availability and contacts you.',step3:'No online payment. Only explicit confirmation makes a reservation.',footnote:'Project in development · Andalucía, Spain · No online payment',staff:'Staff sign-in',shopTitle:'The flavours of Andalucía',shopIntro:'Explore our planned shop and bakery, then request products for collection. Stock, opening and collection are subject to confirmation. No online payments.',catalogue:'Products',category:'Category',all:'All',cart:'Your request',total:'Estimated total',pickup:'Preferred collection date (optional)',sendOrder:'Send order request',request:'Add to request',empty:'No products selected yet.',loading:'Loading catalogue…',notReady:'Requests are not open yet. No information will be saved until the system is connected.',error:'The service is temporarily unavailable. Please try again.',available:'Availability on request',inStock:'Units listed:',outOfStock:'Currently unavailable',departure:'Estimated departure:',night:'night(s)',pending:'Request received — not confirmed. Save your reference:',finalTotal:'Quoted total:',sending:'Sending…',invalid:'Check the selected experience and quantity.',perPerson:'per person',perNight:'per night',perFamily:'per family',perPackage:'per guest / package'},
 es:{home:'Inicio',shop:'Tienda',book:'Reservar',bookingTitle:'Solicita tu experiencia',bookingIntro:'Elige experiencia y fechas preferidas. Nada se reserva ni cobra hasta la confirmación de nuestro equipo.',stayDetails:'Tu visita',experience:'Experiencia',arrival:'Fecha preferida de llegada / visita',guests:'Personas',nights:'Noches',contact:'Tus datos de contacto',name:'Nombre',email:'Correo electrónico',phone:'Teléfono (opcional)',notes:'Nota (opcional)',consent:'Acepto que se utilicen mis datos de contacto para gestionar esta solicitud. No incluyas información personal sensible.',sendBooking:'Enviar solicitud de reserva',estimate:'PRECIO ESTIMADO',estimateInfo:'El precio es orientativo. Fechas, permisos y disponibilidad no confirmados.',how:'¿Qué pasa después?',step1:'Envía tu solicitud.',step2:'Comprobamos la disponibilidad y nos ponemos en contacto contigo.',step3:'Sin pago en línea. Solo una confirmación explícita constituye una reserva.',footnote:'Proyecto en desarrollo · Andalucía, España · Sin pago en línea',staff:'Acceso del personal',shopTitle:'Los sabores de Andalucía',shopIntro:'Explora nuestra futura tienda y panadería y solicita productos para recoger. Existencias, apertura y recogida sujetas a confirmación. Sin pagos en línea.',catalogue:'Productos',category:'Categoría',all:'Todo',cart:'Tu solicitud',total:'Total estimado',pickup:'Fecha preferida de recogida (opcional)',sendOrder:'Enviar solicitud de pedido',request:'Añadir a la solicitud',empty:'Todavía no hay productos seleccionados.',loading:'Cargando catálogo…',notReady:'Las solicitudes aún no están abiertas. No se guardará información hasta conectar el sistema.',error:'El servicio no está disponible temporalmente. Inténtalo de nuevo.',available:'Disponibilidad bajo petición',inStock:'Unidades indicadas:',outOfStock:'No disponible actualmente',departure:'Salida estimada:',night:'noche(s)',pending:'Solicitud recibida — no confirmada. Guarda tu referencia:',finalTotal:'Total presupuestado:',sending:'Enviando…',invalid:'Comprueba la experiencia y la cantidad.',perPerson:'por persona',perNight:'por noche',perFamily:'por familia',perPackage:'por persona / estancia'},
 sv:{home:'Startsida',shop:'Butik',book:'Boka',bookingTitle:'Skicka en bokningsförfrågan',bookingIntro:'Välj upplevelse och önskade datum. Ingenting bokas eller debiteras förrän vårt team bekräftar din förfrågan.',stayDetails:'Din vistelse',experience:'Upplevelse',arrival:'Önskat ankomst- eller besöksdatum',guests:'Gäster',nights:'Nätter',contact:'Dina kontaktuppgifter',name:'Namn',email:'E-post',phone:'Telefon (valfritt)',notes:'Meddelande (valfritt)',consent:'Jag godkänner att mina kontaktuppgifter används för att hantera förfrågan. Ange inga känsliga personuppgifter.',sendBooking:'Skicka bokningsförfrågan',estimate:'UPPSKATTAT PRIS',estimateInfo:'Priset är preliminärt. Datum, tillstånd och tillgänglighet är inte bekräftade.',how:'Vad händer sedan?',step1:'Skicka din förfrågan.',step2:'Vi kontrollerar tillgänglighet och kontaktar dig.',step3:'Ingen onlinebetalning. En reservation kräver uttrycklig bekräftelse.',footnote:'Projekt under utveckling · Andalusien, Spanien · Ingen onlinebetalning',staff:'Personalinloggning',shopTitle:'Smaker från Andalusien',shopIntro:'Upptäck vår planerade butik och bageri. Skicka en förfrågan om produkter för avhämtning. Lagerstatus, öppning och avhämtning bekräftas manuellt. Ingen onlinebetalning.',catalogue:'Produkter',category:'Kategori',all:'Alla',cart:'Din orderförfrågan',total:'Uppskattat totalpris',pickup:'Önskat upphämtningsdatum (valfritt)',sendOrder:'Skicka orderförfrågan',request:'Lägg till',empty:'Inga produkter valda ännu.',loading:'Laddar katalog…',notReady:'Förfrågningar är ännu inte öppna. Inga uppgifter sparas innan systemet är anslutet.',error:'Tjänsten är tillfälligt otillgänglig. Försök igen.',available:'Tillgänglighet på förfrågan',inStock:'Angivet lagersaldo:',outOfStock:'Tillfälligt slut',departure:'Beräknad avresa:',night:'natt/nätter',pending:'Förfrågan mottagen — inte bekräftad. Spara din referens:',finalTotal:'Preliminärt totalpris:',sending:'Skickar…',invalid:'Kontrollera upplevelse och antal.',perPerson:'per person',perNight:'per natt',perFamily:'per familj',perPackage:'per gäst / paket'}
};
Object.assign(dictionary.en,{location:'Destination',aboutLocation:'Discover this destination',footnote:'Project in development · Andalucía & Murcia, Spain · No online payment',shopTitle:'Local flavours of Villa Gemina',priceRequest:'Price on request'});
Object.assign(dictionary.es,{location:'Destino',aboutLocation:'Descubre este destino',footnote:'Proyecto en desarrollo · Andalucía y Murcia, España · Sin pago en línea',shopTitle:'Los sabores locales de Villa Gemina',priceRequest:'Precio a consultar'});
Object.assign(dictionary.sv,{location:'Destination',aboutLocation:'Upptäck destinationen',footnote:'Projekt under utveckling · Andalusien och Murcia, Spanien · Ingen onlinebetalning',shopTitle:'Villa Geminas lokala smaker',priceRequest:'Pris på förfrågan'});
const shopLabels={
 wineInfo:['Wine selection for adults. Bottle size, vintage, price and delivery eligibility are confirmed individually.','Selección para adultos. Confirmamos formato, añada, precio y posibilidad de envío en cada caso.','Vin för vuxna. Vi bekräftar flaskstorlek, årgång, pris och leveransmöjlighet individuellt.'],
 verifyAge:['I meet the legal age for buying wine where I live. Age and delivery conditions will be checked before confirmation.','Tengo la edad legal para comprar vino en mi lugar de residencia. Se comprobarán la edad y el envío antes de confirmar.','Jag har uppnått åldersgränsen för vinköp där jag bor. Ålder och leveransvillkor kontrolleras innan ordern bekräftas.'],
 clearFilters:['Clear filters','Quitar filtros','Rensa filter'],

 shopTitle:['Villa Gemina deli','La despensa de Villa Gemina','Villa Geminas delikatessbutik'],
 shopIntro:['Mix specialities from Córdoba and Murcia in one basket. We deliver across the EU by arrangement. Prices are indicative. Only the farm shops have different ranges.','Combina especialidades de Córdoba y Murcia en una cesta. Envíos a toda la UE previa confirmación. Precios orientativos. Solo las tiendas físicas tienen surtidos diferentes.','Blanda delikatesser från Córdoba och Murcia i samma korg. Vi erbjuder leverans i hela EU efter bekräftelse. Priserna är preliminära. Bara de fysiska gårdsbutikerna har olika sortiment.'],
 search:['Search products','Buscar productos','Sök produkter'],range:['Farm shop range','Surtido de finca','Gårdsbutikens sortiment'],
 method:['Delivery method','Forma de entrega','Leveranssätt'],shipping:['EU delivery','Envío a la UE','Leverans inom EU'],collect:['Collect at selected farm','Recoger en la finca seleccionada','Hämta på vald gård'],
 country:['EU country','País de la UE','EU-land'],street:['Street and number','Calle y número','Gatuadress och nummer'],postcode:['Postal code','Código postal','Postnummer'],city:['City','Localidad','Ort'],
 freight:['We confirm stock, food information, transport conditions and postage with you before acceptance. No online payment.','Confirmamos existencias, información alimentaria, transporte y gastos de envío contigo antes de aceptar. Sin pago en línea.','Vi stämmer av lager, livsmedelsinformation, transportvillkor och fraktkostnad med dig innan vi godkänner ordern. Ingen onlinebetalning.'],
 total:['Goods subtotal','Subtotal de productos','Varusumma'],future:['In development · our own range','En estudio · elaboración propia','På idéstadiet · eget sortiment'],
 ideas:['Berry preserves, dried mushrooms, wild boar ham and game bird pâté are ideas for future batches. These are not yet for sale.','Estudiamos confituras de frutos del bosque, setas secas, jamón de jabalí y paté de aves de caza. Aún no están a la venta.','Vi utforskar bärsylt, torkad svamp, vildsvinsskinka och paté på viltfågel. Produkterna är ännu inte till salu.'],
 localOnly:['Choose EU delivery for this basket or remove products outside the selected farm range.','Elige envío a la UE o retira los artículos que no se recogen en esta finca.','Välj EU-leverans för den här korgen eller ta bort varor som inte kan hämtas på vald gård.'],
 none:['No matching products','Sin resultados','Inga matchande produkter']
};
if(page==='shop')for(const [key,values] of Object.entries(shopLabels))['en','es','sv'].forEach((l,i)=>dictionary[l][key]=values[i]);
function shippingFields(){
 const shipping=$('method').value==='shipping';
 $('address').hidden=!shipping;$('collect').hidden=shipping;$('pickup-date').disabled=shipping;
 $('address').querySelectorAll('input,select').forEach(n=>n.disabled=!shipping);
 $('postal').required=$('country').value!=='IE';
}
function countries(){
 const names=new Intl.DisplayNames([lang],{type:'region'}),country=$('country'),selected=country.value||'ES';
 country.replaceChildren(...[...euCountries].sort((a,b)=>names.of(a).localeCompare(names.of(b),lang)).map(code=>new Option(names.of(code),code)));
 country.value=selected;shippingFields();
}
const wrongFarm=()=>page==='shop'&&$('method').value==='pickup'&&[...cart.keys()].some(id=>!productForDestination(id,destination));
let preferredProduct=new URL(location.href).searchParams.get('product')||'',preferredCategory=new URL(location.href).searchParams.get('category')||'',preferredMenu=new URL(location.href).searchParams.get('menu')||'',destination=destinationFromURL(),initialService=new URL(location.href).searchParams.get('service')||'',route=new URL(location.href).searchParams.get('route')||'',loadSeq=0;
let lang='en';try{const l=localStorage.getItem('villa-language');if(dictionary[l])lang=l}catch{}
const tr=k=>dictionary[lang][k]||dictionary.en[k]||k;
const localized=item=>item['name_'+lang]||item.name_en;
const loc=x=>x?.[lang]||x?.en||'';
const money=cents=>new Intl.NumberFormat({en:'en-IE',es:'es-ES',sv:'sv-SE'}[lang],{style:'currency',currency:'EUR'}).format(cents/100);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const addDays=(day,n)=>{const date=new Date(day+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+n);return date.toISOString().slice(0,10);};
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const form=$('guest-form'),submit=form.querySelector('[type=submit]'),message=$('form-message');
let catalog={ready:false,services:[],products:[]},loaded=false,submitting=false,key=crypto.randomUUID(),cart=new Map(),done=false;
function setMessage(text,style){message.textContent=text;message.className='form-message'+(style?' '+style:'');}
function renderLocale(){
 document.documentElement.lang=lang;syncLocationLinks();document.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(n.dataset.i));document.querySelectorAll('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.lang===lang)));
 if(!loaded)$('service-status').textContent=tr('loading');else if(!catalog.ready)$('service-status').textContent=tr('notReady');else $('service-status').textContent='';
 if(page==='booking')renderSelect();else {countries();renderShop();}updateButton();
}
function renderSelect(){
 const select=$('service');const old=select.value||initialService;if(catalog.services.length)initialService='';select.replaceChildren();
 for(const s of catalog.services){const opt=el('option','',localized(s)+' · '+(s.id==='motor-tour'&&s.price_cents===0?tr('priceRequest'):money(s.price_cents)+' '+tr(s.unit==='package'?'perPackage':s.unit==='night'?'perNight':s.unit==='family'?'perFamily':'perPerson')));opt.value=s.id;select.append(opt);}
 if(catalog.services.some(s=>s.id===old))select.value=old;else if(catalog.services.some(s=>s.id==='villa'))select.value='villa';updateQuote();
}
function updateQuote(){
 const s=catalog.services.find(s=>s.id===$('service').value);if(!s){$('estimated-price').textContent='—';return;}
 const guests=$('guests'),nights=$('nights');guests.max=s.max_guests;guests.min=s.unit==='family'?4:1;guests.disabled=s.unit==='family';if(s.unit==='family')guests.value=4;else if(Number(guests.value)>s.max_guests||Number(guests.value)<1)guests.value=Math.min(2,s.max_guests);
 $('nights-field').hidden=s.unit!=='night';nights.disabled=s.unit!=='night';
 const units=s.unit==='night'?Number(nights.value):s.unit==='family'?1:Number(guests.value);
 $('estimated-price').textContent=s.id==='motor-tour'&&s.price_cents===0?tr('priceRequest'):units>=1?money(s.price_cents*units):'—';
 const date=$('visit-date').value,ndays=s.unit==='package'?s.nights:s.unit==='night'?Number(nights.value):0;
 $('end-date').textContent=date&&ndays>0?tr('departure')+' '+addDays(date,ndays):'';
}
function cartAdd(id,delta){const p=catalog.products.find(p=>p.id===id);if(!p)return;const next=(cart.get(id)||0)+delta;if(next<=0)cart.delete(id);else if(next<=Math.min(p.stock??20,20))cart.set(id,next);key=crypto.randomUUID();done=false;setMessage('');renderShop();}
function renderShop(){
 const root=$('product-grid'),lines=$('cart-lines');root.replaceChildren();lines.replaceChildren();const category=$('filter').value;
 const label=id=>sections[id]?.[['en','es','sv'].indexOf(lang)]||id;
 const filter=$('filter');
 const custom=[...new Set(catalog.products.filter(p=>!retailById[p.id]).map(p=>p.category))];
 filter.replaceChildren(new Option(tr('all'),'all'),...Object.keys(sections).map(k=>new Option(label(k),k)),new Option('Pistrinum','Pistrinum'),new Option('Mercatus','Mercatus'),...custom.filter(x=>!['Mercatus','Pistrinum'].includes(x)).map(x=>new Option(x,'custom:'+x)));
 filter.value=category||'all';
 const matches=p=>category==='all'||(category==='wine'?retailById[p.id]?.wine:retailById[p.id]?.section===category||p.category===category||'custom:'+p.category===category);
 const hasWine=[...cart.keys()].some(id=>retailById[id]?.wine);
 $('wine-check').hidden=!hasWine;$('adult').required=hasWine;$('adult').disabled=!hasWine;
 if(!hasWine)$('adult').checked=false;
 const clean=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const query=clean($('search').value.trim()),range=$('range').value;
 for(const p of catalog.products.filter(p=>matches(p)&&(range==='all'||productForDestination(p.id,range))&&clean([p.name_sv,p.name_es,p.name_en,label(retailById[p.id]?.section),retailById[p.id]?.wine?'vin vino wine':'',loc(retailById[p.id]?.description)].join(' ')).includes(query))){
 const info=retailById[p.id],card=el('article','product-card');card.id='sku-'+p.id;if(p.id===preferredProduct)card.classList.add('featured-product');
 const photo=culinaryPhoto(info?.photo,lang,localized(p));if(photo)card.append(photo);
 const group=el('div','product-card-heading');group.append(el('span','product-category',label(info?.section)||p.category));if(info&&info.where!=='both')group.append(el('span','product-region',info.where==='priego'?'Priego':'Caravaca'));card.append(group,el('h3','',localized(p)));if(info)card.append(el('p','product-description',loc(info.description)));
 card.append(el('p','product-price',money(p.price_cents)),el('p','product-availability',p.stock===null?tr('available'):p.stock===0?tr('outOfStock'):tr('inStock')+' '+p.stock));const add=el('button','btn dark',tr('request'));add.type='button';add.disabled=!catalog.ready||p.stock===0||(cart.get(p.id)||0)>=Math.min(p.stock??20,20);add.addEventListener('click',()=>cartAdd(p.id,1));card.append(add);root.append(card);}
 $('matches').textContent=root.children.length+' / '+catalog.products.length;
 $('wine-note').hidden=!hasWine&&!catalog.products.some(p=>retailById[p.id]?.wine&&$('sku-'+p.id));
 document.querySelectorAll('[data-group]').forEach(b=>{b.textContent=label(b.dataset.group);b.setAttribute('aria-pressed',String(category===b.dataset.group))});
 let total=0;
 for(const [id,qty] of cart){const p=catalog.products.find(x=>x.id===id);if(!p)continue;total+=p.price_cents*qty;const row=el('div','cart-line'),description=el('div');description.append(el('p','',localized(p)),el('p','fine',money(p.price_cents*qty)));const controls=el('div','cart-controls');for(const delta of [-1,1]){if(delta===1)controls.append(el('span','',qty));const button=el('button','',delta===-1?'−':'+');button.type='button';button.setAttribute('aria-label',(delta===-1?'− ':'+ ')+localized(p));button.disabled=delta===1&&qty>=Math.min(p.stock??20,20);button.addEventListener('click',()=>cartAdd(id,delta));controls.append(button);}row.append(description,controls);lines.append(row);}
 if(loaded&&!root.children.length)root.append(el('p','fine',tr('none')));
 $('jump').textContent=tr('cart')+' · '+money(total);$('jump').hidden=!cart.size;
 if(wrongFarm())lines.append(el('p','error',tr('localOnly')));
 if(!cart.size)lines.append(el('p','fine',tr('empty')));$('cart-total').textContent=money(total);updateButton();
}
function updateButton(){submit.disabled=wrongFarm()||submitting||done||!catalog.ready||(page==='shop'&&!cart.size)||(page==='booking'&&!catalog.services.length);submit.textContent=submitting?tr('sending'):tr(page==='booking'?'sendBooking':'sendOrder');}
async function loadCatalog(){
 const seq=++loadSeq;const selected=destination;loaded=false;catalog={ready:false,services:[],products:[]};renderLocale();
 try{const r=await fetch('/api/gemina?action=catalog&destination='+encodeURIComponent(selected),{cache:'no-store'});if(!r.ok)throw Error('catalog');const result=await r.json();if(seq!==loadSeq)return;catalog=result;}
 catch{if(seq!==loadSeq)return;catalog.ready=false;setMessage(tr('error'),'error');}finally{if(seq===loadSeq){loaded=true;renderLocale();if(page==='shop'&&preferredProduct){ const card=$('sku-'+preferredProduct);if(card)card.scrollIntoView({block:'center',behavior:'instant'}); }}}
}
function syncLocationLinks(){
 document.querySelectorAll('header a[href],footer a.brand').forEach(a=>{const base=a.getAttribute('href').split('?')[0];if(['./','index.html'].includes(base))a.href='./';else if(['booking.html','shop.html'].includes(base))a.href=destinationLink(base,destination);});
 $('destination-more').href=destinationLink('index.html',destination)+'#destinations';
}
$('destination-select').value=destination;$('destination-select').addEventListener('change',()=>{
 if(route&&form.elements.note.value===route.slice(0,500))form.elements.note.value='';if(preferredMenu&&form.elements.note.value===menus[destination].find(m=>m.id===preferredMenu)?.title.en)form.elements.note.value='';route='';preferredProduct='';preferredMenu='';initialService='';destination=selectDestination($('destination-select').value);const url=new URL(location.href);url.searchParams.set('destination',destination);url.searchParams.delete('route');url.searchParams.delete('service');url.searchParams.delete('menu');url.searchParams.delete('product');history.replaceState(null,'',url);
 key=crypto.randomUUID();done=false;setMessage('');if(page==='shop')renderLocale();else loadCatalog();
});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;try{localStorage.setItem('villa-language',lang)}catch{}renderLocale();}));
if(page==='booking'){
 if(route&&initialService==='motor-tour')form.elements.note.value=route.slice(0,500);
 if(preferredMenu&&initialService==='dinner'){const menu=menus[destination].find(m=>m.id===preferredMenu);if(menu)form.elements.note.value=menu.title.en;}
 $('visit-date').min=today();$('visit-date').max=addDays(today(),730);
 for(const id of ['service','visit-date','guests','nights'])$(id).addEventListener('input',updateQuote);
}else{
 $('method').onchange=()=>{shippingFields();renderShop()};$('country').onchange=shippingFields;
 for(const group of ['wine','honey','bread','meat','dairy','oil']){
 const btn=el('button','');btn.type='button';btn.dataset.group=group;
 btn.onclick=()=>{$('search').value='';$('filter').value=group;renderShop()};$('quick').append(btn);
 }
 $('clear').onclick=()=>{$('filter').value='all';$('search').value='';$('range').value='all';renderShop()};
 $('search').oninput=renderShop;$('range').onchange=renderShop;
 if(['Pistrinum','Mercatus',...Object.keys(sections)].includes(preferredCategory)){$('filter').add(new Option(preferredCategory,preferredCategory));$('filter').value=preferredCategory;}$('pickup-date').min=today();$('pickup-date').max=addDays(today(),730);$('filter').addEventListener('change',renderShop);}
form.addEventListener('input',()=>{if(!submitting){key=crypto.randomUUID();done=false;setMessage('');updateButton();}});
form.addEventListener('submit',async event=>{
 event.preventDefault();if(!form.reportValidity()||submit.disabled)return;const values=Object.fromEntries(new FormData(form));
 const data={destination,name:values.name,email:values.email,phone:values.phone||'',note:values.note||'',consent:values.consent==='on',language:lang,request_key:key};
 if(page==='booking')Object.assign(data,{service_id:values.service_id,start_date:values.start_date,guests:Number($('guests').value),nights:Number($('nights').value)});
 else Object.assign(data,{adult_confirmed:values.adult==='on',fulfillment_method:values.fulfillment_method,shipping_address:values.shipping_address,shipping_country:values.shipping_country,shipping_postcode:values.shipping_postcode,shipping_city:values.shipping_city,pickup_date:values.pickup_date||null,items:[...cart].map(([product_id,quantity])=>({product_id,quantity}))});
 submitting=true;$('destination-select').disabled=true;setMessage('');updateButton();
 try{
  const r=await fetch('/api/gemina?action='+(page==='booking'?'booking':'order'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const result=await r.json();if(!r.ok)throw Error(result.error||tr('error'));
  done=true;setMessage(tr('pending')+' '+result.ref+' · '+tr(page==='shop'?'total':'finalTotal')+' '+(page==='booking'&&data.service_id==='motor-tour'&&result.total_cents===0?tr('priceRequest'):money(result.total_cents)),'success');
  form.reset();if(page==='shop'){cart.clear();countries();renderShop();}else updateQuote();
 }catch(e){setMessage(e.message,'error');}finally{submitting=false;$('destination-select').disabled=false;updateButton();}
});
renderLocale();loadCatalog();

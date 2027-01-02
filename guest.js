import {sections} from './data/deli.js';
import {displayName,retailById,euCountries,productForDestination} from './data/retail.js';
import {menus,culinaryUI} from './data/culinary.js';
import {shopPhoto} from './culinary-ui.js';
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
 cart:['Your basket','Tu cesta','Din varukorg'],
 request:['Add to basket','Añadir a la cesta','Lägg i varukorgen'],
 sendOrder:['Request a quote','Solicitar presupuesto','Begär offert'],
 costNote:['Shipping is quoted separately. No payment now.','El envío se presupuesta aparte. No pagas ahora.','Frakt tillkommer enligt offert. Du betalar inget nu.'],
 pickupNote:['Collection by arrangement only.','Recogida solo con confirmación previa.','Avhämtning efter överenskommelse.'],
 limit:['Maximum 100 items per request.','Máximo 100 unidades por solicitud.','Högst 100 varor per förfrågan.'],
 adjust:['Check quantities and stock for this delivery method.','Revisa las cantidades y las existencias para esta forma de entrega.','Kontrollera antal och lager för det valda leveranssättet.'],
 restored:['Your basket has changed. Please check quantities and prices.','Tu cesta ha cambiado. Revisa las cantidades y los precios.','Varukorgen har ändrats. Kontrollera antal och priser.'],
 remove:['Remove','Eliminar','Ta bort'],
 added:['In basket','En la cesta','I varukorgen'],
 deli:['Delicatessen','Despensa','Skafferi'],
 bakery:['Bakery','Panadería','Bageri'],
 postalError:['Check the country and postal code.','Revisa el país y el código postal.','Kontrollera land och postnummer.'],
 detailsError:['Check your contact and delivery details.','Revisa tus datos de contacto y entrega.','Kontrollera kontakt- och leveransuppgifterna.'],
 outdated:['The price or availability has changed. Reload the page to review your basket.','Han cambiado los precios o las existencias. Recarga la página para revisar la cesta.','Priset eller lagersaldot har ändrats. Ladda om sidan och granska varukorgen.'],
 
 wineInfo:['Wine selection for adults. Bottle size, vintage, price and delivery eligibility are confirmed individually.','Selección para adultos. Confirmamos formato, añada, precio y posibilidad de envío en cada caso.','Vin för vuxna. Vi bekräftar flaskstorlek, årgång, pris och leveransmöjlighet individuellt.'],
 verifyAge:['I meet the legal age for buying wine where I live. Age and delivery conditions will be checked before confirmation.','Tengo la edad legal para comprar vino en mi lugar de residencia. Se comprobarán la edad y el envío antes de confirmar.','Jag har uppnått åldersgränsen för vinköp där jag bor. Ålder och leveransvillkor kontrolleras innan ordern bekräftas.'],
 clearFilters:['Clear filters','Quitar filtros','Rensa filter'],

 shopTitle:['Spanish delicacies','Delicias de España','Spanska delikatesser'],
 footnote:['EU delivery · Payment after confirmation','Envíos a la UE · Pago tras la confirmación','Leverans inom EU · Betalning efter bekräftelse'],
 destinations:['Destinations','Destinos','Destinationer'],
 payChoice:['Preferred payment method','Forma de pago preferida','Önskat betalsätt'],
 paypalLive:['After we confirm the total including shipping, we send a private payment link. Pay only once.','Una vez confirmado el total con envío, te enviaremos un enlace privado de pago. Paga solo una vez.','När vi bekräftat totalsumman inklusive frakt får du en privat betalningslänk. Betala bara en gång.'],
 sepa:['Wise Business · SEPA transfer in EUR. After confirming your order and shipping, we’ll send a private link with the total and bank details. Use your order reference and pay only once.','Wise Business · Transferencia SEPA en euros. Tras confirmar el pedido y el envío, te enviaremos un enlace privado con el total y los datos bancarios. Usa la referencia de tu pedido y paga una sola vez.','Wise Business · SEPA-överföring i euro. När vi har bekräftat ordern och frakten får du en privat länk med totalsumma och kontouppgifter. Ange orderreferensen och betala bara en gång.'],
 noWinePay:['Enquiries only for wine. Orders containing wine cannot be paid through this store.','El vino solo admite consultas. Los pedidos con vino no se pueden pagar en esta tienda.','Vin visas endast för förfrågningar. Ordrar med vin kan inte betalas via butiken.'],
 shopIntro:['Explore our selection of olive oil, honey, cheese and more. Request a quote and we’ll confirm availability and shipping to your EU address.','Descubre aceites de oliva, mieles, quesos y mucho más. Pide un presupuesto y te confirmaremos la disponibilidad y los gastos de envío a tu dirección en la UE.','Upptäck olivolja, honung, ost och andra spanska specialiteter. Be om en offert så bekräftar vi tillgång och frakt till din adress inom EU.'],
 search:['Search products','Buscar productos','Sök efter produkter'],range:['Farm shop range','Surtido por tienda','Gårdsbutikens sortiment'],
 method:['Delivery method','Forma de entrega','Leveranssätt'],shipping:['EU delivery','Envío a la UE','Leverans inom EU'],collect:['Collect at selected farm','Recoger en la finca seleccionada','Hämta på vald gård'],
 country:['EU country','País de la UE','EU-land'],street:['Street and number','Calle y número','Gatuadress och nummer'],postcode:['Postal code','Código postal','Postnummer'],city:['City','Localidad','Ort'],
 freight:['Some products may ship directly from the producer in separate parcels. Before you decide, we confirm stock, ingredients, allergens, delivery times and the full price including shipping.','Algunos productos pueden llegar directamente del productor en paquetes separados. Antes de que decidas, confirmamos existencias, ingredientes, alérgenos, plazos y el precio total con envío.','Vissa varor kan skickas direkt från producenten i separata paket. Innan du bestämmer dig bekräftar vi tillgång, ingredienser, allergener, leveranstid och totalpris inklusive frakt.'],
 total:['Goods subtotal','Subtotal de productos','Varusumma'],future:['In development · our own range','En estudio · elaboración propia','På idéstadiet · eget sortiment'],
 ideas:['Berry preserves, dried mushrooms, wild boar ham and game bird pâté are ideas for future batches. These are not yet for sale.','Estudiamos confituras de frutos del bosque, setas secas, jamón de jabalí y paté de aves de caza. Aún no están a la venta.','Vi överväger att erbjuda bärsylt, torkad svamp, vildsvinsskinka och paté på viltfågel. Produkterna är ännu inte till salu.'],
 localOnly:['Choose EU delivery for this basket or remove products outside the selected farm range.','Elige envío a la UE o retira los artículos que no se recogen en esta finca.','Välj EU-leverans för den här korgen eller ta bort varor som inte kan hämtas på den valda gården.'],
 none:['No matching products','Sin resultados','Inga matchande produkter']
};
if(page==='shop')for(const [key,values] of Object.entries(shopLabels))['en','es','sv'].forEach((l,i)=>dictionary[l][key]=values[i]);
function shippingFields(){
 const shipping=$('method').value==='shipping';
 $('address').hidden=!shipping;$('collect').hidden=shipping;$('pickup-date').disabled=shipping;
 $('address').querySelectorAll('input,select').forEach(n=>n.disabled=!shipping);
 const code=$('country').value;
 $('postal').required=code!=='IE';
 $('postal').pattern=code==='SE'?'[0-9]{3} ?[0-9]{2}':code==='ES'?'(0[1-9]|[1-4][0-9]|5[0-2])[0-9]{3}':'[A-Za-z0-9][A-Za-z0-9 \\-]{0,11}';
 $('postal').placeholder=code==='SE'?'123 45':code==='ES'?'28001':'';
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
const localized=item=>displayName(item['name_'+lang]||item.name_en,lang);
const loc=x=>x?.[lang]||x?.en||'';
const money=cents=>new Intl.NumberFormat({en:'en-IE',es:'es-ES',sv:'sv-SE'}[lang],{style:'currency',currency:'EUR'}).format(cents/100);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const addDays=(day,n)=>{const date=new Date(day+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+n);return date.toISOString().slice(0,10);};
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const form=$('guest-form'),submit=form.querySelector('[type=submit]'),message=$('form-message');
const requestedLanguage=new URL(location.href).searchParams.get('lang');
if(requestedLanguage==='auto'){
 const browser=(navigator.language||'en').toLowerCase().split('-')[0];
 lang=['sv','es'].includes(browser)?browser:'en';
}
if(['en','es','sv'].includes(requestedLanguage))lang=requestedLanguage;
let catalog={ready:false,services:[],products:[]},loaded=false,submitting=false,key=crypto.randomUUID(),cart=new Map(),done=false;
const basketKey='vg-basket-v1';
const countItems=()=>[...cart.values()].reduce((sum,n)=>sum+n,0);
const localPickup=()=>page==='shop'&&$('method').value==='pickup';
const stockFor=p=>localPickup()?p['stock_'+destination+'_local']:p.stock;
const capacity=p=>localPickup()&&!productForDestination(p.id,destination)?0:Math.min(20,stockFor(p)??20);
const invalidBasket=()=>[...cart].some(([id,n])=>{const p=catalog.products.find(x=>x.id===id);return !p||n>capacity(p)});
function saveBasket(){
 try{
  if(!cart.size){sessionStorage.removeItem(basketKey);return;}
  sessionStorage.setItem(basketKey,JSON.stringify([...cart].map(([id,n])=>[id,n,catalog.products.find(x=>x.id===id)?.price_cents])));
 }catch{}
}
function restoreBasket(){
 try{
  const rows=JSON.parse(sessionStorage.getItem(basketKey)||'[]');
  if(!Array.isArray(rows))return;
  let changed=false;
  for(const row of rows.slice(0,100)){
   if(!Array.isArray(row))continue;
   const [id,n,price]=row,p=catalog.products.find(x=>x.id===id);
   if(!p||!Number.isInteger(n)||n<1||cart.has(id)){changed=true;continue;}
   const qty=Math.min(n,20,p.stock??20,100-countItems());
   if(qty>0)cart.set(id,qty);
   if(qty!==n||price!==p.price_cents)changed=true;
  }
  if(changed)setMessage(tr('restored'),'error');
  saveBasket();
 }catch{}
}
function setMessage(text,style){message.textContent=text;message.className='form-message'+(style?' '+style:'');}
function renderLocale(){
 document.title=tr(page==='shop'?'shopTitle':'bookingTitle')+' | Villa Gemina';
 document.querySelector('.service-banner img').alt='';
 document.querySelector('.languages').setAttribute('aria-label',{en:'Language',es:'Idioma',sv:'Språk'}[lang]);
 document.documentElement.lang=lang;syncLocationLinks();
 if(page==='shop'){
  const guide=$('shop-guide');
  guide.href='catalog-'+lang+'.html';
  guide.textContent={sv:'Produktguide',en:'Product guide',es:'Guía de productos'}[lang];
 }
 document.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(n.dataset.i));document.querySelectorAll('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.lang===lang)));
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
function cartAdd(id,delta){
 if(submitting)return;
 const p=catalog.products.find(p=>p.id===id);if(!p)return;
 const next=(cart.get(id)||0)+delta;
 if(delta>0&&(next>capacity(p)||countItems()>=100))return;
 if(next<=0)cart.delete(id);else cart.set(id,next);
 if(delta>0)window.dispatchEvent(new Event('vg-cart'));
 key=crypto.randomUUID();done=false;setMessage('');saveBasket();renderBasket();
}
// Preview only. Keep these out of catalog.products and the basket until costs are verified.
const lifestyle=[
 ['coffee',4990,
  ['Villa Gemina coffee set','Juego de café Villa Gemina','Villa Gemina kaffepaket'],
  ['A coffee pot and two enamel mugs for breakfast at camp.','Una cafetera y dos tazas esmaltadas para desayunar en el camping.','En kaffepanna och två emaljmuggar för frukost vid tältet.']],
 ['bota',5490,
  ['Bota de vino · Spanish wineskin','Bota de vino','Bota de vino · spansk vinlägel'],
  ['A traditional Spanish wineskin to carry on a walk. Sold empty.','Bota tradicional española para llevar de excursión. Se vende vacía.','Traditionell spansk vinlägel för utflykten. Säljs tom.']],
 ['porron',2490,
  ['Porrón · glass pitcher','Porrón de vidrio','Porrón · spansk glaskanna'],
  ['A traditional Spanish glass pitcher with a long, narrow spout for pouring at the table.','Porrón tradicional de vidrio con un pitorro largo y fino para servir en la mesa.','Traditionell spansk glaskanna med lång, smal pip för servering vid bordet.']],
 ['neck',2490,
  ['Villa Gemina motorcycle neck tube','Braga de cuello para moto Villa Gemina','Villa Gemina MC-tubhalsduk'],
  ['A tubular neck warmer for motorcycle rides with a Roman-inspired Villa Gemina motif.','Braga de cuello para rutas en moto con un motivo de inspiración romana de Villa Gemina.','Tubhalsduk för MC-turer med Villa Geminas romerska motiv.']]
];
function appendLifestyle(root,category,query,clean){
 if(category!=='all'&&category!=='lifestyle')return;
 const i=['en','es','sv'].indexOf(lang);
 for(const [id,cents,names,descriptions] of lifestyle){
  if(!clean(['Villa Gemina Lifestyle',...names,descriptions[i]].join(' ')).includes(query))continue;
  const card=el('article','product-card');
  card.id='preview-'+id;
  const photo=el('img');
  photo.src='assets/lifestyle/'+id+'.'+(id==='coffee'||id==='neck'?'webp':'jpg');
  photo.loading='lazy';
  photo.alt=names[i];
  photo.style.cssText='width:100%;height:auto;aspect-ratio:3/2;object-fit:contain;background:#f8f5ef';
  const source={
   bota:['Ardo Beltz','Bota_de_vino.jpg','by-sa','3.0'],
   porron:['Tamorlan','Porr%C3%B3nCristal08.jpg','by','3.0']
  }[id];
  const caption=el('small','fine');
  caption.style.cssText='display:block;font-size:12px;line-height:1.4;margin:6px 0';
  if(source){
   const [author,file,license,version]=source;
   const credit=el('a','',author),terms=el('a','','CC '+license.toUpperCase()+' '+version);
   credit.href='https://commons.wikimedia.org/wiki/File:'+file;
   terms.href='https://creativecommons.org/licenses/'+license+'/'+version+'/';
   for(const a of [credit,terms])a.style.textDecoration='underline';
   caption.append(['Example photo, resized','Foto de ejemplo a escala','Exempelfoto i mindre format'][i]+' · ',credit,' · ',terms);
  }else{
   caption.textContent=['AI design concept · Final product may vary','Diseño generado por IA · El producto final puede variar','AI-bild av designförslag · Slutprodukten kan skilja sig'][i];
  }
  const price=['Indicative price','Precio orientativo','Preliminärt pris'][i];
  const status=['Preview · Unavailable to order','Avance · Aún no disponible','Förhandsvisning · Kan ännu inte beställas'][i];
  card.append(photo,caption,el('span','product-category','Villa Gemina Lifestyle'),el('h3','',names[i]),
   el('p','product-description',descriptions[i]),el('p','product-price',price+' '+money(cents)),
   el('p','product-availability',status));
  root.append(card);
 }
}
function renderShop(){
 const root=$('product-grid');root.replaceChildren();const category=$('filter').value;
 const label=id=>id==='lifestyle'?'Villa Gemina Lifestyle':sections[id]?.[['en','es','sv'].indexOf(lang)]||id;
 const filter=$('filter');
 const custom=[...new Set(catalog.products.filter(p=>!retailById[p.id]).map(p=>p.category))];
 filter.replaceChildren(new Option(tr('all'),'all'),new Option(label('lifestyle'),'lifestyle'),...Object.keys(sections).map(k=>new Option(label(k),k)),new Option(tr('bakery'),'Pistrinum'),new Option(tr('deli'),'Mercatus'),...custom.filter(x=>!['Mercatus','Pistrinum'].includes(x)).map(x=>new Option(x,'custom:'+x)));
 filter.value=category||'all';
 const matches=p=>category==='all'||(category==='wine'?retailById[p.id]?.wine:retailById[p.id]?.section===category||p.category===category||'custom:'+p.category===category);
 const clean=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const query=clean($('search').value.trim()),range=$('range').value;
 for(const p of catalog.products.filter(p=>matches(p)&&(range==='all'||productForDestination(p.id,range))&&clean([localized(p),p.name_sv,p.name_es,p.name_en,label(retailById[p.id]?.section),retailById[p.id]?.wine?'vin vino wine':'',loc(retailById[p.id]?.description)].join(' ')).includes(query))){
 const info=retailById[p.id],card=el('article','product-card');card.id='sku-'+p.id;if(p.id===preferredProduct)card.classList.add('featured-product');
 const photo=shopPhoto(info,lang,localized(p));if(photo)card.append(photo);
 const group=el('div','product-card-heading');group.append(el('span','product-category',label(info?.section)||p.category));if(info&&info.where!=='both')group.append(el('span','product-region',info.where==='priego'?'Priego':'Caravaca'));card.append(group,el('h3','',localized(p)));if(info)card.append(el('p','product-description',loc(info.description)));
 if(info){
  const title=card.querySelector('h3'),details=el('a','product-details',localized(p));
  details.href='product-'+lang+'-'+p.id+'.html';
  details.style.textDecoration='underline';
  details.style.textUnderlineOffset='4px';
  title.replaceChildren(details);
  card.style.cursor='pointer';
  card.addEventListener('click',event=>{
   if(event.target.closest('a,button,input,select')||window.getSelection()?.toString())return;
   details.click();
  });
  if(photo){
   const imageLink=el('a','product-image-link');
   imageLink.href=details.href;
   imageLink.tabIndex=-1;
   photo.replaceWith(imageLink);imageLink.append(photo);
  }
 }
 const stock=stockFor(p);
 const unavailable=localPickup()&&!productForDestination(p.id,destination);
 const labelText=unavailable?tr('shipping'):stock==null?tr('available'):stock===0?tr('outOfStock'):tr('inStock')+' '+stock;
 card.append(el('p','product-price',money(p.price_cents)),el('p','product-availability',labelText));
 const add=el('button','btn dark');
 add.type='button';add.dataset.sku=p.id;
 add.addEventListener('click',()=>cartAdd(p.id,1));card.append(add);root.append(card);}
 if(range==='all')appendLifestyle(root,category,query,clean);
 $('matches').textContent=root.children.length+' / '+(catalog.products.length+lifestyle.length);

 document.querySelectorAll('[data-group]').forEach(b=>{b.textContent=label(b.dataset.group);b.setAttribute('aria-pressed',String(category===b.dataset.group))});
 if(loaded&&!root.children.length)root.append(el('p','fine',tr('none')));
 renderBasket();
}
function renderBasket(){
 const lines=$('cart-lines');lines.replaceChildren();
 const hasWine=[...cart.keys()].some(id=>retailById[id]?.wine);
 $('wine-check').hidden=!hasWine;$('adult').required=hasWine;$('adult').disabled=!hasWine;
 if(!hasWine)$('adult').checked=false;
 const count=countItems();
 let visibleWine=false;
 const products=new Map(catalog.products.map(p=>[p.id,p]));
 for(const add of document.querySelectorAll('#product-grid button[data-sku]')){
  const id=add.dataset.sku,p=products.get(id),n=cart.get(id)||0;
  const title=n?tr('added')+' · '+n+'   +':tr('request');
  if(add.textContent!==title)add.textContent=title;
  add.disabled=!catalog.ready||n>=capacity(p)||count>=100;
  if(retailById[id]?.wine)visibleWine=true;
 }
 $('wine-note').hidden=!hasWine&&!visibleWine;
 let total=0;
 for(const [id,qty] of cart){const p=catalog.products.find(x=>x.id===id);if(!p)continue;total+=p.price_cents*qty;const row=el('div','cart-line'),description=el('div');description.append(el('p','',localized(p)),el('p','fine',qty+' × '+money(p.price_cents)+' = '+money(p.price_cents*qty)));const controls=el('div','cart-controls');for(const delta of [-1,1]){if(delta===1)controls.append(el('span','',qty));const button=el('button','',delta===-1?'−':'+');button.type='button';button.setAttribute('aria-label',(delta===-1?'− ':'+ ')+localized(p));button.disabled=delta===1&&(qty>=capacity(p)||countItems()>=100);button.addEventListener('click',()=>cartAdd(id,delta));controls.append(button);}const remove=el('button','remove-item',tr('remove'));remove.type='button';remove.onclick=()=>cartAdd(id,-qty);description.append(remove);
 if(qty>capacity(p))description.append(el('p','error',tr('adjust')));
 row.append(description,controls);lines.append(row);}
 $('pay-choice').hidden=$('payment-choice').disabled=hasWine||!catalog.paypalLive;
 $('payment-choice').options[0].disabled=!catalog.sepa;
 if(catalog.paypalLive&&!catalog.sepa)$('payment-choice').value='paypal';
 $('pay-method').hidden=!hasWine&&!catalog.sepa&&!catalog.paypalLive;
 $('pay-method').textContent=hasWine?tr('noWinePay'):catalog.paypalLive?tr('paypalLive'):tr('sepa');
 $('shipping-summary').textContent=tr(localPickup()?'pickupNote':'costNote');
 if(countItems()>=100)lines.append(el('p','fine',tr('limit')));
 $('jump').textContent=tr('cart')+' ('+countItems()+')'+' · '+money(total);$('jump').hidden=!cart.size;
 if(wrongFarm())lines.append(el('p','error',tr('localOnly')));
 if(!cart.size)lines.append(el('p','fine',tr('empty')));$('cart-total').textContent=money(total);updateButton();
}
function immediate(){
 if(page!=='shop'||!catalog.paypalLive||localPickup()||!cart.size||$('payment-choice').value!=='paypal')return null;
 let amount=0,shipping=0,vat;
 const postal=$('postal').value.trim().replaceAll(' ','').toUpperCase();
 for(const [id,n] of cart){
  const p=catalog.products.find(x=>x.id===id),r=p?.offer;
  if(!r||r.remaining<n||r.country!==$('country').value||!postal.startsWith(r.prefix)||Date.parse(r.expires)<=Date.now()+300000||
    (vat!==undefined&&vat!==r.shipping_vat))return null;
  vat=r.shipping_vat;shipping+=r.shipping*n;amount+=p.price_cents*n;
 }
 return {amount:amount+shipping,shipping};
}
function updateButton(){submit.disabled=wrongFarm()||submitting||done||!catalog.ready||(page==='shop'&&(!cart.size||invalidBasket()))||(page==='booking'&&!catalog.services.length);submit.textContent=submitting?tr('sending'):tr(page==='booking'?'sendBooking':'sendOrder');
 if(page!=='shop')return;
 const offer=immediate(),label=$('pay-method');
 if(offer){
  const title={sv:'Gå till betalning',en:'Continue to payment',es:'Continuar al pago'}[lang];
  submit.textContent=title+' · '+money(offer.amount);
  label.dataset.instant='yes';
  label.textContent=({sv:'Frakt ingår med ',en:'Includes delivery of ',es:'Incluye envío de '}[lang])+money(offer.shipping)+' · PayPal';
  $('shipping-summary').textContent=({sv:'Lager och frakt bekräftade. Kort utan konto kan erbjudas av PayPal.',en:'Stock and shipping confirmed. PayPal may offer guest card payment.',es:'Stock y envío confirmados. PayPal puede ofrecer pago con tarjeta sin cuenta.'}[lang]);
 }else if(label.dataset.instant){
  delete label.dataset.instant;
  label.textContent=[...cart.keys()].some(id=>retailById[id]?.wine)?tr('noWinePay'):catalog.paypalLive?tr('paypalLive'):tr('sepa');
  $('shipping-summary').textContent=tr(localPickup()?'pickupNote':'costNote');
 }
}
async function loadCatalog(){
 const seq=++loadSeq;const selected=destination;loaded=false;catalog={ready:false,services:[],products:[]};renderLocale();
 try{const r=await fetch('/api/gemina?action=catalog&destination='+encodeURIComponent(selected),{cache:'no-store',priority:'high'});if(!r.ok)throw Error('catalog');const result=await r.json();if(seq!==loadSeq)return;catalog=result;if(page==='shop'&&catalog.ready)restoreBasket();}
 catch{if(seq!==loadSeq)return;catalog.ready=false;setMessage(tr('error'),'error');}finally{if(seq===loadSeq){loaded=true;renderLocale();if(page==='shop'&&preferredProduct){ const card=$('sku-'+preferredProduct);if(card)card.scrollIntoView({block:'center',behavior:'instant'}); }}}
}
function syncLocationLinks(){
 document.querySelectorAll('header a[href],footer a.brand').forEach(a=>{const base=a.getAttribute('href').split('?')[0];if(['./','index.html'].includes(base))a.href='./';else if(['booking.html','shop.html'].includes(base))a.href=destinationLink(base,destination);});
 if(page==='booking')$('destination-more').href=destinationLink('index.html',destination)+'#destinations';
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
 $('method').onchange=()=>{shippingFields();renderShop()};$('country').onchange=()=>{shippingFields();updateButton()};$('payment-choice').onchange=updateButton;
 for(const group of ['wine','honey','bread','meat','dairy','oil']){
 const btn=el('button','');btn.type='button';btn.dataset.group=group;
 btn.onclick=()=>{$('search').value='';$('filter').value=group;renderShop()};$('quick').append(btn);
 }
 $('clear').onclick=()=>{$('filter').value='all';$('search').value='';$('range').value='all';renderShop()};
 $('search').oninput=renderShop;$('range').onchange=renderShop;
 if(['Pistrinum','Mercatus','lifestyle',...Object.keys(sections)].includes(preferredCategory)){$('filter').add(new Option(preferredCategory,preferredCategory));$('filter').value=preferredCategory;}$('pickup-date').min=today();$('pickup-date').max=addDays(today(),730);$('filter').addEventListener('change',renderShop);}
form.addEventListener('input',()=>{if(!submitting){key=crypto.randomUUID();done=false;setMessage('');updateButton();}});
form.addEventListener('submit',async event=>{
 event.preventDefault();if(!form.reportValidity()||submit.disabled)return;const values=Object.fromEntries(new FormData(form));
 const data={destination,name:values.name,email:values.email,phone:values.phone||'',note:values.note||'',consent:values.consent==='on',language:lang,request_key:key};
 if(page==='booking')Object.assign(data,{service_id:values.service_id,start_date:values.start_date,guests:Number($('guests').value),nights:Number($('nights').value)});
 else Object.assign(data,{attribution:window.vgAttribution,payment_choice:values.payment_choice,adult_confirmed:values.adult==='on',fulfillment_method:values.fulfillment_method,shipping_address:values.shipping_address,shipping_country:values.shipping_country,shipping_postcode:values.shipping_postcode,shipping_city:values.shipping_city,pickup_date:values.pickup_date||null,items:[...cart].map(([product_id,quantity])=>({product_id,quantity,price_cents:catalog.products.find(p=>p.id===product_id).price_cents}))});
 const offer=immediate();
 if(offer){
  data.instant=true;data.amount=offer.amount;
  for(const line of data.items)line.revision=catalog.products.find(x=>x.id===line.product_id).offer.revision;
 }
 submitting=true;$('destination-select').disabled=true;form.inert=true;setMessage('');updateButton();
 try{
  const r=await fetch('/api/gemina?action='+(page==='booking'?'booking':'order'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const result=await r.json();if(!r.ok){
   const msg=result.error||'';
   if(page==='shop')throw Error(tr(/postal code/i.test(msg)?'postalError':r.status===409||/available at this/.test(msg)?'outdated':r.status===400?'detailsError':'error'));
   throw Error(r.status===400?tr('invalid'):tr('error'));
  }
  if(page==='shop')window.dispatchEvent(new Event('vg-request'));
  if(result.pay){
   done=true;cart.clear();saveBasket();location.assign('/pay.html#'+result.pay);return;
  }
  done=true;setMessage(tr('pending')+' '+result.ref+' · '+tr(page==='shop'?'total':'finalTotal')+' '+(page==='booking'&&data.service_id==='motor-tour'&&result.total_cents===0?tr('priceRequest'):money(result.total_cents)),'success');
  if(result.emailAccepted===false)message.append(' '+({
   sv:'Vi kunde inte bekräfta mejlutskicket. Spara referensnumret. Din förfrågan är registrerad.',
   en:'Email sending could not be verified. Keep the reference number. Your request is saved.',
   es:'No se pudo verificar el envío del correo. Guarda la referencia. Tu solicitud está registrada.'
  })[lang]);
  form.reset();if(page==='shop'){cart.clear();saveBasket();countries();renderShop();}else updateQuote();message.scrollIntoView({block:'nearest'});
 }catch(e){setMessage(e instanceof TypeError||e instanceof SyntaxError?tr('error'):e.message,'error');}finally{form.inert=false;submitting=false;$('destination-select').disabled=false;updateButton();}
});
renderLocale();loadCatalog();

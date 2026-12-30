import {stories,care} from './data/heritage.js';
import {renderCulinary} from './culinary-ui.js';
import {regional} from './data/culinary.js';
import {destinations,destinationUI,destinationIds,destinationFromURL,destinationLink} from './data/destinations.js';
import {photos} from './data/photos.js';
import {routeMaps} from './data/all-routes.js';
import {rideGuide} from './data/ride-guide.js';
import {gastronomy} from './data/gastronomy.js';
import {photoCredit} from './media.js';
import {routeMap,navigationURL} from './route-map.js';
import {translations,itinerary,rates,gallery,quoteOptions} from './data/content.js';
const all=(s)=>[...document.querySelectorAll(s)];
const byId=(id)=>document.getElementById(id);
const defaultCopy=new Map(all('[data-t]').map(el=>[el.dataset.t,el.innerHTML]));
const langIndex={en:0,es:1,sv:2};
const locales={en:'en-IE',es:'es-ES',sv:'sv-SE'};
const languages=['en','es','sv'];
let language='en',shopPrices=null;
const destination=destinationFromURL();
const place=destinations[destination];
const copy=x=>x[language]||x.en;
try{const stored=localStorage.getItem('villa-language');if(languages.includes(stored))language=stored;}catch{}
const money=(amount)=>new Intl.NumberFormat(locales[language],{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(amount);
const translateLabel=(labels)=>labels[langIndex[language]] || labels[0];
function setLanguage(next){
 language=next;document.documentElement.lang=next;
 const labels={
  en:['Skip to content','Main navigation','Language','Close','Villa Gemina home'],
  es:['Saltar al contenido','Navegación principal','Idioma','Cerrar','Inicio de Villa Gemina'],
  sv:['Hoppa till innehållet','Huvudmeny','Språk','Stäng','Villa Geminas startsida']
 }[next];
 document.querySelector('.skip').textContent=labels[0];
 ['#navigation','.languages','#close-lightbox','.header .brand'].forEach((selector,i)=>document.querySelector(selector)?.setAttribute('aria-label',labels[i+1]));
 try{localStorage.setItem('villa-language',next)}catch{}
 all('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===next)));
 all('[data-t]').forEach(el=>{el.innerHTML=translations[next]?.[el.dataset.t]??defaultCopy.get(el.dataset.t)});
 document.querySelector('[data-t="navShop"]').textContent={en:'Online shop',es:'Tienda online',sv:'Webbutik'}[next];
 document.querySelector('[data-t="footerStatus"]').textContent={en:'Stays and tours are in development. The online shop is open.',es:'Estamos preparando las estancias y rutas. La tienda online está abierta.',sv:'Boende och turer är under planering. Webbutiken är öppen.'}[next];
 renderDestination(); renderProgram(); renderCulinary(destination,language,shopPrices); renderRates(); renderGallery(); renderQuoteOptions();
}
function make(tag,text,cls){const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;}
function link(text,href,cls){const a=make('a',text,cls);a.href=href;return a;}
const photoIds={priego:['el-ruedo','cerro-de-la-cruz','barrio-de-la-villa','fuente-del-rey','zuheros'],caravaca:['vera-cruz','encarnacion','el-salvador','fuentes-del-marques','barranda']};
const pageText={
 en:{explore:'Four-day culinary package',change:'Choose destination',other:'Discover the other destination',mc:'MC tours',package:'Four-day package',campBook:'Request camping',distance:'Distance',time:'Riding time (est.)',outing:'Suggested total outing incl. stops',hours:'h',short:'Shorter rides',half:'Half-day journeys',full:'Full-day mountain & heritage tours',fullIntro:'Take the whole day for mountain scenery, historic towns and unhurried stops.',halfIntro:'Make time for a longer lunch or a visit to a historical site.',shortIntro:'Easier loops with time for coffee or a short visit.',maps:'Open route in Google Maps',source:'Visitor information',note:'Driving estimates, excluding stops. Suggested outing durations include breaks and visits but are not guaranteed schedules. Routes are motor-vehicle routing suggestions and may use faster road links; confirm access, weather, opening times and road conditions before riding. Google Maps may recalculate the route. The exact Villa Gemina site is to be confirmed.'},
 es:{explore:'Paquete gastronómico de cuatro días',change:'Elegir destino',other:'Descubre el otro destino',mc:'Rutas en moto',package:'Paquete de cuatro días',campBook:'Solicitar camping',distance:'Distancia',time:'Tiempo de conducción estimado',outing:'Duración sugerida con paradas',hours:'h',short:'Rutas cortas',half:'Rutas de medio día',full:'Jornadas de montaña y patrimonio',fullIntro:'Dedica el día a paisajes de montaña, pueblos históricos y paradas tranquilas.',halfIntro:'Reserva tiempo para almorzar o visitar un lugar histórico.',shortIntro:'Circuitos más cortos con tiempo para un café o una visita.',maps:'Abrir ruta en Google Maps',source:'Información turística',note:'Tiempos de conducción sin paradas. Las duraciones sugeridas incluyen pausas y visitas, no son horarios garantizados. Son propuestas para vehículos a motor y pueden incluir enlaces rápidos; comprueba accesos, clima, horarios y carreteras antes de salir. Google Maps puede recalcular la ruta. Ubicación exacta pendiente de confirmar.'},
 sv:{explore:'Gastronomiskt fyradagarsprogram',change:'Välj destination',other:'Upptäck den andra destinationen',mc:'MC-turer',package:'Fyradagarsprogram',campBook:'Förfrågan om camping',distance:'Avstånd',time:'Beräknad körtid',outing:'Föreslagen total turtid inkl. stopp',hours:'tim',short:'Kortare turer',half:'Halvdagsturer',full:'Heldagsturer · berg och kulturarv',fullIntro:'Avsätt hela dagen för bergslandskap, historiska städer och stopp i lugn takt.',halfIntro:'Gott om tid för en längre lunch eller en historisk sevärdhet.',shortIntro:'Kortare rundor med tid för fika eller ett kort besök.',maps:'Öppna rutt i Google Maps',source:'Turistinformation',note:'Beräknad körtid utan stopp. Föreslagen total turtid inkluderar pauser och besök men är inget garanterat schema. Rutterna är beräknade för motorfordon och kan även innehålla snabbare vägsträckor; kontrollera framkomlighet, väder, öppettider och vägförhållanden före avfärd. Google Maps kan räkna om rutten. Villa Geminas exakta plats ska bekräftas.'}
};
function actualPhoto(id,label,cls='site-photo'){
 const p=photos[id],figure=make('figure',null,cls),img=make('img'),credit=make('figcaption',null,'photo-credit');img.src=p.src;img.alt=label;img.loading='lazy';img.decoding='async';img.dataset.realPhoto='';credit.append(make('span',label+' · '),photoCredit(p,language));figure.append(img,credit);return figure;
}
function conceptPhoto(id,label,cls='site-photo'){
 const figure=make('figure',null,cls),img=make('img'),caption=make('figcaption',label+' · '+copy(gastronomy.concept),'photo-credit');img.src='assets/'+id+'.webp';img.alt=label;img.loading='lazy';img.decoding='async';figure.append(img,caption);return figure;
}
function formatDuration(minutes){return (minutes>=60?Math.floor(minutes/60)+' h ':'')+(minutes%60||minutes<60?minutes%60+' min':'');}
function requestLink(service){return destinationLink('booking.html',destination)+'&service='+encodeURIComponent(service);}
function renderRides(){
 const t=pageText[language],rides=byId('rides'),guide=rideGuide[destination],dataList=routeMaps[destination];
 rides.replaceChildren(make('p',place.name,'eyebrow'),make('h2',copy(destinationUI.rides)),make('p',copy(destinationUI.routesIntro),'route-intro'));
 for(const kind of ['full','half','short']){
  const section=make('div',null,'ride-group'),groupHead=make('div',null,'ride-group-heading');groupHead.append(make('h3',t[kind]),make('p',t[kind+'Intro']));section.append(groupHead);
  const grid=make('div',null,'ride-grid');
  for(const [i,info] of guide.entries()){
   if(info.kind!==kind)continue;
   const r=place.rides[i]||info,data=dataList[i],card=make('article',null,'place-card ride-card'),heading=make('div',null,'ride-card-heading');
   heading.append(make('h4',copy(r.title)),make('p',copy(r.desc)));
   const stats=make('div',null,'route-stats'),dist=make('div'),time=make('div'),outing=make('div',null,'outing-stat');
   dist.append(make('strong',new Intl.NumberFormat(locales[language],{maximumFractionDigits:1}).format(data.distanceKm)+' km'),make('span',t.distance));
   time.append(make('strong',formatDuration(data.minutes)),make('span',t.time));
   outing.append(make('strong',info.outing+' '+t.hours),make('span',t.outing));stats.append(dist,time,outing);
   const actions=make('div',null,'route-actions'),maps=link(t.maps+' ↗',navigationURL(data.points),'text-link');maps.target='_blank';maps.rel='noopener';
   const stops=data.points.map(p=>p.name).join(' → ');
   actions.append(maps,link(copy(destinationUI.quoteRide),requestLink('motor-tour')+'&route='+encodeURIComponent(stops),'btn dark'));
   const sources=link(t.source+' →',info.source,'text-link route-source');sources.target='_blank';sources.rel='noopener';
   card.append(actualPhoto(info.photo,copy(info.photoLabel),'route-photo'),heading,stats,routeMap(data,language,info.notes.map(copy)),sources,actions);grid.append(card);
  }
  section.append(grid);rides.append(section);
 }
 rides.append(make('p',t.note,'fine route-note'));
}
function renderDestination(){
 const t=pageText[language];
 document.title='Villa Gemina | '+place.name;
 byId('hero-title').textContent=place.name;
 byId('hero-region').textContent=copy(place.region);byId('hero-tagline').textContent=copy(place.tagline);
 byId('hero-explore').textContent=t.explore;byId('nav-rides').textContent=t.mc;byId('hero-mc').textContent=t.mc;byId('nav-package').textContent=t.package;byId('hero-focus').textContent=copy(gastronomy.focus);byId('camp-book').textContent=t.campBook;
 byId('hero-credit').replaceChildren(photoCredit(photos[destination],language));
 const detail=byId('destination-details');detail.replaceChildren(make('p',copy(place.region),'eyebrow'),make('h2',copy(place.tagline)),make('p',copy(place.description)),make('p',copy(destinationUI.plan),'fine'),link(copy(destinationUI.tourism)+' →',place.tourism,'text-link'));
 const sw=byId('destination-switch');const other=destinationIds.find(id=>id!==destination);sw.replaceChildren(link('← '+t.change,'destinations.html','text-link'),link(t.other+': '+destinations[other].name+' →',destinationLink('index.html',other),'text-link'));
 const history=byId('history');history.replaceChildren(make('p',place.name,'eyebrow'),make('h2',copy(destinationUI.history)));const list=make('div',null,'place-grid');
 for(const [i,site] of place.places.entries()){
  const p=photos[photoIds[destination][i]],card=make('article',null,'place-card photo-place-card'),figure=make('figure',null,'site-photo'),img=make('img');
  img.src=p.src;img.alt=p.title.replace(/\.jpg$/i,'');img.loading='lazy';img.decoding='async';img.dataset.realPhoto='';
  const credit=make('figcaption',null,'photo-credit');credit.append(photoCredit(p,language));figure.append(img,credit);
  const content=make('div',null,'place-card-copy');content.append(make('h3',site.name),make('p',copy(site.desc)),link(copy(destinationUI.source)+' →',site.url,'text-link'));card.append(figure,content);list.append(card);
 }history.append(list);
 const story=stories[destination][language],walk=make("div",null,"heritage-walk");
 history.insertBefore(make("h3",story[0],"story-title"),list);
 for(const i of [1,3,5]){const part=make("article");part.append(make("h4",story[i]),make("p",story[i+1]));walk.append(part);}
 history.insertBefore(walk,list);
 const [label,body]=care[language],careBox=make("details",null,"care-note");careBox.append(make("summary",label),make("p",body));history.append(careBox);
 renderRides();
 // Every entry point carries the chosen destination into the request form.
 all('a[href]').forEach(a=>{const h=a.getAttribute('href');if(h==='booking.html'||h==='shop.html'||/^booking\.html\?destination=[^&]+$/.test(h)||/^shop\.html\?destination=[^&]+$/.test(h))a.href=destinationLink(h.split('?')[0],destination);});
 document.querySelector('[data-t="marketText"]').textContent=copy(regional[destination].intro);

}
function renderProgram(){
 const g=gastronomy;
 byId('package-kicker').textContent='VILLA GEMINA · '+translateLabel(['4 DAYS / 3 NIGHTS','4 DÍAS / 3 NOCHES','4 DAGAR / 3 NÄTTER']);
 for(const [id,key] of [['package-title','title'],['package-intro','intro'],['package-price','packagePrice'],['package-couple','couple'],['package-book','requestPackage'],['includes-heading','includes'],['program-heading','dayHeading'],['package-note','note'],['menu-example','menuExample'],['menu-note','menuNote'],['bread-book','reserve']])byId(id).textContent=copy(g[key]);
 byId('menu-example').hidden=true;
 byId('package-inclusions').replaceChildren(...g.inclusionItems.map(item=>make('li',copy(item))));
 const grid=byId('program');grid.replaceChildren();
 g.day.forEach((day,i)=>{
  const card=make('article',null,'program-card'),body=make('div',null,'program-card-copy'),number=make('p',translateLabel(['Day','Día','Dag'])+' '+(i+1),'eyebrow'),title=make('h4',copy(day.title)),items=make('ul');
  for(const item of day.items)items.append(make('li',copy(item)));
  if(i===2)items.append(make('li',copy(g.localVisit[destination])));
  body.append(number,title,items);card.append(day.photo?actualPhoto(day.photo,copy(day.label),'program-photo'):conceptPhoto(day.image,copy(day.label),'program-photo'),body);grid.append(card);
 });
 const experiences=byId('food-experiences');experiences.replaceChildren(make('h3',copy(g.visitsTitle)),make('p',copy(g.visitsIntro)));const cards=make('div',null,'food-sale-grid');
 for(const item of g.visits){
  const card=make('article',null,'food-sale-card'),body=make('div',null,'food-sale-copy'),price=make('p',null,'food-sale-price');price.append(make('strong',money(item.price)),make('span',copy(g.perGuest)));
  body.append(make('h4',copy(item.title)),make('p',copy(item.desc)),price,link(copy(g.reserve),requestLink(item.service),'btn dark'));
  card.append(item.photo?actualPhoto(item.photo,copy(item.label),'sale-photo'):conceptPhoto(item.image,copy(item.title),'sale-photo'),body);cards.append(card);
 }
 experiences.append(cards,make('p',copy(g.tasting),'fine'));
 byId('bakery-credit').replaceChildren(make('span',copy(g.day[3].label)+' · '),photoCredit(photos['food-bread'],language));
 byId('market-credit').replaceChildren(make('span',copy(g.day[2].label)+' · '),photoCredit(photos['food-olives'],language));
}
function renderRates(){
 for(const [group,rows] of Object.entries(rates)){const root=byId(group+'-rates');if(!root)continue;root.replaceChildren();rows.forEach(([price,...labels])=>{const row=document.createElement('div');row.className='rate-row';const title=document.createElement('span');title.textContent=group==='market'&&destination==='caravaca'&&labels[0].startsWith('Montilla')?translateLabel(['Regional wine','Vino regional','Regionalt vin']):translateLabel(labels);const value=document.createElement('strong');value.textContent=money(price)+(group==='camp'?translateLabel(['/night','/noche','/natt']):'');row.append(title,value);root.append(row)})}
}
const lightbox=byId('lightbox');
function renderGallery(){
 const grid=byId('gallery-grid');grid.replaceChildren();for(const [name,...labels] of gallery){const label=translateLabel(labels);const button=document.createElement('button');button.type='button';const img=document.createElement('img');img.src='assets/'+name+'.webp';img.alt=label;img.loading='lazy';const caption=document.createElement('span');caption.textContent=label;button.append(img,caption);button.addEventListener('click',()=>{byId('lightbox-img').src=img.src;byId('lightbox-img').alt=label;byId('lightbox-caption').textContent=label+' · '+translateLabel(['AI concept illustration','Ilustración conceptual por IA','AI-genererad konceptillustration']);lightbox.showModal()});grid.append(button)}
}
function renderQuoteOptions(){
 const sel=byId('experience');const old=sel.value||'0';sel.replaceChildren();quoteOptions.forEach((item,i)=>{const op=new Option(translateLabel(item.labels)+' — '+money(item.price),String(i));sel.add(op)});sel.value=old;updateQuote();
}
function updateQuote(){
 const item=quoteOptions[Number(byId('experience').value)]??quoteOptions[0];const q=byId('quantity');q.max=item.max;const labels={guests:['Guests','Personas','Gäster'],nights:['Nights (one pitch)','Noches (una parcela)','Nätter (en plats)'],families:['Families (2 adults + 2 children each)','Familias (2 adultos + 2 niños)','Familjer (2 vuxna + 2 barn)']};byId('quantity-label').textContent=translateLabel(labels[item.unit]);const count=q.valueAsNumber;
 byId('quote-total').textContent=Number.isInteger(count)&&count>=1&&count<=item.max?money(item.price*count):'—';
}
all('[data-language]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.language)));
byId('experience').addEventListener('change',()=>{const q=byId('quantity');const item=quoteOptions[Number(byId('experience').value)];if(q.valueAsNumber>item.max)q.value=item.max;updateQuote()});
byId('quantity').addEventListener('input',updateQuote);byId('quote-form').addEventListener('submit',e=>e.preventDefault());
byId('close-lightbox').addEventListener('click',()=>lightbox.close());lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
const menu=byId('menu-toggle'),nav=byId('navigation');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
setLanguage(language);

// Keep destination previews aligned with the current catalogue after a quote.
// Static prices remain available when the shop service cannot be reached.
async function refreshRetailPrices(){
 try{
  const res=await fetch('/api/gemina?action=catalog&destination='+encodeURIComponent(destination),{cache:'no-store'});
  if(!res.ok)return;
  const {products}=await res.json();
  if(!Array.isArray(products))return;
  const prices=new Map(products.map(p=>[p.id,p.price_cents]));
  if(shopPrices&&prices.size===shopPrices.size&&products.every(p=>shopPrices.get(p.id)===p.price_cents))return;
  shopPrices=prices;
  renderCulinary(destination,language,prices);
 }catch{ /* Use the last complete catalogue. */ }
}
refreshRetailPrices();
window.addEventListener('pageshow',event=>{if(event.persisted)refreshRetailPrices()});

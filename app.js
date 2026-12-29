import {destinations,destinationUI,destinationIds,destinationFromURL,destinationLink} from './data/destinations.js';
import {translations,itinerary,rates,gallery,quoteOptions} from './data/content.js';
const all=(s)=>[...document.querySelectorAll(s)];
const byId=(id)=>document.getElementById(id);
const defaultCopy=new Map(all('[data-t]').map(el=>[el.dataset.t,el.innerHTML]));
const langIndex={en:0,es:1,sv:2};
const locales={en:'en-IE',es:'es-ES',sv:'sv-SE'};
const languages=['en','es','sv'];
let language='en',selectedDay=0;
const destination=destinationFromURL();
const place=destinations[destination];
const copy=x=>x[language]||x.en;
try{const stored=localStorage.getItem('villa-language');if(languages.includes(stored))language=stored;}catch{}
const money=(amount)=>new Intl.NumberFormat(locales[language],{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(amount);
const translateLabel=(labels)=>labels[langIndex[language]] || labels[0];
function setLanguage(next){
 language=next;document.documentElement.lang=next;
 try{localStorage.setItem('villa-language',next)}catch{}
 all('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===next)));
 all('[data-t]').forEach(el=>{el.innerHTML=translations[next]?.[el.dataset.t]??defaultCopy.get(el.dataset.t)});
 renderDestination(); renderDay(); renderRates(); renderGallery(); renderQuoteOptions();
}
function make(tag,text,cls){const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;}
function link(text,href,cls){const a=make('a',text,cls);a.href=href;return a;}
function renderDestination(){
 document.title='Villa Gemina | '+place.name;
 byId('destination-title').textContent=copy(destinationUI.choose);
 byId('destination-intro').textContent=copy(destinationUI.concept);
 const hero=byId('hero-destinations'),cards=byId('destination-cards');hero.replaceChildren();cards.replaceChildren();
 for(const id of destinationIds){const d=destinations[id],url=destinationLink('index.html',id)+'#destinations';
 const a=link(d.name,url,id===destination?'current':'');if(id===destination)a.setAttribute('aria-current','page');hero.append(a);
 const card=link(null,url,'destination-card'+(id===destination?' selected':''));
 const img=make('img');img.src='assets/'+d.image+'.webp';img.alt=copy(destinationUI.plan);img.loading='lazy';
 const inner=make('div',null,'destination-card-copy');inner.append(make('span',copy(d.region),'eyebrow'),make('h3',d.name),make('p',copy(d.short)));if(id===destination){card.setAttribute('aria-current','page');inner.append(make('span',copy(destinationUI.selected),'destination-active'));}card.append(img,inner);cards.append(card);}
 const detail=byId('destination-details');detail.replaceChildren(make('p',copy(place.region),'eyebrow'),make('h2',copy(place.tagline)),make('p',copy(place.description)),make('p',copy(destinationUI.plan),'fine'),link(copy(destinationUI.tourism),place.tourism,'text-link'));
 const history=byId('history');history.replaceChildren(make('p',place.name,'eyebrow'),make('h2',copy(destinationUI.history)));const list=make('div',null,'place-grid');
 for(const site of place.places){const card=make('article',null,'place-card');card.append(make('h3',site.name),make('p',copy(site.desc)),link(copy(destinationUI.source)+' →',site.url,'text-link'));list.append(card);}history.append(list);
 const rides=byId('rides');rides.replaceChildren(make('p',place.name,'eyebrow'),make('h2',copy(destinationUI.rides)),make('p',copy(destinationUI.routesIntro),'route-intro'));const rideGrid=make('div',null,'ride-grid');
 for(const r of place.rides){const card=make('article',null,'place-card ride-card');card.append(make('h3',copy(r.title)),make('p',r.stops,'route-stops'),make('p',copy(r.desc)),link(copy(destinationUI.quoteRide),destinationLink('booking.html',destination)+'&service=motor-tour&route='+encodeURIComponent(r.stops),'btn dark'));rideGrid.append(card);}rides.append(rideGrid);
 // Every entry point carries the chosen destination into the request form.
 all('a[href]').forEach(a=>{const h=a.getAttribute('href');if(h==='booking.html'||h==='shop.html'||/^booking\.html\?destination=[^&]+$/.test(h)||/^shop\.html\?destination=[^&]+$/.test(h))a.href=destinationLink(h.split('?')[0],destination);});
 if(destination==='caravaca')document.querySelector('[data-t="marketText"]').textContent=({en:'Our planned shop features olive oil, regional cheeses, cured meats, saffron and bakery products. The regional assortment will be confirmed with suppliers in Murcia.',es:'Nuestra tienda ofrecerá aceite de oliva, quesos regionales, embutidos, azafrán y productos de panadería. El surtido regional se confirmará con proveedores de Murcia.',sv:'Den planerade butiken erbjuder olivolja, regionala ostar, charkuterier, saffran och bröd. Det lokala sortimentet bekräftas med leverantörer i Murcia.'})[language];
 document.querySelector('.hero .eyebrow').textContent=place.name.toUpperCase()+' · '+copy(place.region).toUpperCase();
}
function renderDay(){
 const buttonGroup=byId('day-buttons');buttonGroup.replaceChildren();
 itinerary.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.textContent=translateLabel(['Day','Día','Dag'])+' '+(i+1);b.setAttribute('aria-pressed',String(selectedDay===i));b.addEventListener('click',()=>{selectedDay=i;renderDay();buttonGroup.children[i].focus()});buttonGroup.append(b)});
 const detail=byId('day-detail');const [title,baseDesc]=itinerary[selectedDay][language];const desc=selectedDay===2?copy(place.visit):baseDesc;const strong=document.createElement('strong');strong.textContent=title;detail.replaceChildren(strong,document.createTextNode(desc));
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

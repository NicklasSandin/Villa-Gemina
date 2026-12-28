import {translations,itinerary,rates,gallery,quoteOptions} from './data/content.js';
const all=(s)=>[...document.querySelectorAll(s)];
const byId=(id)=>document.getElementById(id);
const defaultCopy=new Map(all('[data-t]').map(el=>[el.dataset.t,el.innerHTML]));
const langIndex={en:0,es:1,sv:2};
const locales={en:'en-IE',es:'es-ES',sv:'sv-SE'};
const languages=['en','es','sv'];
let language='en',selectedDay=0;
try{const stored=localStorage.getItem('villa-language');if(languages.includes(stored))language=stored;}catch{}
const money=(amount)=>new Intl.NumberFormat(locales[language],{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(amount);
const translateLabel=(labels)=>labels[langIndex[language]] || labels[0];
function setLanguage(next){
 language=next;document.documentElement.lang=next;
 try{localStorage.setItem('villa-language',next)}catch{}
 all('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===next)));
 all('[data-t]').forEach(el=>{el.innerHTML=translations[next]?.[el.dataset.t]??defaultCopy.get(el.dataset.t)});
 renderDay(); renderRates(); renderGallery(); renderQuoteOptions();
}
function renderDay(){
 const buttonGroup=byId('day-buttons');buttonGroup.replaceChildren();
 itinerary.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.textContent=translateLabel(['Day','Día','Dag'])+' '+(i+1);b.setAttribute('aria-pressed',String(selectedDay===i));b.addEventListener('click',()=>{selectedDay=i;renderDay();buttonGroup.children[i].focus()});buttonGroup.append(b)});
 const detail=byId('day-detail');const [title,desc]=itinerary[selectedDay][language];const strong=document.createElement('strong');strong.textContent=title;detail.replaceChildren(strong,document.createTextNode(desc));
}
function renderRates(){
 for(const [group,rows] of Object.entries(rates)){const root=byId(group+'-rates');root.replaceChildren();rows.forEach(([price,...labels])=>{const row=document.createElement('div');row.className='rate-row';const title=document.createElement('span');title.textContent=translateLabel(labels);const value=document.createElement('strong');value.textContent=money(price)+(group==='camp'?translateLabel(['/night','/noche','/natt']):'');row.append(title,value);root.append(row)})}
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

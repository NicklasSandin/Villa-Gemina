import {destinations,destinationIds,destinationUI} from './data/destinations.js';
import {photos} from './data/photos.js';
import {photoCredit} from './media.js';
const legacy=new URL(location.href).searchParams.get('destination');
if(destinationIds.includes(legacy))location.replace(legacy+'.html'+location.hash);
const copyExtra={
 skip:{en:'Skip to content',es:'Saltar al contenido',sv:'Hoppa till innehållet'},
 shop:{en:'Shop delicacies →',es:'Visitar la tienda →',sv:'Till delikatessbutiken →'},
 region:{en:'VILLA GEMINA · SPAIN',es:'VILLA GEMINA · ESPAÑA',sv:'VILLA GEMINA · SPANIEN'},
 enter:{en:'Explore destination →',es:'Descubrir el destino →',sv:'Upptäck destinationen →'},
 plan:{en:'Proposed destinations · Exact sites and opening subject to confirmation',es:'Destinos propuestos · Ubicaciones exactas y apertura pendientes de confirmación',sv:'Planerade destinationer · Exakta platser och öppningsdatum är ännu inte bekräftade'},
 footer:{en:'Proposed rural hospitality project · Andalucía & Murcia, Spain · Requests only · No online payment.',es:'Proyecto de turismo rural · Andalucía y Murcia, España · Solo solicitudes · Sin pago en línea.',sv:'Planerat landsbygdsprojekt · Andalusien och Murcia, Spanien · Förfrågningar · Ingen onlinebetalning.'},
 admin:{en:'Staff sign-in',es:'Acceso del personal',sv:'Personalinloggning'}
};
let lang='en';try{const s=localStorage.getItem('villa-language');if(['en','es','sv'].includes(s))lang=s}catch{}
function render(next){lang=next;document.documentElement.lang=lang;try{localStorage.setItem('villa-language',lang)}catch{}
 document.title='Villa Gemina | '+destinationUI.choose[lang];
 document.querySelector('.languages').setAttribute('aria-label',{en:'Language',es:'Idioma',sv:'Språk'}[lang]);
 document.querySelector('.header .brand').setAttribute('aria-label',{en:'Villa Gemina home',es:'Inicio de Villa Gemina',sv:'Villa Geminas startsida'}[lang]);
 document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));
 document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=(copyExtra[el.dataset.ui]||destinationUI[el.dataset.ui])[lang]);
 for(const id of destinationIds){const d=destinations[id];document.getElementById(id+'-region').textContent=d.region[lang];document.getElementById(id+'-short').textContent=d.short[lang];document.getElementById(id+'-credit').replaceChildren(photoCredit(photos[id],lang));}
}
document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.language)));render(lang);

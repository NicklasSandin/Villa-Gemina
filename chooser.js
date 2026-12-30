import {destinations,destinationIds,destinationUI} from './data/destinations.js';
import {photos} from './data/photos.js';
import {photoCredit} from './media.js';
const params=new URL(location.href).searchParams,legacy=params.get('destination');
const experience=params.get('experience');
if(params.has('product')||params.has('category')||/^#(basket|products|sku-.*)$/.test(location.hash))location.replace('shop.html'+location.search+location.hash);
else if(destinationIds.includes(legacy))location.replace(legacy+'.html'+location.hash);
if(['stay','camp','rides'].includes(experience))document.querySelectorAll('.destination-card').forEach(a=>a.hash=experience);
const copyExtra={
 home:{en:'Home',es:'Inicio',sv:'Startsida'},
 places:{en:'Destinations',es:'Destinos',sv:'Destinationer'},
 store:{en:'Online shop',es:'Tienda online',sv:'Webbutik'},
 headline:{en:'A taste of Spain',es:'Sabores de España',sv:'Smaker från Spanien'},
 intro:{en:'Shop for olive oil, honey and cheese from Spain. Discover the countryside behind the flavours through our plans for rural stays.',es:'Compra aceite de oliva, miel y quesos de España. Descubre también nuestras propuestas de turismo rural.',sv:'I vår webbutik hittar du spansk olivolja, honung och ost. Upptäck också våra planer för boende och matupplevelser på den spanska landsbygden.'},
 shipping:{en:'EU delivery · PayPal or bank transfer after confirmation',es:'Envíos a la UE · PayPal o transferencia tras la confirmación',sv:'Leverans inom EU · PayPal eller banköverföring efter orderbekräftelse'},
 planned:{en:'PLANNED EXPERIENCES',es:'EXPERIENCIAS EN PROYECTO',sv:'PLANERADE UPPLEVELSER'},
 visit:{en:'Visit Villa Gemina',es:'Visita Villa Gemina',sv:'Besök Villa Gemina'},
 stay:{en:'Gastronomy →',es:'Gastronomía →',sv:'Gastronomi →'},
 camp:{en:'Tent camping →',es:'Acampada en tienda →',sv:'Tältcamping →'},
 rides:{en:'Motorcycle tours →',es:'Rutas en moto →',sv:'MC-turer →'},
 illustration:{en:'Concept illustrations. Locations and opening dates are not yet confirmed.',es:'Imágenes conceptuales. Ubicaciones y fechas de apertura por confirmar.',sv:'Bilderna är konceptillustrationer. Exakta platser och öppningsdatum är ännu inte bekräftade.'},
 skip:{en:'Skip to content',es:'Saltar al contenido',sv:'Hoppa till innehållet'},
 shop:{en:'Visit the online shop →',es:'Visitar la tienda →',sv:'Till webbutiken →'},
 region:{en:'VILLA GEMINA · SPAIN',es:'VILLA GEMINA · ESPAÑA',sv:'VILLA GEMINA · SPANIEN'},
 enter:{en:'Explore destination →',es:'Descubrir el destino →',sv:'Upptäck destinationen →'},
 plan:{en:'Proposed destinations · Exact sites and opening subject to confirmation',es:'Destinos propuestos · Ubicaciones exactas y apertura pendientes de confirmación',sv:'Planerade destinationer · Exakta platser och öppningsdatum är ännu inte bekräftade'},
 footer:{en:'Spanish delicatessen · EU delivery',es:'Delicatessen españolas · Envíos a la UE',sv:'Spanska delikatesser · Leverans inom EU'},
 admin:{en:'Staff sign-in',es:'Acceso del personal',sv:'Personalinloggning'}
};
let lang=['sv','es'].includes(navigator.language.slice(0,2))?navigator.language.slice(0,2):'en';try{const s=localStorage.getItem('villa-language');if(['en','es','sv'].includes(s))lang=s}catch{}
function render(next){lang=next;document.documentElement.lang=lang;try{localStorage.setItem('villa-language',lang)}catch{}
 document.title='Villa Gemina | '+(document.querySelector('.vg-home')?copyExtra.headline:destinationUI.choose)[lang];
 document.querySelector('.languages').setAttribute('aria-label',{en:'Language',es:'Idioma',sv:'Språk'}[lang]);
 document.querySelector('.header .brand').setAttribute('aria-label',{en:'Villa Gemina home',es:'Inicio de Villa Gemina',sv:'Villa Geminas startsida'}[lang]);
 document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));
 document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=(copyExtra[el.dataset.ui]||destinationUI[el.dataset.ui])[lang]);
 if(document.querySelector('.vg-home'))return;
 if(['stay','camp','rides'].includes(experience))document.querySelectorAll('[data-ui="enter"]').forEach(el=>el.textContent=copyExtra[experience][lang]);
 for(const id of destinationIds){const d=destinations[id];document.getElementById(id+'-region').textContent=d.region[lang];document.getElementById(id+'-short').textContent=d.short[lang];document.getElementById(id+'-credit').replaceChildren(photoCredit(photos[id],lang));}
}
document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.language)));render(lang);

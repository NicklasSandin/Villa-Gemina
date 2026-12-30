import {menus,culinaryUI as t,regional,heraldry,daytime} from './data/culinary.js';
import {retailFor} from './data/retail.js';
import {photos} from './data/photos.js';
import {photoCredit} from './media.js';
import {destinationLink} from './data/destinations.js';
const local=(x,lang)=>x?.[lang]||x?.en||'';
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
const link=(text,href,cls)=>{let a=el('a',cls,text);a.href=href;return a;};
const money=(cents,lang)=>new Intl.NumberFormat({en:'en-IE',es:'es-ES',sv:'sv-SE'}[lang],{style:'currency',currency:'EUR',maximumFractionDigits:2}).format(cents/100);
const conceptLabel={en:'AI concept illustration',es:'Ilustración conceptual por IA',sv:'AI-genererad konceptillustration'};
export function shopPhoto(item,lang,name){
 if(!item)return null;
 const fig=el('figure','sku-photo'),img=el('img');
 const label={en:'AI illustration',es:'Ilustración con IA',sv:'AI-illustration'}[lang];
 img.src='assets/shop/'+item.id+'.webp';img.width=303;img.height=303;
 img.alt=name+' · '+label;img.loading='lazy';img.decoding='async';
 fig.append(img,el('figcaption','',label));return fig;
}
export function culinaryPhoto(id,lang,label){
 if(!id)return null;
 let figure=el('figure','culinary-photo'),img=el('img'),caption=el('figcaption','photo-credit');
 const [name,part]=id.split(':');const photo=photos[name];
 if(photo){
  img.src=photo.src;caption.append(el('span','',local(t.examples,lang)+' · '),photoCredit(photo,lang));figure.append(img,caption);
 }else if(['main-dishes','starters','desserts','twin-heritage'].includes(name)){
  img.src='assets/'+name+'.webp';caption.textContent=conceptLabel[lang];
  if(part!==undefined){const crop=el('div','dish-crop');crop.style.setProperty('--col',Number(part)%2);crop.style.setProperty('--row',Math.floor(Number(part)/2));crop.append(img);figure.append(crop,caption);}else figure.append(img,caption);
 }else return null;
 img.alt=label+' · '+(photo?local(t.examples,lang):conceptLabel[lang]);img.loading='lazy';img.decoding='async';return figure;
}
function external(text,href){const a=link(text+' ↗',href,'text-link');a.target='_blank';a.rel='noopener';return a;}
export function renderCulinary(destination,lang,prices=null){
 const c=x=>local(x,lang);
 const root=document.getElementById('culinary-menus');if(!root)return;
 root.replaceChildren(el('h3','culinary-title',c(t.heading)),el('p','culinary-intro',c(t.introduction)));
 const grid=el('div','menu-grid');
 for(const menu of menus[destination]){
  const article=el('article','culinary-menu'+(menu.id==='templar'?' medieval-menu':''));const head=el('div','culinary-menu-head');
  head.append(el('h4','',c(menu.title)),el('p','',c(menu.description)));
  const dishes=el('div','menu-dishes');
  for(const [i,dish] of menu.dishes.entries()){
   const row=el('div','menu-dish');const fig=culinaryPhoto(dish.photo,lang,dish.name);if(fig)row.append(fig);
   const content=el('div','menu-dish-copy');content.append(el('p','eyebrow',c(t.courses[i])),el('h5','',dish.name),el('p','',c(dish.description)),el('details','dish-allergen'));const details=content.lastChild;details.append(el('summary','',c(t.allergens)),el('p','',c(dish.allergens)));
   row.append(content);dishes.append(row);
  }
  const footer=el('div','menu-footer');footer.append(el('strong','',money(5500,lang)+' / '+({en:'guest',es:'persona',sv:'gäst'}[lang])),link(c(t.book),destinationLink('booking.html',destination)+'&service=dinner&menu='+encodeURIComponent(menu.id),'btn dark'));
  article.append(head,dishes,footer);grid.append(article);
 }
 root.append(grid,el('p','fine',c(t.notice)),external(c(t.source),regional[destination].historySource));
 const day=el('div','daytime-menu');day.append(el('h3','culinary-title',c(daytime.title)),el('p','culinary-intro',c(daytime.intro)));const dayGrid=el('div','daytime-grid');
 for(const item of [...daytime.common,...daytime[destination]]){const card=el('article','daytime-card');const fig=culinaryPhoto(item.photo,lang,c(item.name));if(fig)card.append(fig);const body=el('div','daytime-copy');body.append(el('h4','',c(item.name)),el('p','',c(item.desc)),el('strong','retail-preview-price',money(item.price*100,lang)));if(item.product)body.append(link(c(t.shopCTA),destinationLink('shop.html',destination)+'&product='+item.product,'text-link'));card.append(body);dayGrid.append(card);}
 day.append(dayGrid);root.append(day);
 const special=document.getElementById('medieval-heritage');special.hidden=false;
 if(destination==='caravaca'){
  const section=el('div','medieval-panel'),image=culinaryPhoto('twin-heritage',lang,c(heraldry.title)),text=el('div','medieval-copy');text.append(el('p','eyebrow','CARAVACA · 1266–1312'),el('h3','',c(heraldry.title)),el('p','',c(heraldry.text)),el('p','',c(heraldry.family)),el('p','fine',c(heraldry.tower)),external(c(t.source),heraldry.source),external('Torreón de los Templarios',heraldry.towerSource),link(c(t.book),destinationLink('booking.html',destination)+'&service=dinner&menu=templar','btn dark'));section.append(image,text);special.replaceChildren(section);
 }else{
  const section=el('div','medieval-panel roman-heraldry-panel'),image=culinaryPhoto('twin-heritage',lang,'Villa Gemina'),text=el('div','medieval-copy');
  text.append(el('p','eyebrow','LEGIO VII GEMINA'),el('h3','',c({en:'A family table under two shields',es:'Una mesa familiar bajo dos escudos',sv:'Familjens bord under två släktsköldar'})),el('p','',c({en:'In Priego, the Roman-inspired dining and olive grove remain the theme. The founders’ two shields provide a personal motif for banners, menus, bakery labels and gift boxes.',es:'En Priego, el comedor de inspiración romana y el olivar siguen siendo el tema. Los dos escudos de los fundadores aportan un motivo personal para estandartes, menús, etiquetas y cajas regalo.',sv:'I Priego förblir det romerskt inspirerade köket och olivlunden temat. Grundarnas två släktsköldar ger ett personligt motiv åt fanor, menyer, bagerietiketter och presentlådor.'})),el('p','fine',c({en:'Concept illustration; the final family arms are to be based on approved originals.',es:'Ilustración conceptual; los escudos definitivos se basarán en originales aprobados.',sv:'Konceptillustration; de slutliga släktvapnen baseras på godkända original.'})));section.append(image,text);special.replaceChildren(section);
 }
 const bakery=document.getElementById('bakery-assortment'),market=document.getElementById('market-assortment');
 for(const [node,category,title] of [[bakery,'Pistrinum',t.bakery],[market,'Mercatus',t.shop]]){
  node.replaceChildren(el('h3','culinary-title',c(title)));
  if(category==='Mercatus')node.append(el('p','culinary-intro',c(regional[destination].intro)));
  const productGrid=el('div','retail-preview-grid');
  const items=retailFor(destination).filter(p=>!prices||prices.has(p.id)).filter(p=>(category==="Mercatus"?p.category!=="Pistrinum":p.category===category)).sort((a,b)=>Number(b.where===destination)-Number(a.where===destination));
  for(const p of items){
   const card=el('article','retail-preview-card');const name=p['name_'+lang]||p.name_en;
   const figure=shopPhoto(p,lang,name);if(figure)card.append(figure);
   const details=el('div','retail-preview-copy');if(p.where!=='both')details.append(el('span','product-region',c(t.local)));details.append(el('h4','',name),el('p','',c(p.description)),el('strong','retail-preview-price',money(prices?.get(p.id)??p.price_cents,lang)),link(c(t.shopCTA),destinationLink('shop.html',destination)+'&product='+encodeURIComponent(p.id),'text-link'));card.append(details);productGrid.append(card);
  }
  node.append(productGrid,el('p','fine',c(t.shopNote)),link(c(t.shopCTA),destinationLink('shop.html',destination)+(category==='Pistrinum'?'&category=Pistrinum':''),'btn dark'));
  if(category==='Mercatus'){
   const sourcing=el('div','sourcing-panel');sourcing.append(el('h4','',c({en:'Local sourcing shortlist',es:'Posibles zonas proveedoras',sv:'Områden för lokala inköp'})));
   for(const [location,description,url] of regional[destination].sourcing){const item=el('div','sourcing-item');item.append(el('h5','',location),el('p','',c(description)),external(c(t.source),url));if(location.includes('Bullas')){const ph=culinaryPhoto('product-wine',lang,'Bullas');if(ph)item.append(ph);}sourcing.append(item);}node.append(sourcing);
  }
 }
}

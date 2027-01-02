import {selection,groups as collections,boundaries as starts} from './ranges.js';
const root=document.getElementById('collections');

let current=-1;
function make(tag,label,cls){
 const node=document.createElement(tag);
 if(label)node.textContent=label;
 if(cls)node.className=cls;
 return node;
}
function render(){
 const lang=({en:0,es:1,sv:2})[document.documentElement.lang]??0;
 const title=['Preview our collections','Avance de colecciones','Förhandsvisning av kollektioner'][lang];
 const nav=make('nav'),grid=make('div',null,'vg-grid');
 nav.setAttribute('aria-label',title);
 grid.id='vg-preview';
 document.getElementById('vg-journal').href='journal-'+['en','es','sv'][lang]+'.html';
 root.replaceChildren(make('h2',title),nav);
 collections.forEach((name,i)=>{
   const b=make('button',name);b.type='button';b.setAttribute('aria-pressed',String(i===current));b.setAttribute('aria-controls',grid.id);
   b.onclick=()=>{current=current===i?-1:i;render();root.querySelectorAll('button')[i].focus({preventScroll:true})};
   nav.append(b);
 });
 const lifestyle=make('button','Villa Gemina Lifestyle');
 lifestyle.type='button';
 lifestyle.setAttribute('aria-controls','product-grid');
 lifestyle.onclick=()=>{
   current=-1;
   render();
   const filter=document.getElementById('filter');
   document.getElementById('search').value='';
   filter.value='lifestyle';
   filter.dispatchEvent(new Event('change'));
   filter.focus({preventScroll:true});
   document.getElementById('products').scrollIntoView();
 };
 nav.append(lifestyle);
 if(current>=0){
   const notice=make('p',['Ideas under review. AI illustrations show possible designs. These items cannot be ordered yet.','Propuestas en estudio. Las ilustraciones generadas por IA muestran diseños orientativos. Estos artículos aún no se pueden pedir.','Vi undersöker sortimentet. AI-bilderna visar möjliga utföranden. Produkterna går ännu inte att beställa.'][lang]);
   const back=make('a',['Shop available products ↓','Ver productos disponibles ↓','Se butikens produkter ↓'][lang]);back.href='#products';back.style.textDecoration='underline';notice.append(' ',back);root.append(notice);
   for(let i=starts[current];i<starts[current+1];i++){
     const card=make('article'),pic=make('div',null,'vg-picture'),name=selection[i][lang+1];
     pic.style.backgroundImage='url("assets/look/'+selection[i][0]+'.webp")';
     pic.style.backgroundSize='cover';
     const detail=make('a');detail.href='preview-'+['en','es','sv'][lang]+'-'+selection[i][0]+'.html';
     detail.className='vg-detail';detail.append(pic,make('h3',name));
     const link=make('a',['Ask about this item','Consultar por correo','Fråga om varan'][lang]+' ↗');
     link.href='mailto:nicklassanddin@gmail.com?subject='+encodeURIComponent('Villa Gemina • '+collections[current]+' • '+name);
     link.setAttribute('aria-label',link.textContent+' '+name);
     card.append(detail,link);grid.append(card);
   }
 }
 root.append(grid);
}
if(root){render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}

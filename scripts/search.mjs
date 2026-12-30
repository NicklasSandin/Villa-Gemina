import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {retailItems} from '../data/retail.js';
import {sections} from '../data/deli.js';

const base='https://www.villagemina.store/';
const languages=['en','es','sv'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const structured=obj=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj}).replaceAll('<','\\u003c')+'</script>';
const image=p=>'assets/shop/'+p.id+'.webp';
const guide=l=>'catalog-'+l+'.html';
const links=languages.map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+guide(l)+'">').join('');
const texts={
 sv:['Spanska delikatesser','Produktguide','Till webbutiken','Viner visas endast för förfrågningar. Vi bekräftar lager, frakt och totalpris innan du betalar.','AI-illustration','Visa i butiken','Leverans inom EU','Produktbilderna är illustrationer. Kontrollera innehåll, allergener och förpackning innan du bekräftar köpet.'],
 es:['Delicias de España','Guía de productos','Ir a la tienda','Los vinos solo admiten consultas. Confirmamos disponibilidad, envío y precio total antes del pago.','Ilustración con IA','Ver en la tienda','Envíos a la UE','Las imágenes son ilustrativas. Confirma ingredientes, alérgenos y presentación antes de comprar.'],
 en:['Spanish delicacies','Product guide','Visit the shop','Wines are for enquiries only. We confirm availability, shipping and the total before payment.','AI illustration','View in shop','EU delivery','Images are illustrative. Confirm ingredients, allergens and packaging before ordering.']
};
function social(path,title,desc,picture){
 return '<link rel="canonical" href="'+base+path+'">'+Object.entries({'og:title':title,'og:description':desc,'og:url':base+path,'og:type':'website','og:site_name':'Villa Gemina','og:image':base+picture,'twitter:card':'summary_large_image'}).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+esc(v)+'">').join('\n');
}
export async function publishSearch(dir){
 const write=(file,data)=>writeFile(join(dir,file),data);
 const seen=new Set();
 for(const p of retailItems){
  if(seen.has(p.id)||!sections[p.section])throw Error('Check section or SKU '+p.id);
  seen.add(p.id);
  const bytes=await readFile(join(dir,image(p)));
  if(bytes.toString('ascii',8,12)!=='WEBP'||bytes.length<1000)throw Error('Missing image '+p.id);
 }
 const pages={'index.html':'starters','shop.html':'starters','destinations.html':'olive-grove','priego.html':'locations/priego','caravaca.html':'locations/caravaca','booking.html':'canvas-tents'};
 const xml=[];
 const guides=languages.map(l=>'<a href="/'+guide(l)+'" hreflang="'+l+'" lang="'+l+'">'+texts[l][1]+'</a>').join(' · ');
 for(const [file,photo] of Object.entries(pages)){
  const path=file==='index.html'?'':file;
  let html=await readFile(join(dir,file),'utf8');
  const title=html.match(/<title>(.*?)<\/title>/i)[1].replaceAll('&amp;','&');
  const desc=html.match(/name="description" content="([^"]+)"/i)[1];
  let tags=social(path,title,desc,'assets/'+photo+'.webp');
  if(!path)tags+=structured({'@type':'WebSite',name:'Villa Gemina',url:base,inLanguage:languages});
  if(file==='shop.html'){
   tags+=structured({'@type':'CollectionPage',name:title,url:base+path,description:desc,hasPart:languages.map(l=>({'@type':'WebPage',url:base+guide(l),name:texts[l][1],inLanguage:l}))});
   html=html.replace('<main>','<main><noscript><p>'+guides+'</p></noscript>');
  }
  html=html.replace(/<link rel="canonical"[^>]*>/g,'').replace('</head>',tags+'</head>');
  await write(file,html);
  xml.push('<url><loc>'+base+path+'</loc></url>');
 }
 for(const [index,l] of languages.entries()){
  const [title,subtitle,cta,notice,label,more,shipping,illustrations]=texts[l];
  const path=guide(l),name=p=>p['name_'+l],desc=title+' · '+shipping+'. '+notice;
  const groups=Object.keys(sections).filter(k=>retailItems.some(p=>p.section===k));
  const products=groups.flatMap(k=>retailItems.filter(p=>p.section===k));
  const list=structured({'@type':'ItemList',name:title,numberOfItems:products.length,itemListElement:products.map((p,i)=>({'@type':'ListItem',position:i+1,name:name(p),url:base+path+'#'+p.id,image:base+image(p)}))});
  const anchor=k=>esc(sections[k][index]);
  const card=p=>'<article id="'+p.id+'"><figure class="sku-photo"><img loading="lazy" width="303" height="303" src="'+image(p)+'" alt="'+esc(name(p))+' · '+label+'"><figcaption>'+label+'</figcaption></figure><h3>'+esc(name(p))+'</h3><p>'+esc(p.description[l])+'</p><a href="shop.html?lang='+l+'&amp;product='+p.id+'">'+more+' →</a></article>';
  await write(path,'<!doctype html><html lang="'+l+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | '+subtitle+' · Villa Gemina</title><meta name="description" content="'+esc(desc)+'"><link rel="stylesheet" href="styles.css">'+links+social(path,title,desc,'assets/starters.webp')+list+'</head><body class="guide"><header><a class="brand" href="/">VILLA GEMINA</a><nav>'+guides+'</nav></header><main><p class="eyebrow">'+subtitle+' · '+shipping+'</p><h1>'+title+'</h1><a class="btn dark" href="shop.html?lang='+l+'">'+cta+' →</a><p>'+notice+' '+illustrations+'</p><nav>'+groups.map(k=>'<a href="#group-'+k+'">'+anchor(k)+'</a>').join('')+'</nav>'+groups.map(k=>'<section id="group-'+k+'"><h2>'+anchor(k)+'</h2><div class="guide-grid">'+products.filter(p=>p.section===k).map(card).join('\n')+'</div></section>').join('\n')+'</main></body></html>');
  xml.push('<url><loc>'+base+path+'</loc>'+products.map(p=>'<image:image><image:loc>'+base+image(p)+'</image:loc></image:image>').join('')+'</url>');
 }
 await write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+xml.join('\n')+'\n</urlset>');
 await write('robots.txt','User-agent: *\nAllow: /\nAllow: /api/gemina?action=catalog\nDisallow: /api/\nSitemap: '+base+'sitemap.xml\n');
 const summary=['# Villa Gemina','','> Spanish delicatessen with delivery within the EU. Rural stays, camping and motorcycle trips in Spain are planned, with no confirmed opening dates.','','## Shop','','- [Shop]('+base+'shop.html): Current selection and indicative prices in EUR. Customers request a quote. Availability, shipping, allergens and the total must be confirmed before payment. Wine is enquiry only. Product images are AI illustrations, not verified packaging.',...languages.map(l=>'- ['+texts[l][1]+']('+base+guide(l)+'): '+texts[l][0]),'','## Planned destinations','','- [Destinations]('+base+'destinations.html)','- [Priego de Córdoba]('+base+'priego.html)','- [Caravaca de la Cruz]('+base+'caravaca.html)',''].join('\n');
 for(const f of ['llms.txt','llm.txt'])await write(f,summary);
}

import {styleNote} from './wine-notes.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {retailItems} from '../data/retail.js';
import {sections} from '../data/deli.js';

const base='https://www.villagemina.store/';
const languages=['en','es','sv'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const structured=obj=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj}).replaceAll('<','\\u003c')+'</script>';
const image=p=>'assets/shop/'+p.id+'.webp';
const product=(l,p)=>'product-'+l+'-'+p.id+'.html';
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
// Only the original illustrated collection. Remove a SKU when replacing it with photography.
const illustrated=new Set('almonds caravaca-alfajor caravaca-almonds caravaca-anise caravaca-apricot caravaca-artichokes caravaca-bomba caravaca-cabello caravaca-cacahuete caravaca-caperberries caravaca-capers caravaca-chorizo caravaca-cordiales caravaca-heritage-box caravaca-lemon caravaca-magdalenas caravaca-nora caravaca-nora-paste caravaca-paprika caravaca-peach caravaca-pelado caravaca-peppers caravaca-pilgrim-bread caravaca-pisto caravaca-rice caravaca-romana caravaca-shield-biscuit caravaca-thyme caravaca-tomato caravaca-wine-1 caravaca-wine-2 caravaca-wine-3 caravaca-wine-4 caravaca-wine-5 caravaca-wine-6 caravaca-wine-7 caravaca-wine-8 caravaca-wine-cheese caravaca-yemas cheese gift greek-thyme ham herb-mix honey oil olives panis-artolaganus panis-aureus panis-gemina panis-legionis panis-mellitus panis-olivarum pilgrim-box priego-almond priego-black-olive priego-chickpeas priego-fig-loaf priego-goat-cheese priego-green-olive priego-hojiblanca priego-hornazo priego-lomo priego-membrillo priego-milflores priego-mostachos priego-oil priego-orange priego-orange-oil-cake priego-palillos priego-pestinos priego-picudo priego-pinonate priego-porciones priego-quince-jam priego-romero priego-rosemary priego-rute-sweets priego-sheep priego-sin-azucar priego-torta priego-turrolate priego-vinagre-px priego-vinegar priego-wine-10 priego-wine-11 priego-wine-12 priego-wine-13 priego-wine-14 priego-wine-15 priego-wine-16 priego-wine-9 roman-date-bites saffron'.split(' '));
function labelIllustration(bytes){
 if(bytes.toString('ascii',12,16)!=='VP8 ')return bytes;
 const meta=Buffer.from('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>');
 const extended=Buffer.alloc(18);
 extended.write('VP8X');extended.writeUInt32LE(10,4);extended[8]=4;
 for(const offset of [0,1])extended.writeUIntLE((bytes.readUInt16LE(26+offset*2)&16383)-1,12+offset*3,3);
 const chunk=Buffer.alloc(8);chunk.write('XMP ');chunk.writeUInt32LE(meta.length,4);
 const file=Buffer.concat([bytes.subarray(0,12),extended,bytes.subarray(12),chunk,meta,Buffer.alloc(meta.length%2)]);
 file.writeUInt32LE(file.length-8,4);
 return file;
}
export async function publishSearch(dir){
 const write=(file,data)=>writeFile(join(dir,file),data);
 const bottles='assets/bottles.webp';
 await write(bottles,labelIllustration(await readFile(join(dir,bottles))));
 const seen=new Set();
 for(const p of retailItems){
  if(seen.has(p.id)||!sections[p.section])throw Error('Check section or SKU '+p.id);
  seen.add(p.id);
  const bytes=await readFile(join(dir,image(p)));
  if(illustrated.has(p.id))await write(image(p),labelIllustration(bytes));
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
  const list=structured({'@type':'ItemList',name:title,numberOfItems:products.length,itemListElement:products.map((p,i)=>({'@type':'ListItem',position:i+1,name:name(p),url:base+product(l,p),image:base+image(p)}))});
  const anchor=k=>esc(sections[k][index]);
  for(const p of products){
   const file=product(l,p), titleLine=name(p)+' | Villa Gemina';
   const url=base+file, summary=name(p)+'. '+p.description[l];
   const alt=languages.map(k=>'<link rel="alternate" hreflang="'+k+'" href="'+base+product(k,p)+'">').join('');
   const switcher=languages.map(k=>'<a lang="'+k+'" hreflang="'+k+'" href="'+product(k,p)+'">'+k.toUpperCase()+'</a>').join(' · ');
   const crumbs=structured({'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:title,item:base+path},
    {'@type':'ListItem',position:2,name:name(p),item:url}
   ]});
   // Enquiries have no published offer. Do not invent availability or ratings.
   const page=structured({'@type':'WebPage',url,name:name(p),description:summary,inLanguage:l,
    primaryImageOfPage:{'@type':'ImageObject',contentUrl:base+image(p),caption:label+' · '+name(p)}});
   const related=products.filter(q=>q.section===p.section&&q.id!==p.id).slice(0,4)
    .map(q=>'<a href="'+product(l,q)+'">'+esc(name(q))+'</a>').join('');
   const wine=p.wine?styleNote(p,l):null;
   const bottle=wine?`<div role="img" aria-label="${label} · ${wine.caption}" style="flex:0 0 24%;background:url('assets/bottles.webp') ${[2.5,21.5,40.5,59.5,78.5,97.5][wine.slot]}% center/625% auto no-repeat"></div>`:'';
   const tasting=wine?`<strong>${wine.heading}</strong><p>${wine.taste}</p><strong>${wine.pair}</strong>`:'';
   const reading=wine?`<p><small>${wine.caption} <a style="text-decoration:underline" href="${wine.href}">${wine.more} · ${wine.source}</a></small></p>`:'';
   const terms=p.wine?notice:notice.slice(notice.indexOf('. ')+2);
   await write(file,`<!doctype html><html lang="${l}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titleLine)}</title><meta name="description" content="${esc(summary)}">
<link rel="stylesheet" href="styles.css">${alt}${social(file,titleLine,summary,image(p))}${crumbs}${page}</head>
<body class="guide"><header><a class="brand" href="/">VILLA GEMINA</a><nav>${switcher}</nav></header>
<main><nav><a href="${path}">${title}</a> › <a href="${path}#group-${p.section}">${anchor(p.section)}</a></nav>
<h1>${esc(name(p))}</h1><div class="guide-grid">
<figure class="sku-photo" style="display:flex;align-items:stretch;max-width:${wine?400:303}px;align-self:start">${bottle}<img style="width:${wine?76:100}%;align-self:center" width="303" height="303" src="${image(p)}" alt="${esc(name(p))} · ${label}"><figcaption>${label}</figcaption></figure>
<div>${tasting}<p>${esc(p.description[l])}</p><a class="btn dark" href="shop.html?lang=${l}&amp;product=${p.id}">${more} →</a>
<p><strong>${shipping}</strong></p><p>${terms}</p><small>${illustrations}</small>${reading}</div></div>
<h2><a href="${path}#group-${p.section}">${anchor(p.section)}</a></h2><nav>${related}</nav></main></body></html>`);
   xml.push('<url><loc>'+url+'</loc><image:image><image:loc>'+base+image(p)+'</image:loc></image:image></url>');
  }
  const card=p=>'<article id="'+p.id+'"><a href="'+product(l,p)+'"><figure class="sku-photo"><img loading="lazy" width="303" height="303" src="'+image(p)+'" alt="'+esc(name(p))+' · '+label+'"><figcaption>'+label+'</figcaption></figure></a><h3><a href="'+product(l,p)+'">'+esc(name(p))+'</a></h3><p>'+esc(p.description[l])+'</p><a href="shop.html?lang='+l+'&amp;product='+p.id+'">'+more+' →</a></article>';
  await write(path,'<!doctype html><html lang="'+l+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | '+subtitle+' · Villa Gemina</title><meta name="description" content="'+esc(desc)+'"><link rel="stylesheet" href="styles.css">'+links+social(path,title,desc,'assets/starters.webp')+list+'</head><body class="guide"><header><a class="brand" href="/">VILLA GEMINA</a><nav>'+guides+'</nav></header><main><p class="eyebrow">'+subtitle+' · '+shipping+'</p><h1>'+title+'</h1><a class="btn dark" href="shop.html?lang='+l+'">'+cta+' →</a><p>'+notice+' '+illustrations+'</p><nav>'+groups.map(k=>'<a href="#group-'+k+'">'+anchor(k)+'</a>').join('')+'</nav>'+groups.map(k=>'<section id="group-'+k+'"><h2>'+anchor(k)+'</h2><div class="guide-grid">'+products.filter(p=>p.section===k).map(card).join('\n')+'</div></section>').join('\n')+'</main></body></html>');
  xml.push('<url><loc>'+base+path+'</loc>'+products.map(p=>'<image:image><image:loc>'+base+image(p)+'</image:loc></image:image>').join('')+'</url>');
 }
 await write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+xml.join('\n')+'\n</urlset>');
 await write('robots.txt','User-agent: *\nAllow: /\nAllow: /api/gemina?action=catalog\nDisallow: /api/\nSitemap: '+base+'sitemap.xml\n');
 const summary=['# Villa Gemina','','> Spanish delicatessen with delivery within the EU. Rural stays, camping and motorcycle trips in Spain are planned, with no confirmed opening dates.','','## Shop','','- [Shop]('+base+'shop.html): Current selection and indicative prices in EUR. Customers request a quote. Availability, shipping, allergens and the total must be confirmed before payment. Wine is enquiry only. Product images are AI illustrations, not verified packaging.',...languages.map(l=>'- ['+texts[l][1]+']('+base+guide(l)+'): '+texts[l][0]),'','## Planned destinations','','- [Destinations]('+base+'destinations.html)','- [Priego de Córdoba]('+base+'priego.html)','- [Caravaca de la Cruz]('+base+'caravaca.html)',''].join('\n');
 for(const f of ['llms.txt','llm.txt'])await write(f,summary);
}

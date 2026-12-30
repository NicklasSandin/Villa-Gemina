import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {project} from '../data/model.js';
import {translations,itinerary,rates,gallery,quoteOptions} from '../data/content.js';
import {photos} from '../data/photos.js';
import {routeMaps} from '../data/all-routes.js';
import {rideGuide} from '../data/ride-guide.js';
import {gastronomy} from '../data/gastronomy.js';
import {menus,daytime} from '../data/culinary.js';
import {retailItems,retailFor,productForDestination} from '../data/retail.js';
import {destinations,destinationIds,destinationLink} from '../data/destinations.js';
assert.deepEqual(destinationIds,['priego','caravaca']);
for(const d of Object.values(destinations)){assert.ok(d.places.length>=5);assert.ok(d.rides.length>=2);for(const lang of ['en','es','sv']){assert.ok(d.description[lang]);assert.ok(d.visit[lang]);for(const r of d.rides)assert.ok(r.title[lang]&&r.desc[lang]);}}
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const sum=arr=>arr.reduce((a,b)=>a+b,0);
assert.equal(sum(project.site.map(x=>x[1])),project.area);
assert.equal(sum(project.capital.map(x=>x[1])),project.capex);
assert.equal(project.capex+project.contingency+project.stockDeposit+project.workingCapital,project.totalFunding);
assert.equal(itinerary.length,4);
assert.equal(quoteOptions[0].price*2,950);
assert.equal(project.premiumPrice,quoteOptions[0].price);
for(const s of project.scenarios){assert.ok(Math.abs(sum(s.revenues)-s.receipts)<=2);assert.ok(Math.abs(sum(s.costs)-s.cost)<=3);assert.equal(s.net-s.cost,s.result);assert.equal(s.cash-s.result,900);assert.equal(s.admissions[0]+s.admissions[1]+s.admissions[2]*4+s.admissions[3]+s.admissions[4]+25*s.admissions[5],s.visitors);}
for(const [name] of gallery)assert.ok((await stat(new URL('assets/'+name+'.webp',root))).size>100);
for(const path of ['docs/project-dossier-en-es.pdf','docs/romersk-gastronomi.pdf'])assert.equal((await readFile(new URL(path,root))).subarray(0,4).toString(),'%PDF');
for(const page of ['index.html','destinations.html','priego.html','caravaca.html','project.html','booking.html','shop.html','admin.html']){const html=await read(page);const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){const link=m[1];if(link.startsWith('#'))assert.ok(ids.has(link.slice(1)),page+': '+link);else if(!/^[a-z]+:|^\/$|^\.\/$/.test(link))await stat(new URL(link.split('?')[0],root));}
 if(['priego.html','caravaca.html'].includes(page))for(const m of html.matchAll(/data-t="([^"]+)"/g))for(const lang of ['es','sv'])assert.ok(translations[lang][m[1]],lang+': '+m[1]);}
assert.equal(rates.camp.length,6);assert.equal(rates.bread.length,6);assert.equal(rates.history,undefined);assert.ok(!gallery.some(x=>x[0]==='field-camp'));
console.log('PASS: area, capital, financial scenarios, translations, quote prices, source PDFs, images and internal links.');

assert.ok(Object.keys(photos).length>=85);
for(const p of Object.values(photos)){assert.ok(p.author&&p.license&&p.source.startsWith('https://commons.wikimedia.org/'));assert.ok((await stat(new URL(p.src,root))).size>1000);}
for(const id of destinationIds){assert.equal(destinationLink('index.html',id),id+'.html');assert.equal(routeMaps[id].length,6);assert.equal(rideGuide[id].length,6);assert.equal(rideGuide[id].filter(g=>g.kind==='full').length,2);for(const [i,r] of routeMaps[id].entries()){assert.ok(r.distanceKm>20&&r.minutes>20&&r.geometry.length>50);assert.deepEqual(r.points[0],r.points.at(-1));assert.equal(rideGuide[id][i].notes.length,r.points.length-2);assert.ok(photos[rideGuide[id][i].photo]);for(const note of rideGuide[id][i].notes)for(const lang of ['en','es','sv'])assert.ok(note[lang]);if(i>=2){assert.ok(rideGuide[id][i].title&&rideGuide[id][i].desc);assert.equal(r.legs.length,r.points.length-1);}assert.ok(new Set(r.points.slice(0,-1).map(p=>p.lat+','+p.lon)).size===r.points.length-1);}}
const home=await read('index.html'),chooser=await read('destinations.html');
assert.ok(home.includes('href="destinations.html"')&&home.match(/href="shop.html"/g)?.length>=2);
for(const id of destinationIds){
 assert.ok(chooser.includes('href="'+id+'.html"'));
 assert.ok(!home.includes('href="'+id+'.html"'));
}
assert.ok(!home.includes('id="stay"'));
for(const id of destinationIds){const page=await read(id+'.html');const expected=['id="stay"','id="food"','id="camp"','id="rides"','id="history"'];assert.deepEqual(expected.map(k=>page.indexOf(k)),expected.map(k=>page.indexOf(k)).sort((a,b)=>a-b));assert.ok(page.includes('id="program"')&&page.includes('id="food-experiences"'));}
assert.equal(gastronomy.day.length,4);assert.equal(gastronomy.inclusionItems.length,6);assert.equal(gastronomy.visits.length,3);
for(const x of gastronomy.visits)assert.ok(['dinner','cooking','bread-class'].includes(x.service));
console.log('PASS: separate destination pages, credited photographs, 12 road routes, visible four-day culinary programme, and sales entry points.');

const languages=['en','es','sv'];
assert.equal(retailItems.length,94);
assert.equal(new Set(retailItems.map(p=>p.id)).size,retailItems.length);
for(const dest of destinationIds){
 assert.equal(retailFor(dest).length,56);assert.equal(menus[dest].length,4);
 const page=await read(dest+'.html');for(const id of ['culinary-menus','medieval-heritage','bakery-assortment','market-assortment'])assert.ok(page.includes('id="'+id+'"'));
 for(const m of menus[dest]){assert.equal(m.dishes.length,3);for(const lang of languages)assert.ok(m.title[lang]&&m.description[lang]);for(const d of m.dishes){for(const lang of languages)assert.ok(d.description[lang]&&d.allergens[lang]);if(d.photo)assert.ok(photos[d.photo]||/^(main-dishes|starters|desserts):[0-5]$/.test(d.photo),d.photo);}}
 for(const item of [...daytime.common,...daytime[dest]])for(const lang of languages)assert.ok(item.name[lang]&&item.desc[lang]);
 for(const p of retailFor(dest)){assert.ok(p.price_cents>0&&p.stock===null);assert.ok(p.section&&photos[p.photo],p.id);for(const lang of languages)assert.ok(p['name_'+lang]&&p.description[lang]);}
}
assert.ok(!productForDestination('priego-turrolate','caravaca'));assert.ok(!productForDestination('caravaca-rice','priego'));assert.ok(menus.caravaca.some(m=>m.id==='templar')&&!menus.priego.some(m=>m.id==='templar'));
console.log('PASS: 8 localized three-course menus, daytime meals, 94 retail SKUs with 56 per destination, historical and culinary photo references.');

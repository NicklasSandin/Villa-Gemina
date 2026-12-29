import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {project} from '../data/model.js';
import {translations,itinerary,rates,gallery,quoteOptions} from '../data/content.js';
import {photos} from '../data/photos.js';
import {routeMaps} from '../data/routes.js';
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
for(const page of ['index.html','priego.html','caravaca.html','project.html','booking.html','shop.html','admin.html']){const html=await read(page);const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){const link=m[1];if(link.startsWith('#'))assert.ok(ids.has(link.slice(1)),page+': '+link);else if(!/^[a-z]+:|^\/$|^\.\/$/.test(link))await stat(new URL(link.split('?')[0],root));}
 if(['priego.html','caravaca.html'].includes(page))for(const m of html.matchAll(/data-t="([^"]+)"/g))for(const lang of ['es','sv'])assert.ok(translations[lang][m[1]],lang+': '+m[1]);}
assert.equal(rates.camp.length,6);assert.equal(rates.bread.length,6);assert.equal(rates.history,undefined);assert.ok(!gallery.some(x=>x[0]==='field-camp'));
console.log('PASS: area, capital, financial scenarios, translations, quote prices, source PDFs, images and internal links.');

assert.equal(Object.keys(photos).length,12);
for(const p of Object.values(photos)){assert.ok(p.author&&p.license&&p.source.startsWith('https://commons.wikimedia.org/'));assert.ok((await stat(new URL(p.src,root))).size>1000);}
for(const id of destinationIds){assert.equal(destinationLink('index.html',id),id+'.html');assert.equal(routeMaps[id].length,destinations[id].rides.length);for(const r of routeMaps[id]){assert.ok(r.distanceKm>20&&r.minutes>20&&r.geometry.length>50);assert.deepEqual(r.points[0],r.points.at(-1));assert.ok(new Set(r.points.slice(0,-1).map(p=>p.lat+','+p.lon)).size===r.points.length-1);}}
const home=await read('index.html');assert.ok(home.includes('href="priego.html"')&&home.includes('href="caravaca.html"'));assert.ok(!home.includes('id="stay"'));
console.log('PASS: separate destination pages, 12 credited local photographs, four road routes, and destination link compatibility.');

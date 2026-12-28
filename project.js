import {project} from './data/model.js';
const $=id=>document.getElementById(id);
const format=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const addRows=(id,rows,formatter=format)=>{const el=$(id);el.replaceChildren();for(const [name,value] of rows){const tr=document.createElement('tr');const td1=document.createElement('td');td1.textContent=name;const td2=document.createElement('td');td2.textContent=formatter(value);tr.append(td1,td2);el.append(tr)}};
const colours=['#4c5737','#687553','#7e3d26','#b77545','#d6a969','#a78b61','#9c9673','#696658'];
project.site.forEach(([name,value],i)=>{const span=document.createElement('span');span.style.width=(value/project.area*100)+'%';span.style.background=colours[i];span.title=name; $('land-bar').append(span)});
addRows('land-rows',[...project.site,['Total',project.area]],n=>n.toLocaleString('en-IE'));
addRows('capital-rows',[...project.capital,['Subtotal',project.capex],['Contingency',project.contingency],['Initial stock + lease deposit',project.stockDeposit],['Working capital reserve',project.workingCapital],['Total funding need',project.totalFunding]]);
addRows('seasonal-rows',[['Customer receipts',project.seasonal.receipts],['Net sales (excl. assumed VAT)',project.seasonal.net],['Operating costs',project.seasonal.cost],['Result before income tax & financing',project.seasonal.result],['Operating cash proxy',project.seasonal.cash]]);
function showScenario(i){const s=project.scenarios[i];
 [...$('scenarios').children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 const metrics=[['Customer receipts incl. VAT',s.receipts],['Net sales excl. estimated VAT',s.net],['Result before income tax / financing',s.result],['Operating cash proxy',s.cash]];
 $('metrics').replaceChildren();for(const [name,value] of metrics){const card=document.createElement('article');card.className='metric';const count=document.createElement('strong');count.textContent=format(value);const title=document.createElement('span');title.textContent=name;card.append(count,title);$('metrics').append(card)}
 $('scenario-note').textContent=s.guests+' premium guests · '+s.occupancy+'% camping occupancy · '+s.visitors+' Castrum visitor visits · '+s.loaves+' retail loaves · '+format(s.labour)+' labour reserve. Annual result at same monthly average (source rounded): '+format(s.annual)+'.';
 addRows('revenue-rows',[...project.revenueNames.map((name,n)=>[name,s.revenues[n]]),['Total customer receipts',s.receipts]]);
 addRows('cost-rows',[...project.costNames.map((name,n)=>[name,s.costs[n]]),['Total operating costs',s.cost]]);
}
project.scenarios.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s.name;b.addEventListener('click',()=>showScenario(i));$('scenarios').append(b)});showScenario(1);

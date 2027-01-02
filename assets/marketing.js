export function marketing(root,{el,panel,button,table,csv,note,euro,orders}){
 const key='villa.gemina.marketing.1';
 let entries=[];
 try{entries=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(entries))entries=[]}catch{}
 const box=panel('Kampanjlänkar och resultat'),form=el('form',null,'admin-form'),url=el('textarea'),list=el('div'),status=el('p');
 const field=(title,options)=>{
   const label=el('label',title),x=el(options?'select':'input');
   if(options)for(const [value,name] of options)x.add(new Option(name,value));
   else{x.type='number';x.min='0';x.step='0.01'}
   label.append(x);form.append(label);return x
 };
 const channel=field('Kanal',['instagram','facebook','pinterest','youtube','tiktok','google','newsletter'].map(v=>[v,v]));
 const lang=field('Språk',['sv','en','es','de','nl'].map(v=>[v,v.toUpperCase()]));
 const page=field('Målsida',[['pan','Pan con tomate'],['shop','Webbutik'],['index','Startsida'],['catalog','Produktguide'],['journal','Journal'],['journal-olive-oil','Prova olivolja'],['journal-figs','Ostbricka'],['journal-nora','Ñora'],['priego-oil','Priego'],['priego-picudo','Picudo'],['priego-hojiblanca','Hojiblanca'],['priego-fig-loaf','Fikonbröd'],['caravaca-thyme','Timjanhonung']]);
 const code=field('Kampanjkod');code.type='text';code.required=true;code.pattern='[a-z0-9_]{1,36}';code.value='mesa_01';
 const visits=field('Besök'),sales=field('Betalda order'),cost=field('Annonskostnad EUR'),amount=field('Försäljning EUR exkl. moms');
 visits.step=sales.step='1';url.readOnly=true;url.rows=3;url.style.width='100%';url.setAttribute('aria-label','Kampanjlänk');
 function update(){
  const p=page.value,l=lang.value,c=channel.value;
  const path=['pan','shop','index'].includes(p)?p:p==='catalog'||p==='journal'?p+'-'+l:p.startsWith('journal-')?'journal-'+l+'-'+p.slice(8):'product-'+l+'-'+p;
  const u=new URL('https://www.villagemina.store/'+path+'.html');
  u.searchParams.set('utm_source',c);u.searchParams.set('utm_medium',c==='newsletter'?'email':c==='google'?'cpc':'organic_social');u.searchParams.set('utm_campaign',code.value);
  url.value=u.href;
 }
 const headers=['Kod','Kanal','Språk','Målsida','Besök','Köp','Kostnad €','Försäljning €','Köpandel','ROAS'];
 const rows=()=>entries.map(r=>[...r,r[4]>0&&r[5]!==''?(100*r[5]/r[4]).toFixed(1)+' %':'–',r[6]>0&&r[7]!==''?(r[7]/r[6]).toFixed(2):'–']);
 function render(){list.replaceChildren(table([...headers,''],rows().map(r=>[...r,button('Öppna',()=>{[code,channel,lang,page,visits,sales,cost,amount].forEach((x,i)=>x.value=r[i]);update();code.focus()})])))}
 form.oninput=update;
 const save=el('button','Spara eller uppdatera','small-btn primary');save.type='submit';form.append(save);
 form.onsubmit=e=>{e.preventDefault();const row=[code,channel,lang,page,visits,sales,cost,amount].map(x=>x.value);
 const next=[row,...entries.filter(r=>!r.slice(0,4).every((v,i)=>v===row[i]))];
 try{localStorage.setItem(key,JSON.stringify(next));entries=next;render();status.textContent='Sparat i den här webbläsaren.'}catch{status.textContent='Kunde inte spara lokalt.'}};
 box.append(note('Planera länkar här. Ange totalsiffror från respektive kanal och bekräftade köp manuellt. Tomt betyder okänt. Samma kod, kanal, språk och målsida uppdaterar befintlig rad. Spara bara kampanjdata utan personuppgifter. Lagringen är lokal i den här webbläsaren.'),form,url,button('Kopiera länk',async()=>{try{await navigator.clipboard.writeText(url.value);status.textContent='Länk kopierad.'}catch{url.select();status.textContent='Kopiera markerad länk.'}}),button('Exportera CSV',()=>csv('villa-gemina-kampanjer',headers,rows())),status,list);
 const shop=panel('Butikens order per månad');
 shop.append(note('Alla kanaler tillsammans. Visar hämtade order, högst 500. Expedierat varuvärde exkluderar frakt och är inte en avstämning mot betalningar.'));
 const months={};
 for(const o of orders){const m=String(o.created_at||'').slice(0,7);if(!/^\d{4}-\d{2}$/.test(m))continue;
 const r=months[m]??=[0,0,0];r[0]++;if(o.status==='fulfilled'){r[1]++;r[2]+=Number(o.total_cents)}}
 shop.append(table(['Månad','Alla order','Expedierade','Expedierat varuvärde'],Object.keys(months).sort().reverse().map(m=>[m,months[m][0],months[m][1],euro(months[m][2])])));
 const auto=panel('Automatisk trafik · senaste 30 dagarna (UTC)');
 const results=el('div'),since=el('input'),fromLabel=el('label','Visa från datum (UTC, inom 30 dagar) ');
 since.type='date';fromLabel.append(since);auto.append(fromLabel);
 since.addEventListener('change',refresh);
 async function refresh(){
  results.textContent='Hämtar…';
  try{
   const response=await fetch('/api/gemina?action=traffic&from='+encodeURIComponent(since.value),{cache:'no-store'});
   if(!response.ok)throw Error();
   const data=await response.json(),groups=new Map();
   for(const {channel,campaign,event,hits} of data.rows){
    const key=channel+':'+campaign;
    if(!groups.has(key))groups.set(key,{channel,campaign,total:0});
    const item=groups.get(key);item[event]=hits;
    if(!['cart','request'].includes(event))item.total+=hits;
   }
   for(const order of data.sales||[]){
    const key=order.channel+':'+order.campaign;
    groups.set(key,{total:0,...groups.get(key),...order});
   }
   const headings=['Kanal','Kampanj','Sidvisningar','Start','Butik','Produkter','Varukorg +','Order','Betalda','Betalt inkl. frakt (€)','Återbetalda (antal)'];
   const records=[...groups.values()].sort((a,b)=>b.total-a.total).map(x=>[x.channel,x.campaign,x.total,x.index||0,x.shop||0,x.product||0,x.cart||0,x.submitted||0,x.paid||0,(Number(x.cents||0)/100).toFixed(2),x.refunded||0]);
   results.replaceChildren(table(headings,records),button('Exportera trafik',()=>csv('villa-gemina-trafik',headings,records)));
  }catch{results.textContent='Kunde inte hämta trafik. Kontrollera inloggningen och försök igen.'}
 }
 auto.append(note('Från installationen. Sidvisningar räknar även omladdningar. Varukorg + räknar tillägg. Order räknas på orderdatum med kampanjkod vid beställning. Betalt avser betalningar med status paid, inklusive frakt och utan återbetalda order. Kampanjkoderna vg7_ hör till gudaveckan. Källa från kampanjlänk eller hänvisande webbplats. Begränsad spårning och interna sidbyten kan ge bortfall.'),button('Uppdatera trafik',refresh),results);
 const testLink=el('a','Testa mätningen med kampanjkod qa_pan');testLink.href='/pan?utm_source=facebook&utm_campaign=qa_pan&vgcheck=1';testLink.target='_blank';testLink.rel='noopener';auto.append(testLink);
 root.append(auto,box,shop);refresh();update();render();
}

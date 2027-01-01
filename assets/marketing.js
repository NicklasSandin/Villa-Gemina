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
 const page=field('Målsida',[['catalog','Produktguide'],['journal','Journal'],['journal-olive-oil','Prova olivolja'],['journal-figs','Ostbricka'],['journal-nora','Ñora'],['priego-oil','Priego'],['priego-picudo','Picudo'],['priego-hojiblanca','Hojiblanca'],['priego-fig-loaf','Fikonbröd'],['caravaca-thyme','Timjanhonung']]);
 const code=field('Kampanjkod');code.type='text';code.required=true;code.pattern='[a-z0-9_]{1,36}';code.value='mesa_01';
 const visits=field('Besök'),sales=field('Betalda order'),cost=field('Annonskostnad EUR'),amount=field('Försäljning EUR exkl. moms');
 visits.step=sales.step='1';url.readOnly=true;url.rows=3;url.style.width='100%';url.setAttribute('aria-label','Kampanjlänk');
 function update(){
  const p=page.value,l=lang.value,c=channel.value;
  const path=p==='catalog'||p==='journal'?p+'-'+l:p.startsWith('journal-')?'journal-'+l+'-'+p.slice(8):'product-'+l+'-'+p;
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
 root.append(box,shop);update();render();
}

import {euCountries,retailById} from './data/retail.js';
import {economics} from './data/drop.js';

export async function renderDrop(root,{api,data,el,button,panel,note,euro,metric,table,multiline,externalLink,go,editPurchase,stages,csv}){
 root.append(note('Hämtar leverantörer och fraktkalkyler…'));
 const {originals,extra,samples,checked,saved}=await api('dropshipping');
 if(!root.isConnected)return;
 const expansion=extra.filter(v=>v.region);
 const vendors=[...expansion,...extra.filter(v=>!v.region),...originals];
 const regions=[...new Set(expansion.map(v=>v.region))].sort((a,b)=>a.localeCompare(b,'sv'));
 const byId=new Map(originals.flatMap(v=>v.items.map(i=>[i.id,v])));
 const deals=new Map(data.purchases.map(p=>[p.product_id,p]));
 const pilot=['oil','caravaca-artichokes','priego-orange','caravaca-rice','caravaca-bomba','caravaca-paprika','caravaca-thyme','almonds','caravaca-capers','priego-vinegar','priego-picudo','priego-chickpeas','caravaca-nora'];
 const rows=data.products.map(p=>{
  const e=data.sourcing.entries[p.id]?.estimate,d=deals.get(p.id),v=byId.get(p.id);
  const cost=d?.cost_cents??e?.cents,vat=d?.vat_bp??(e?e.vat*100:null),extra=d?.extra_cents??e?.extra;
  const net=vat==null?null:p.price_cents*10000/(10000+vat);
  const cap=net==null||extra==null?null:Math.floor(p.price_cents*6500/(10000+vat))-extra;
  const margin=cost==null||!net||extra==null?null:100*(1-(cost+extra)/net);
  const group=!p.active?'Inaktiv':retailById[p.id]?.wine?'Vin':pilot.includes(p.id)?'Pilotförslag':v?.items.find(i=>i.id===p.id)?.ingredient?'Råvara / recept':v?.group==='Kyla'?'Kyla':'Övrigt';
  return {p,d,e,v,group,cost,vat,extra,margin,cap,supplier:d?.supplier||v?.name||''};
 }).sort((a,b)=>Number(b.group==='Pilotförslag')-Number(a.group==='Pilotförslag')||(b.margin??-999)-(a.margin??-999));
 const pct=n=>n==null?'—':n.toFixed(2).replace('.',',')+' %';
 const money=n=>n==null?'—':euro(n);
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const matches=(q,...parts)=>clean(parts.join(' ')).includes(clean(q.trim()));
 const stats=el('div',null,'metrics'),nav=el('div',null,'toolbar'),body=el('div');
 stats.append(metric('Leverantörer inkl. Offertcenter',vendors.length),metric('Med eget program',extra.filter(v=>v.group==='Eget program').length),metric('Varor i butiksregistret',rows.length),metric('Sparade kalkyler · senaste 300',saved.length));
 root.replaceChildren(stats,note('Källkontroll '+checked+'. Inget direktleveransprogram hittades i de 39 befintliga leverantörernas granskade källor. Det utesluter inte privata avtal. Inget program garanterar ett visst land eller en marginal.'),nav,body);
 const controls=new Map();
 function view(title,fn){
  const b=button(title,()=>{for(const x of controls.values())x.setAttribute('aria-pressed',String(x===b));body.replaceChildren();fn()});
  controls.set(title,b);nav.append(b);
 }
 function filters(box,groups,run,regional=false){
  const bar=el('div',null,'toolbar'),q=el('input'),sel=el('select'),out=el('div');
  q.type='search';q.placeholder='Sök vara eller leverantör';q.setAttribute('aria-label',q.placeholder);sel.setAttribute('aria-label','Urval');
  for(const g of ['Alla',...new Set(groups)])sel.add(new Option(g,g));
  const region=el('select');
  const draw=()=>out.replaceChildren(...run(q.value,sel.value,region.value));
  bar.append(q,sel);
  if(regional){
   region.setAttribute('aria-label','Region i den utökade sökningen');
   region.add(new Option('Alla regioner',''));
   for(const name of regions)region.add(new Option(name,name));
   region.onchange=draw;bar.append(region);
  }
  box.append(bar,out);q.oninput=sel.onchange=draw;draw();
 }
 function letter(v){
  const box=el('details'),draft=el('textarea');
  box.append(el('summary','Spanskt offertutkast'));draft.readOnly=true;draft.rows=9;draft.lang='es';draft.setAttribute('aria-label','Offerttext');
  draft.value=['Buenos días, equipo de '+v.name+',','En Villa Gemina estamos preparando una tienda de especialidades españolas. Nos interesa vender sin stock propio: '+(v.ask||v.items.map(i=>i.label).join(', '))+'.',
   '¿Pueden enviar al consumidor con embalaje neutro, sin factura de proveedor y con seguimiento? Necesitamos tarifas netas por país y paquete de 1, 2 y 5 kg para España peninsular, Portugal, Francia, Alemania, Suecia y Finlandia. Indiquen exclusiones por código postal, mínimos, plazos, preparación, embalaje, recargos, roturas y devoluciones.',
   'Solicitamos precio neto por unidad terminada, EAN, origen, peso embalado, ficha de ingredientes y alérgenos, conservación, caducidad mínima, fotos autorizadas, disponibilidad en CSV o API y vigencia de la oferta. ¿Podemos combinar referencias y hacer un pedido de prueba?',
   'Gracias y un saludo,','Villa Gemina'].join('\n\n');
  const copy=button('Kopiera text',async()=>{try{await navigator.clipboard.writeText(draft.value);copy.textContent='Kopierad'}catch{draft.select();copy.textContent='Kopiera markeringen manuellt'}});
  box.append(draft,copy);return box;
 }
 view('Startsortiment',()=>{
  const box=panel('Första testet · en leverantör per paket');
  body.append(box);
  box.append(note('Börja med en offert för tre varor hos Dietisur. Testa spanska fastlandet först, därefter Portugal om leverantören bekräftar rutten. Begär särskilda priser för Sverige och övriga länder. Flamenco Gourmet är ett alternativ för oljan.'),
   note('Nya artiklar för offert, inte publicerade varor. Priserna är testpriser, utom El Torito Bravo som har ett offentligt kundpris. Momsen är en kalkylförutsättning. Inköpstaket nedan lämnar 0,40 € per vara till omkostnader, före frakt och betalning.'));
  box.append(table(['Provartikel','Leverantör','Testpris inkl. moms','Max inköp exkl. moms','Order'],samples.map(s=>[externalLink(s.link,s.title),s.supplier,multiline(euro(s.price),s.vat+' %'),euro(Math.floor(s.price*65/(100+s.vat))-40),button('Räkna',()=>calc({supplier:s.supplier,product:s.title,price:s.price,vat:s.vat*100,extra:40}))])));
  const demo=el('section',null,'drop-card'),field=el('div',null,'drop-grid'),out=el('div');
  demo.append(el('h3','Testlåda · de tre Dietisur-varorna'),note('Räkneexempel, inte fraktoffert. Pröva olika fraktpriser och betalavgifter. Beloppen gäller ett paket. Fördela kundfrakten med rätt moms för landet och ändra schablonen vid behov.'),field,out);
  const inputs=['Frakt + plock netto (€)','Kundfrakt inkl. moms (€)','Fraktmoms (%)','Betalavgift (%)','Fast avgift (€)'].map((title,i)=>{
   const label=el('label',title),input=el('input');input.type='number';input.min=0;input.max=[2,3].includes(i)?100:10000;input.required=true;input.step='0.01';input.value=[6,6.60,10,1.5,0.25][i];
   label.append(input);field.append(label);return input;
  });
  function stress(){
   if(inputs.some(f=>!f.validity.valid)){out.replaceChildren(note('Kontrollera beloppen.'));return}
   const [ship,billed,shipVat,fee,fixed]=inputs.map(f=>Math.round(f.valueAsNumber*100));
   const trio=samples.slice(0,3),price=trio.reduce((a,s)=>a+s.price,0),net=trio.reduce((a,s)=>a+Math.floor(s.price*100/(100+s.vat)),0);
   const base=Math.floor(net*65/100)-120,charges=Math.ceil((price+billed)*fee/10000)+fixed;
   const cap=Math.floor((net+Math.floor(billed*10000/(10000+shipVat)))*65/100)-120-ship-charges;
   out.replaceChildren(note('Varor '+euro(price)+' inkl. moms. Betalavgift '+euro(charges)+'. Omkostnader för tre varor 1,20 €.'),
    el('strong',cap<0?'Inte möjligt med de angivna villkoren.':'Högsta sammanlagda nettoinköp för 35 % på ordern blir '+euro(cap)+'.'),
    note('Taket för varorna tillsammans före frakt är '+euro(base)+'. Kontrollera även varje varas eget tak ovan. Begär offert på alla tre i samma försändelse.'));
  }
  field.oninput=stress;stress();box.append(demo);
  box.append(note('La Vera och Murcia är olika ursprung. Timjanhonungen här är 500 g. Ersätt aldrig en befintlig vara utan att kontrollera ursprung, vikt, etikett och pris.'),
   el('h3','Villkor för säljstart'),note('1. Få skriftligt besked om exakt artikel, lager, land, neutral försändelse, frakt, returer och skador. 2. Kontrollera livsmedelsinformation, moms och betalning. 3. Testbeställ till varje marknad. 4. Godkänn först när både vara och order når 35 %. Vänta med vin, kylda varor och färska bakverk.'),
   button('Öppna Offertcenter',()=>go('offers')));
 });
 view('Nya varor & EU-frakt',()=>{
  const box=panel('Spanien · '+regions.length+' regioner · '+expansion.length+' nya kontakter');
  body.append(box);
  box.append(note('Börja med Ecoplazas blandlåda och turrón från Jijona i separata paket. Artiklarna är offertförslag. Kontrollera ursprung, etikett, lager, land och frakt. Kalkylen använder justerbar schablonmoms och 0,40 € i omkostnad per vara.'),
   table(['Artikel / källa','Leverantör','Kundpris hos leverantören','Kalkyl'],expansion.flatMap(v=>(v.articles||[]).map(a=>[
    externalLink(a.link,a.title),multiline(v.name,v.region),a.price?euro(a.price):'Kontrollera pris',
    button('Räkna på 35 %',()=>calc({supplier:v.name,product:a.title,price:a.price,vat:a.vat*100,extra:40,source:'Scenario · '+a.link}))
   ]))));
  box.append(note('Se Leverantörer & frakt för kontakt, spanska utkast och källor. Regionfiltret gäller den utökade sökningen.'),
   button('Öppna leverantörerna',()=>controls.get('Leverantörer & frakt').click()));
  for(const v of expansion.filter(v=>v.zones)){
   const charge=x=>x==null?'Offert':euro(x);
   box.append(el('h3',v.name+' · enbart för deras egna varor'),
    note('Publicerade priser i euro efter paketvikt. Kontrollera skatt, exakt viktgräns, postnummer och eventuella tillägg i kassan. Transporttid i arbetsdagar efter expediering. Lägg till normalt 1–2 arbetsdagar för packning, upp till 3 under oktober–december.'),
    table(['Destination','0–1 kg','1–2 kg','2–5 kg','Över 5 kg','Dagar'],v.zones.map(([countries,a,b,c,d,days])=>[countries,...[a,b,c,d].map(charge),days])),
    note(v.note),externalLink(v.links[0],'Frakttabell hos '+v.name+' ↗'));
  }
 });
 view('Leverantörer & frakt',()=>{
  const box=panel('Program, fraktvillkor och kontakter');body.append(box);
  box.append(note('Eget program = leverantörens egen beskrivning. Kataloguppgift = extern uppgift som behöver bekräftas. EU-frakt = dokumenterad leverans utanför ursprungslandet. Export kan gälla pall. Alla fraktexempel är butikens eller grossistens villkor, inte Villa Geminas avtal. Saknad taxa kräver offert. Inget skickas från denna vy.'));
  box.append(note('Regionerna avser de '+expansion.length+' senaste kandidaterna. Grossistkontakt innebär att direktleverans är okänd. Kataloguppgifter, även telefonnummer, kan vara inaktuella.'));
  filters(box,['Offertcenter','Alla tillägg','Utökad sökning',...vendors.map(v=>v.group)],(q,g,region)=>{
   const list=vendors.filter(v=>(!region||region===v.region)&&(g==='Alla'||g===v.group||g==='Utökad sökning'&&v.region||g===(v.items?'Offertcenter':'Alla tillägg'))&&matches(q,v.name,v.region,v.town,v.note,v.contact,v.ask,...(v.articles||[]).map(a=>a.title),...(v.items||[]).map(i=>i.label+' '+data.products.find(p=>p.id===i.id)?.name_sv)));
   return [note(list.length+' träffar'),button('Exportera urval',()=>csv('villa-gemina-frakt',['Namn','Region','Ort','Kontakt','Typ','Sortiment','Villkor','Källor'],list.map(v=>[v.name,v.region,v.town,v.contact,v.group,v.ask||v.items.map(i=>i.label).join(' / '),v.note,v.links.join(' ')]))),
    ...list.map(v=>{
     const card=el('section',null,'drop-card');
     card.append(el('strong',v.name),el('span',v.group,'pill-status'),note([v.town,v.region,v.contact].filter(Boolean).join(' · ')),el('p',v.note),note(v.ask||v.items.map(i=>i.label).join(' · ')));
     v.links.forEach((url,i)=>card.append(externalLink(url,'Källa '+(i+1)+' · '+new URL(url).hostname+' ↗')));
     card.append(letter(v),button('Räkna på leverans',()=>calc({supplier:v.name})));
     return card;
    })];
  },true);
 });
 view('Produkter & inköpstak',()=>{
  const box=panel('Varumarginal före kundfrakt och betalning');body.append(box);
  box.append(note('Priser från butiken. Kostnad och moms från inköp om registrerade, annars från tidigare kalkyl. Kopplingen till Offertcenter avser en möjlig leverantör, ibland en råvara. Rader utan sådan koppling behöver en egen leverantörskontroll. En uppskattning bevisar inte lönsamhet.'));
  filters(box,['Når 35 %','Under 35 %','Avtalade priser','Utan direktkontakt',...rows.map(r=>r.group)],(q,g)=>{
   const list=rows.filter(r=>matches(q,r.p.name_sv,r.p.id,r.supplier,r.v?.name)&&
    (g==='Alla'||g===r.group||g==='Når 35 %'&&r.cap!=null&&r.cost!=null&&r.cost<=r.cap||g==='Under 35 %'&&r.cap!=null&&r.cost>r.cap||g==='Avtalade priser'&&r.d?.stage==='agreed'||g==='Utan direktkontakt'&&!r.v));
   return [note(list.length+' varor'),table(['Vara / status','Underlag','Pris / marginal','Inköp / tak','Åtgärd'],list.map(({p,d,e,v,group,cost,vat,extra,margin,cap,supplier})=>{
    const basis=multiline(supplier||'Ingen direktkontakt',d?.cost_cents!=null?stages[d.stage]:'Uppskattat',d?.vat_bp==null?'Schablonmoms':'Registrerad moms');
    if(e&&d?.cost_cents==null){const det=el('details');det.append(el('summary','Prisgrund'),note(e.basis));if(e.url)det.append(externalLink(e.url,'Källa'));basis.append(det)}
    const a=el('div');a.append(button('Räkna',()=>calc({supplier,product:p.name_sv,price:p.price_cents,cost,vat,extra,source:d?.cost_cents==null?'Uppskattning · '+p.id:stages[d.stage]+' · '+p.id})),
     button('Inköp',()=>editPurchase(p,d||{supplier,contact:v?.contact||'',stage:'lead',extra_cents:extra??0})));
    return [multiline(p.name_sv,group),basis,multiline(euro(p.price_cents),pct(margin)),multiline(money(cost),'Tak '+money(cap),'Övrigt '+money(extra)),a];
   }))];
  });
 });
 let seed={};
 function calc(s){seed=s;controls.get('Orderkalkyl').click()}
 view('Orderkalkyl',()=>{
  const box=panel('Räkna på ett paket'),form=el('form'),grid=el('div',null,'drop-grid'),result=el('div'),msg=note(''),fields={};
  body.append(box);box.append(note('Ett paket med lika enheter eller ett enhetligt paketpris. Fyll i nettokostnader utan dubbelräkning. För flera försändelser, summera alla avgifter. Ange 0 bara om kostnaden verkligen är noll. Sparade scenarier ändrar inga priser eller avtal.'),form);
  const start=seed;seed={};
  function field(key,title,type='number',initial){
   const label=el('label',title),f=el(type==='select'?'select':'input');fields[key]=f;
   if(type==='select'){
    const region=new Intl.DisplayNames('sv',{type:'region'});
    for(const c of euCountries)f.add(new Option(region.of(c),c));
   }else f.type=type;
   f.required=true;
   if(type==='number'){
    f.min=['qty','price','cost'].includes(key)?key==='qty'?1:0.01:0;
    f.max=key==='qty'?20:['vat','shipVat','fee'].includes(key)?100:100000;
    f.step=key==='qty'?1:0.01;
   }
   const val=start[key]??initial;
   if(val!=null)f.value=type==='number'&&key!=='qty'?val/100:val;
   label.append(f);grid.append(label);
  }
  field('supplier','Leverantör','text');field('product','Produkt / storlek','text');field('country','Mottagarland','select','ES');
  field('qty','Antal','number',1);field('price','Kundpris/st inkl. moms (€)');field('vat','Varumoms (%)');
  field('cost','Inköp/st exkl. moms (€)');field('extra','Övrigt/st netto (€)');field('ship','Frakt + plock netto (€)');
  field('billed','Kundfrakt inkl. moms (€)');field('shipVat','Fraktmoms (%)');field('fee','Betalavgift (%)');
  field('fixed','Fasta avgifter + reserv/order (€)');field('source','Källa / antaganden','text');field('valid','Granska senast','date');
  function read(){
   const q={};
   for(const [k,f] of Object.entries(fields))q[k]=f.type==='number'?f.value===''?null:Math.round(f.valueAsNumber*(k==='qty'?1:100)):f.value;
   return q;
  }
  function draw(){
   const q=read();
   if(Object.entries(fields).some(([k,f])=>f.type==='number'&&!(k==='cost'&&f.value==='')&&!f.validity.valid)){
    result.replaceChildren(note('Ange alla belopp, momssatser och avgifter för att se inköpstaket. Inköpspriset får lämnas tomt vid förhandling.'));return;
   }
   const r=economics(q),m=el('div',null,'metrics');
   m.append(metric('Max inköp/st för 35 % på order',r.cap<0?'Ej möjligt':money(r.cap)),metric('Nettointäkt',money(r.net)),metric('Kvar efter angivna kostnader',money(r.profit)),metric('Ordermarginal',pct(r.margin)));
   const unitCap=Math.floor(q.price*6500/(10000+q.vat))-q.extra;
   result.replaceChildren(m,note('Högsta inköp för båda målen '+(Math.min(r.cap,unitCap)<0?'är inte möjligt med dessa villkor':money(Math.min(r.cap,unitCap)))+'. '+(q.cost==null?'Inköpspris saknas.':r.passes&&q.cost<=unitCap?'Båda målen nås i scenariot.':'Minst ett mål missas.')+' Kalkylen är inte ett försäljningsgodkännande.'));
  }
  const save=button('Spara privat kalkyl',()=>{});save.type='submit';
  form.append(grid,result,save,msg);form.oninput=()=>{msg.textContent='';draw()};draw();
  form.onsubmit=async ev=>{
   ev.preventDefault();if(save.disabled)return;
   const q=read();save.disabled=true;
   try{await api('dropshipping',q);saved.unshift({payload:q,created_at:new Date().toISOString()});saved.splice(300);stats.lastChild.replaceWith(metric('Sparade kalkyler · senaste 300',saved.length));msg.textContent='Sparad i kalkylhistoriken.'}
   catch(e){msg.textContent=e.message}finally{save.disabled=false}
  };
 });
 view('Historik',()=>{
  const box=panel('Senaste 300 kalkylerna');body.append(box);
  box.append(note('Ögonblicksbilder med angivna kostnader, inte aktuella leverantörsavtal. Öppna för att ändra och spara en ny version.'));
  filters(box,saved.map(r=>r.payload.country),(q,g)=>[table(['Leverantör','Order','Källa','Ordermarginal','Granska senast'],saved.filter(({payload:p})=>(g==='Alla'||p.country===g)&&matches(q,p.supplier,p.product,p.source)).map(({payload:p,created_at})=>[
   multiline(p.supplier,p.country),multiline(p.qty+' × '+p.product,'Frakt + plock '+money(p.ship)),multiline(p.source,String(created_at).slice(0,10)),pct(economics(p).margin),button(p.valid+' · Öppna',()=>calc(p))
  ]))]);
 });
 view('Gmail · uppföljning',()=>{
  const box=panel('Skickade offertförfrågningar'),list=el('div'),msg=note(''),imp=el('details'),file=el('input'),area=el('textarea');
  body.append(box);
  box.append(note('Öppna en tråd i Gmail och uppdatera svaret manuellt här. Skickat betyder inte levererat. Första uppföljningen föreslås efter sju dagar. Inga mejl skickas automatiskt.'),imp,msg,list);
  file.type='file';file.accept='.json';file.setAttribute('aria-label','Välj utskicksfil');
  area.rows=4;area.setAttribute('aria-label','Utskickslogg i JSON');
  file.onchange=async()=>{if(file.files[0])area.value=await file.files[0].text()};
  const submit=button('Registrera skickade mejl',async()=>{
   submit.disabled=true;
   try{
    let batch;try{batch=JSON.parse(area.value)}catch{throw Error('Kontrollera JSON-formatet.')}
    if(!Array.isArray(batch?.messages))throw Error('Välj en utskickslogg.');
    const {added}=await api('supplier-mail',batch);
    area.value='';file.value='';imp.open=false;
    msg.textContent=added+' nya utskick registrerade. Befintliga poster behålls.';
    await refreshMail();
   }catch(e){msg.textContent=e.message}finally{submit.disabled=false}
  });
  imp.append(el('summary','Importera utskickslogg'),note('Välj JSON-filen eller klistra in loggen. Samma meddelande-ID registreras bara en gång.'),file,area,submit);
  const labels={waiting:'Väntar på svar',answered:'Svar mottaget',quoted:'Offert mottagen',bounced:'Leveransfel',closed:'Avslutad'};
  async function refreshMail(){
   const {rows}=await api('supplier-mail');
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
   const due=r=>!['closed','quoted'].includes(r.state)&&r.due<=today;
   list.replaceChildren(note(rows.length+' skickade · '+rows.filter(due).length+' att följa upp · '+rows.filter(r=>r.state==='bounced').length+' leveransfel'));
   filters(list,['Följ upp',...Object.values(labels)],(q,g)=>rows.filter(r=>matches(q,r.vendor,r.recipient,r.notes,r.subject)&&(g==='Alla'||g===labels[r.state]||g==='Följ upp'&&due(r))).map(r=>{
    const card=el('section',null,'drop-card'),state=el('select'),date=el('input'),notes=el('textarea'),bar=el('div',null,'toolbar'),notice=note('');
    const status=el('span',due(r)?'Följ upp':labels[r.state],'pill-status');
    for(const [k,l] of Object.entries(labels))state.add(new Option(l,k));
    state.value=r.state;date.type='date';date.value=r.due;notes.value=r.notes;notes.rows=2;notes.maxLength=4000;notes.placeholder='Svar, villkor och nästa steg';
    for(const [f,title] of [[state,'Status'],[date,'Uppföljningsdatum'],[notes,'Anteckningar']])f.setAttribute('aria-label',title+' · '+r.vendor);
    const save=button('Spara uppföljning',async()=>{
     save.disabled=true;
     const update={id:r.id,state:state.value,notes:notes.value,due:date.value,version:r.version};
     try{await api('supplier-mail',update);Object.assign(r,update);r.version++;
      status.textContent=due(r)?'Följ upp':labels[r.state];notice.textContent='Sparat.';
      list.firstChild.textContent=rows.length+' skickade · '+rows.filter(due).length+' att följa upp · '+rows.filter(x=>x.state==='bounced').length+' leveransfel';
     }catch(e){notice.textContent=e.message}finally{save.disabled=false}
    });
    bar.append(state,el('span','Följ upp'),date,save);
    card.append(el('strong',r.vendor),status,note(new Date(r.sent).toLocaleString('sv-SE',{timeZone:'Europe/Madrid'})+' · Madrid · '+r.sender+' → '+r.recipient),note(r.subject),
     externalLink('https://mail.google.com/mail/u/?authuser='+encodeURIComponent(r.sender)+'#all/'+encodeURIComponent(r.thread),'Öppna Gmail-tråd ↗'),
     button('Räkna på offert',()=>calc({supplier:r.vendor})),bar,notes,notice);return card;
   }));
  }
  refreshMail().catch(e=>msg.textContent=e.message);
 });
 controls.get(globalThis.location?.hash==='#supplier-mail'?'Gmail · uppföljning':'Startsortiment').click();
}

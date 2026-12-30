const stateNames={open:'Inväntar betalning',paid:'Betald',refunded:'Återbetald',void:'Makulerad'};
const cents=x=>Math.round(Number(x)*100);
const amount=(key,label,value='')=>({key,label,type:'number',min:0,step:0.01,value});
const check=label=>({key:'checked',label,type:'checkbox',full:true});
const password={key:'password',label:'Bekräfta med ditt lösenord till Villa Gemina Admin',type:'password',full:true};
const date=v=>v?new Date(v).toLocaleString('sv-SE',{dateStyle:'short',timeStyle:'short'}):'';
export async function renderPayments(root,{api,mutate,data,el,button,panel,note,euro,metric,table,multiline,go,edit,csv,statuses,retailById}){
 root.append(note('Hämtar betalningar…'));
 const {bank,paypal,sandbox:pp,list,automation:a,events}=await api('payments');
 root.replaceChildren();
 const setup=panel('Betalsätt'),buttons=el('div',null,'toolbar');
 setup.append(multiline('Wise Business · SEPA',bank?bank.holder+' · IBAN •••• '+bank.suffix:'Ej aktiverat'),
 note('Ange företagets EUR-uppgifter från Wise. Endast mottagarens namn, IBAN och eventuell BIC visas via en giltig betalningslänk. Lämna aldrig ut Wise-lösenord eller API-nycklar.'));
 const change=()=>edit('Wise Business · EUR',[
  {key:'holder',label:'Exakt kontohavarnamn enligt Wise',value:bank?.holder,full:true},
  {key:'iban',label:'IBAN för mottagning av EUR via SEPA',value:bank?.iban,full:true},
  {key:'bic',label:'BIC / SWIFT (valfritt)',value:bank?.bic,required:false},
  check('Jag har jämfört namn och IBAN med företagets EUR-konto i Wise.'),password
 ],'payments',v=>({...v,op:'bank'}));
 buttons.append(button(bank?'Granska eller ändra konto':'Aktivera Wise',change,'small-btn primary'));
 if(bank)buttons.append(button('Pausa Wise',()=>edit('Pausa nya Wise-betalningar',[password],'payments',v=>({...v,op:'disable'}))));
 setup.append(buttons,multiline('PayPal-fakturor · '+(paypal?'Manuell fakturering':'Förberett, avstängt')),
 note('Efter godkännande av verksamheten kan PAYPAL_INVOICING_ENABLED=true aktiveras i Vercel. Skapa då fakturan i PayPal, registrera fakturanumret här och skicka den från PayPal. Ingen automatisk debitering eller synkronisering.'));
 const live=panel('PayPal Checkout · Live');
 live.append(multiline(a.live?'Aktivt för riktiga betalningar':'Ej anslutet'),
 note('Endast för bekräftade order. Kontrollera företag och mottagare. Vid anslutning registreras en webhook för godkända order och slutförda betalningar. PayPals beräknade avgift på 4,4 % + 0,35 € räknas automatiskt in i marginalen. Ange eventuella extra kostnader separat.'));
 if(a.live)live.append(button('Pausa PayPal Live',()=>edit('Koppla från Live',[password],'paypal-live',v=>({...v,disable:true}))));
 else live.append(button('Anslut PayPal Live',()=>edit('PayPal Live · riktiga betalningar',[
 {key:'merchant',label:'PayPal Merchant ID',full:true},
 {key:'client',type:'password',label:'Live Client ID',full:true},
 {key:'key',type:'password',label:'Live Secret',full:true},
 check('Jag har verifierat företagets PayPal-konto och godkänner anslutningen för riktiga betalningar.'),password
 ],'paypal-live',v=>({...v,merchant:v.merchant.trim().toUpperCase()}))));
 const test=panel('PayPal Checkout · Testmiljö');
 const labels={off:'Ej ansluten',locked:'Kontrollera servernyckeln',ready:'Ansluten',waiting:'Inväntar testbetalning',completed:'Testbetalning verifierad'};
 test.append(multiline(labels[pp.state],pp.order&&'Testorder '+pp.order,pp.receipt&&'Testkvitto '+pp.receipt),
 note('Endast Sandbox. Inga riktiga pengar, kunduppgifter eller beställningar används. Testbeloppet är 10,00 EUR.'));
 if(!pp.connected){
  const dev=el('a','Hämta testuppgifter hos PayPal','small-btn');
  dev.href='https://developer.paypal.com/dashboard/applications/sandbox';dev.target='_blank';dev.rel='noopener noreferrer';
  test.append(dev,button('Anslut testapp',()=>edit('Villa Gemina Checkout · endast Sandbox',[
   {key:'client',label:'Sandbox Client ID',type:'password',full:true},
   {key:'key',label:'Sandbox Secret',type:'password',full:true},password
  ],'paypal-test',v=>({...v,op:'connect'}))));
 }else{
  if(pp.approval){
   const link=el('a','Öppna testkassan','small-btn primary');
   link.href=pp.approval;link.target='_blank';link.rel='noopener noreferrer';
   test.append(note('Godkänn i PayPal med ett separat köparkonto i Sandbox. Gå sedan tillbaka hit och slutför. En ny testorder kan skapas efter tre timmar.'),link,
    button('Slutför och verifiera testbetalning',()=>mutate('paypal-test',{op:'check',order:pp.order})));
  }
  test.append(button('Skapa testorder · 10,00 EUR',()=>mutate('paypal-test',{op:'create'})),
   button('Koppla från testappen',()=>edit('Radera sparade testnycklar och teststatus',[password],'paypal-test',v=>({...v,op:'disconnect'}))));
 }
 const auto=panel('Automatisering');
 auto.append(multiline('Betalningsmejl · Resend',a.from?'Avsändare konfigurerad · '+a.from:'Avstängt · dela länkar manuellt'),
 note('Verifiera villagemina.store i Resend. Använd en nyckel med enbart sändningsrätt och stäng av klickspårning för privata länkar. När avsändaren är ansluten skapas och skickas länken vid orderbekräftelse efter marginalkontrollen.'),
 button(a.from?'Ändra avsändare':'Anslut Resend',()=>edit('Betalningsmejl',[
 {key:'from',type:'email',label:'Verifierad adress på villagemina.store',value:a.from||'order@villagemina.store',full:true},
 {key:'key',label:'Resend API-nyckel · endast sändning',type:'password',full:true},password
 ],'automation',v=>({...v,kind:'mail'}))));
 const disable=(kind,label)=>button(label,()=>edit(label,[password],'automation',v=>({...v,kind,disable:true})));
 if(a.from)auto.append(disable('mail','Pausa mejl'));
 auto.append(multiline('Wise · insättningar',a.automatic?'Automatisk matchning konfigurerad':a.watch?'Notiser konfigurerade · manuell avstämning':'Ingen notis ansluten'),
 note('Om Wise ger tillgång, skapa en prenumeration på balances#update för EUR-notiser. Endast med särskild åtkomst till Incoming Transfers och WISE_INCOMING_TOKEN på servern kan du i stället använda incoming-transfer#credited för automatisk matchning.'),
 note('https://www.villagemina.store/api/gemina?action=wise-notify'),
 button('Konfigurera Wise-notiser',()=>edit('Wise · anslut prenumeration',[
 {key:'subscription',label:'Prenumerations-ID från Wise (UUID)',full:true},{key:'profile',label:'Företagets profil-ID'},{key:'balance',label:'Saldo-ID för EUR'},
 {key:'details',label:'Account details ID för automatisk matchning (valfritt)',required:false,full:true},password
 ],'automation',v=>({...v,kind:'wise'}))));
 if(a.watch)auto.append(disable('wise','Pausa notiser'));
 if(events.length)auto.append(note('Kontrollera insättningar hos Wise. Att dölja en notis ändrar inte betalstatus.'),
 table(['Tid','Insättning','Referens','Resultat',''],events.map(e=>[date(e.occurred),euro(e.amount),multiline(e.ref||'Referens saknas',e.movement),e.matched?'Matchad':'Kontrollera i Wise',button('Dölj',()=>mutate('automation',{kind:'review',movement:e.movement}))])));
 const totals=el('div',null,'metrics');
 for(const state of ['open','paid','refunded']){
  const rows=list.filter(p=>p.state===state);
  totals.append(metric(stateNames[state]+' ('+rows.length+')',euro(rows.reduce((s,p)=>s+p.amount,0))));
 }
 const queue=panel('Skapa betalningsunderlag');
 queue.append(note('Ange frakt och bekräfta ordern under Beställningar. Verifiera kostnader och moms före betalning. Marginalen på nettointäkten inklusive frakt måste vara minst 35 % efter samtliga angivna kostnader. Vin är spärrat.'),button('Beställningar',()=>go('orders')));
 function issue(o,provider){
  const total=o.total_cents+o.shipping_cents,wise=provider==='wise',checkout=provider==='live';
  edit((wise?'Wise · •••• '+bank.suffix:'PayPal')+' · '+o.ref+' · '+euro(total),[
   amount('cost','Faktisk fraktkostnad exkl. moms (€)'),
   {...amount('vat','Moms på kundens frakt (%)'),max:100},
   amount('fee',checkout?'Övriga kostnader (€) utöver beräknad PayPal-avgift på '+euro(Math.ceil(total*44/1000)+35):'Betalavgift och övriga ej medräknade kostnader (€)',wise||checkout?0:''),
   ...wise||checkout?[]:[{key:'invoice',label:'Fakturanummer i PayPal'}],
   check('Jag har kontrollerat leveransvillkor, moms, kostnader och kundens godkända totalbelopp '+euro(total)+'.')
  ],'payments',v=>({op:'issue',checkout,provider:checkout?'paypal':provider,id:o.id,amount:total,checked:v.checked,shipping_cost:cents(v.cost),shipping_vat:cents(v.vat),fee:cents(v.fee),suffix:bank?.suffix,bank_id:bank?.id,invoice:v.invoice}));
 }
 const current=new Map(list.map(p=>[p.order_id,p]));
 const candidates=data.orders.filter(o=>o.delivery&&o.status==='confirmed'&&(!current.has(o.id)||current.get(o.id).state==='void'));
 queue.append(table(['Order','Varor','Frakt','Totalt','Betalsätt'],candidates.map(o=>{
  const opts=el('div',null,'table-actions');
  if(o.items.some(i=>!retailById[i.id]||retailById[i.id].wine))opts.append(note('Spärrad produkt'));
  else{
   if(bank&&!bank.locked&&o.delivery.payment!=='paypal')opts.append(button('Wise SEPA',()=>issue(o,'wise')));
   if(a.live&&o.delivery.payment!=='wise')opts.append(button('PayPal Checkout',()=>issue(o,'live')));
   if(paypal&&o.delivery.payment!=='wise')opts.append(button('PayPal',()=>issue(o,'paypal')));
   if(!opts.childElementCount)opts.append(note('Aktivera betalsätt'));
  }
  return [multiline(o.ref,o.contact_email),euro(o.total_cents),euro(o.shipping_cents),euro(o.total_cents+o.shipping_cents),opts];
 })));
 const ledger=panel('Avstämning'),target=el('div'),bar=el('div',null,'toolbar');
 ledger.append(note('Kontrollera mejlstatus innan du delar länken manuellt. Den gäller i sju dagar. Kontrollera belopp och referens i Wise eller PayPal innan du registrerar en betalning. Kontrollera även utgångna länkar. Återbetalningar görs hos betaltjänsten och registreras sedan här. Registret ändrar inte ekonomiboken.'));
 const search=el('input');search.type='search';search.placeholder='Order, e-post eller transaktions-ID';search.setAttribute('aria-label',search.placeholder);
 const select=el('select');select.setAttribute('aria-label','Betalstatus');
 for(const [id,label] of Object.entries({'':'Alla statusar',...stateNames}))select.add(new Option(label,id));
 function changeState(p,op,title,label){
  const financial=['paid','refunded'].includes(op);
  edit(title+' · '+p.ref+' · '+euro(p.amount),[
   ...financial?[amount('actual','Avstämt belopp i EUR'),{key:'receipt',label:'Unikt transaktions-ID från betaltjänsten'}]:[],
   check(label)
  ],'payments',v=>({op,id:p.order_id,payment:p.id,currency:'EUR',amount:cents(v.actual),receipt:v.receipt,checked:v.checked}));
 }
 function actions(p){
  const box=el('div',null,'table-actions');
  if(p.state==='open'){
   const checkout=p.provider==='paypal'&&!p.invoice;
   if(checkout&&p.pp_order)box.append(button('Synkronisera PayPal',()=>mutate('paypal-sync',{id:p.id,order:p.pp_order})));
   if(p.pp_capture_started){box.append(note('Inväntar bekräftelse från PayPal.'));return box}
   if(p.token){
    const labels={sent:'Mottaget av Resend',failed:'Utskick ej bekräftat',queued:'Köat',sending:'Utskick påbörjat'};
    box.append(note(labels[p.mail_state]||'Ej mejlad av systemet'));
    if(a.from&&p.mail_state!=='sent'&&Date.parse(p.expires)>Date.now()&&(!p.mail_started||Date.now()-Date.parse(p.mail_started)<82800000))
     box.append(button('Mejla länken',()=>{if(confirm('Skicka betalningslänk till '+p.contact_email+'?'))mutate('send-link',{payment:p.id})}));
    const link='https://www.villagemina.store/pay.html#'+p.token;
    if(Date.parse(p.expires)>Date.now()){
     const copy=button('Kopiera kundlänk',async()=>{try{await navigator.clipboard.writeText(link);copy.textContent='Kopierad'}catch{prompt('Kopiera länken till '+p.contact_email,link)}});
     const a=el('a','Granska','small-btn');a.href=link;a.target='_blank';a.rel='noopener noreferrer';
     box.append(copy,a);
    }else box.append(note('Utgången länk'));
    if(!checkout)box.append(button('Ny länk',()=>changeState(p,'renew','Förnya','Den tidigare länken slutar fungera. Jag har kontrollerat att betalningen saknas.')));
   }
   box.append(...checkout?[]:[button('Registrera betalning',()=>changeState(p,'paid','Registrera mottagen betalning','Jag ser insättningen på företagets konto och har stämt av orderreferens och valuta.'),'small-btn primary')],
    button('Makulera',()=>changeState(p,'void','Makulera underlag','Ingen betalning är på väg. Jag har informerat kunden och makulerat eventuell extern faktura.')));
  }
  if(p.state==='paid')box.append(button('Registrera återbetalning',()=>changeState(p,'refunded','Registrera full återbetalning','Jag har redan återbetalat hela beloppet via betaltjänsten.')));
  return box;
 }
 const filtered=()=>list.filter(p=>(!select.value||select.value===p.state)&&[p.ref,p.contact_email,p.receipt,p.refund,p.invoice].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
 function draw(){target.replaceChildren(table(['Order','Betalning','Belopp','Status','Åtgärder'],filtered().map(p=>[
  multiline(p.ref,p.contact_email,statuses[p.status]),multiline(p.provider==='wise'?'Wise · '+p.suffix:'PayPal · '+(p.invoice||p.pp_order||'Checkout'),date(p.created_at),p.receipt,p.refund),
  multiline(euro(p.amount),'Marginal '+(p.margin_bp/100).toFixed(2)+' %','Budgeterad kostnad '+euro(p.fee),p.pp_fee!=null?'Faktisk PayPal-avgift '+euro(p.pp_fee):''),
  multiline(stateNames[p.state],date(p.refunded_at||p.paid_at),p.state==='open'&&p.token?'Giltig till '+date(p.expires):''),actions(p)
 ])))}
 search.oninput=draw;select.onchange=draw;
 bar.append(search,select,button('Exportera CSV',()=>csv('villa-gemina-betalningar',['Order','Metod','Status','EUR','Avgift EUR','Betald','Transaktion','Återbetald','Återbetalning'],filtered().map(p=>[p.ref,p.provider,stateNames[p.state],p.amount/100,p.fee/100,p.paid_at,p.receipt,p.refunded_at,p.refund]))));
 ledger.append(bar,target);draw();root.append(totals,setup,live,test,auto,queue,ledger);
}

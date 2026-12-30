const stateNames={open:'Inväntar betalning',paid:'Betald',refunded:'Återbetald',void:'Makulerad'};
const cents=x=>Math.round(Number(x)*100);
const amount=(key,label,value='')=>({key,label,type:'number',min:0,step:0.01,value});
const check=label=>({key:'checked',label,type:'checkbox',full:true});
const password={key:'password',label:'Bekräfta med ditt lösenord till Villa Gemina Admin',type:'password',full:true};
const date=v=>v?new Date(v).toLocaleString('sv-SE',{dateStyle:'short',timeStyle:'short'}):'';
export async function renderPayments(root,{api,data,el,button,panel,note,euro,metric,table,multiline,go,edit,csv,statuses,retailById}){
 root.append(note('Hämtar betalningar…'));
 const {bank,paypal,list}=await api('payments');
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
 setup.append(buttons,multiline('PayPal Business · '+(paypal?'Manuell fakturering':'Förberett, avstängt')),
 note('Efter godkännande av verksamheten kan PAYPAL_INVOICING_ENABLED=true aktiveras i Vercel. Skapa då fakturan i PayPal, registrera fakturanumret här och skicka den från PayPal. Ingen automatisk debitering eller synkronisering.'));
 const totals=el('div',null,'metrics');
 for(const state of ['open','paid','refunded']){
  const rows=list.filter(p=>p.state===state);
  totals.append(metric(stateNames[state]+' ('+rows.length+')',euro(rows.reduce((s,p)=>s+p.amount,0))));
 }
 const queue=panel('Skapa betalningsunderlag');
 queue.append(note('Ange frakt och bekräfta ordern under Beställningar. Verifiera kostnader och moms före betalning. Marginalen på nettointäkten inklusive frakt måste vara minst 35 % efter samtliga angivna kostnader. Vin är spärrat.'),button('Beställningar',()=>go('orders')));
 function issue(o,provider){
  const total=o.total_cents+o.shipping_cents,wise=provider==='wise';
  edit((wise?'Wise · •••• '+bank.suffix:'PayPal')+' · '+o.ref+' · '+euro(total),[
   amount('cost','Faktisk fraktkostnad exkl. moms (€)'),
   {...amount('vat','Moms på kundens frakt (%)'),max:100},
   amount('fee','Betalavgift och övriga ej medräknade kostnader (€)',wise?0:''),
   ...wise?[]:[{key:'invoice',label:'Fakturanummer i PayPal'}],
   check('Jag har kontrollerat leveransvillkor, moms, kostnader och kundens godkända totalbelopp '+euro(total)+'.')
  ],'payments',v=>({op:'issue',provider,id:o.id,amount:total,checked:v.checked,shipping_cost:cents(v.cost),shipping_vat:cents(v.vat),fee:cents(v.fee),suffix:bank?.suffix,bank_id:bank?.id,invoice:v.invoice}));
 }
 const current=new Map(list.map(p=>[p.order_id,p]));
 const candidates=data.orders.filter(o=>o.delivery&&o.status==='confirmed'&&(!current.has(o.id)||current.get(o.id).state==='void'));
 queue.append(table(['Order','Varor','Frakt','Totalt','Betalsätt'],candidates.map(o=>{
  const opts=el('div',null,'table-actions');
  if(o.items.some(i=>!retailById[i.id]||retailById[i.id].wine))opts.append(note('Spärrad produkt'));
  else{
   if(bank&&!bank.locked)opts.append(button('Wise SEPA',()=>issue(o,'wise')));
   if(paypal)opts.append(button('PayPal',()=>issue(o,'paypal')));
   if(!bank&&!paypal)opts.append(note('Aktivera betalsätt'));
  }
  return [multiline(o.ref,o.contact_email),euro(o.total_cents),euro(o.shipping_cents),euro(o.total_cents+o.shipping_cents),opts];
 })));
 const ledger=panel('Avstämning'),target=el('div'),bar=el('div',null,'toolbar');
 ledger.append(note('Skicka länken personligen till kunden. Den gäller i sju dagar. Kontrollera belopp och referens i Wise eller PayPal innan du registrerar en betalning. Kontrollera även utgångna länkar. Återbetalningar görs hos betaltjänsten och registreras sedan här. Registret ändrar inte ekonomiboken.'));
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
   if(p.token){
    const link='https://www.villagemina.store/pay.html#'+p.token;
    if(Date.parse(p.expires)>Date.now()){
     const copy=button('Kopiera kundlänk',async()=>{try{await navigator.clipboard.writeText(link);copy.textContent='Kopierad'}catch{prompt('Kopiera länken till '+p.contact_email,link)}});
     const a=el('a','Granska','small-btn');a.href=link;a.target='_blank';a.rel='noopener noreferrer';
     box.append(copy,a);
    }else box.append(note('Utgången länk'));
    box.append(button('Ny länk',()=>changeState(p,'renew','Förnya','Den tidigare länken slutar fungera. Jag har kontrollerat att betalningen saknas.')));
   }
   box.append(button('Registrera betalning',()=>changeState(p,'paid','Registrera mottagen betalning','Jag ser insättningen på företagets konto och har stämt av orderreferens och valuta.'),'small-btn primary'),
    button('Makulera',()=>changeState(p,'void','Makulera underlag','Ingen betalning är på väg. Jag har informerat kunden och makulerat eventuell extern faktura.')));
  }
  if(p.state==='paid')box.append(button('Registrera återbetalning',()=>changeState(p,'refunded','Registrera full återbetalning','Jag har redan återbetalat hela beloppet via betaltjänsten.')));
  return box;
 }
 const filtered=()=>list.filter(p=>(!select.value||select.value===p.state)&&[p.ref,p.contact_email,p.receipt,p.refund,p.invoice].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
 function draw(){target.replaceChildren(table(['Order','Betalning','Belopp','Status','Åtgärder'],filtered().map(p=>[
  multiline(p.ref,p.contact_email,statuses[p.status]),multiline(p.provider==='wise'?'Wise · '+p.suffix:'PayPal · '+p.invoice,date(p.created_at),p.receipt,p.refund),
  multiline(euro(p.amount),'Marginal '+(p.margin_bp/100).toFixed(2)+' %','Avgift '+euro(p.fee)),
  multiline(stateNames[p.state],date(p.refunded_at||p.paid_at),p.state==='open'&&p.token?'Giltig till '+date(p.expires):''),actions(p)
 ])))}
 search.oninput=draw;select.onchange=draw;
 bar.append(search,select,button('Exportera CSV',()=>csv('villa-gemina-betalningar',['Order','Metod','Status','EUR','Avgift EUR','Betald','Transaktion','Återbetald','Återbetalning'],filtered().map(p=>[p.ref,p.provider,stateNames[p.state],p.amount/100,p.fee/100,p.paid_at,p.receipt,p.refunded_at,p.refund]))));
 ledger.append(bar,target);draw();root.append(totals,setup,queue,ledger);
}

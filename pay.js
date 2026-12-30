const dict={
 en:['Bank transfer','Goods','Shipping','Total','Beneficiary','Payment reference','Valid until','Copy','Copied','Payment received','Refund recorded','This link is invalid or expired. Please contact Villa Gemina before paying.','Make one SEPA transfer in EUR from your bank. Include the exact reference.','Check the beneficiary in your bank. If it does not match or you already paid, do not transfer again. We verify payments manually.','Select the text to copy it.','Could not check payment status. Please try later.'],
 es:['Transferencia bancaria','Productos','Envío','Total','Beneficiario','Concepto de pago','Válido hasta','Copiar','Copiado','Pago recibido','Reembolso registrado','Enlace no válido o caducado. Contacta con Villa Gemina antes de pagar.','Haz una sola transferencia SEPA en euros desde tu banco. Indica la referencia exacta.','Comprueba el beneficiario en tu banco. Si no coincide o ya has pagado, no hagas otra transferencia. Verificamos los pagos manualmente.','Selecciona el texto para copiarlo.','No se pudo verificar el estado. Inténtalo más tarde.'],
 sv:['Banköverföring','Varor','Frakt','Totalt','Kontohavare','Betalningsreferens','Giltig till','Kopiera','Kopierat','Betalning mottagen','Återbetalning registrerad','Länken är ogiltig eller har gått ut. Kontakta Villa Gemina innan du betalar.','Gör en SEPA-överföring i euro från din bank. Ange exakt betalningsreferens i meddelandefältet.','Kontrollera mottagaren i banken. Betala inte om namnet avviker eller om du redan har betalat. Vi stämmer av betalningar manuellt.','Markera texten för att kopiera den.','Kunde inte kontrollera betalstatus. Försök senare.']
};
const root=document.querySelector('article'),buttons=document.querySelectorAll('.languages button');
const params=new URLSearchParams(location.search),order=params.get('token');
let token=location.hash.slice(1),returning=false;
if(params.has('pp')){
 try{
  if(order)token=sessionStorage.getItem('vg-paypal-'+order)||'';
  returning=!!token&&params.get('pp')==='return';
  history.replaceState(null,'',location.pathname+(token?'#'+token:''));
 }catch{token=''}
}
const words={en:['Continue to PayPal','Waiting for confirmation. Do not pay again. Refresh to check the status.','Could not open PayPal. Reopen your original link or contact Villa Gemina.'],
 es:['Continuar a PayPal','Esperando confirmación. No vuelvas a pagar. Actualiza la página para consultar el estado.','No se pudo abrir PayPal. Abre el enlace original o contacta con Villa Gemina.'],
 sv:['Fortsätt till PayPal','Väntar på bekräftelse. Betala inte igen. Ladda om för att kontrollera status.','Kunde inte öppna PayPal. Öppna ursprungslänken eller kontakta Villa Gemina.']};
async function pp(action,body){
 const r=await fetch('/api/gemina?action=paypal-'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',credentials:'omit'});
 if(!r.ok)throw Error();
 return r.json();
}
let lang=navigator.language.slice(0,2),payment,error=0;
try{lang=localStorage.getItem('villa-language')||lang}catch{}
if(!Object.hasOwn(dict,lang))lang='en';
const add=(parent,tag,value='')=>{const e=document.createElement(tag);e.textContent=value;parent.append(e);return e};
function render(){
 const t=dict[lang];document.documentElement.lang=lang;
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.textContent.toLowerCase()===lang));
 root.replaceChildren();add(root,'small','VILLA GEMINA');
 if(!payment||error){add(root,'p',error?t[error]:'…');return}
 const p=payment;
 const money=v=>new Intl.NumberFormat(lang,{currency:'EUR',style:'currency'}).format(v/100);
 add(root,'h1',p.state==='paid'?t[9]:p.state==='refunded'?t[10]:p.checkout?'PayPal':t[0]);
 if(p.state==='open'&&!p.checkout)add(root,'p',t[12]);
 const dl=add(root,'dl');
 function row(k,v,copy=false){
  add(dl,'dt',k);const dd=add(dl,'dd',v);
  if(copy){const b=add(dd,'button',t[7]);b.setAttribute('aria-label',t[7]+' · '+k);
   b.onclick=async()=>{try{await navigator.clipboard.writeText(v);b.textContent=t[8]}catch{b.textContent=t[14]}}}
 }
 row(t[1],money(p.goods));row(t[2],money(p.shipping));row(t[3],money(p.amount));row(t[5],p.ref,true);
 if(p.state==='open'){
  if(p.checkout){
   row(t[6],new Date(p.expires).toLocaleString(lang));
   if(p.processing||returning){add(root,'p',words[lang][1]);return}
   const b=add(root,'button',words[lang][0]);b.className='btn dark';
   b.onclick=async()=>{
    b.disabled=true;
    try{
     const result=await pp('start',{token});
     if(new URL(result.url).origin!=='https://www.paypal.com')throw Error();
     sessionStorage.setItem('vg-paypal-'+result.order,token);
     location.assign(result.url);
    }catch{add(root,'p',words[lang][2]);b.disabled=false}
   };
   return;
  }
  row(t[4],p.holder,true);row('IBAN',p.iban,true);if(p.bic)row('BIC',p.bic,true);
  row(t[6],new Date(p.expires).toLocaleString(lang,{dateStyle:'medium',timeStyle:'short'}));
  add(root,'strong',t[13]);
 }
}
for(const b of buttons)b.onclick=()=>{lang=b.textContent.toLowerCase();render()};
async function load(){
 payment=null;error=0;render();
 try{
  if(!token){error=11;return}
  if(returning)try{await pp('return',{token,order})}catch{}
  const r=await fetch('/api/gemina?action=payment-view',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),cache:'no-store',credentials:'omit'});
  if(!r.ok){error=[400,404].includes(r.status)?11:15;return}
  payment=await r.json();
 }catch{error=15}finally{render()}
}
window.addEventListener('pageshow',load);
window.addEventListener('pagehide',()=>{payment=null;render()});
window.addEventListener('hashchange',()=>location.reload());

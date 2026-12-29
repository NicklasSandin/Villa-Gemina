const [id,token]=location.hash.slice(1).split('.');
const msg=document.querySelector('#msg'),root=document.querySelector('#content');
async function send(payload){
 const res=await fetch('/api/gemina?action=rfq-response',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,token,...payload})});
 if(!res.ok)throw Error('No se pudo completar la solicitud. Compruebe el enlace y los datos o responda al correo de Villa Gemina.');
 return res.json();
}
function add(parent,tag,label){
 const e=document.createElement(tag);e.textContent=label||'';parent.append(e);return e;
}
function field(parent,label,type){
 const e=add(add(parent,'label',label),'input');e.type=type;return e;
}
async function start(){
 const {vendor,items}=await send({view:true});msg.textContent='';
 add(root,'h2',vendor);
 add(root,'p','Indique el precio neto por lote sin IVA ni portes. Ejemplo: para 12 botellas a 3 € cada una escriba 36,00 €, 12 unidades y «botella de 750 ml». Deje en blanco los productos no disponibles.');
 const form=add(root,'form');
 const rows=items.map(({id,label})=>{
  const box=add(form,'fieldset');add(box,'legend',label);
  const net=field(box,'Precio total sin IVA (€)','number'),units=field(box,'Unidades en el lote','number'),format=field(box,'Formato de cada unidad','text');
  net.min=.01;net.max=1000000;net.step=.01;units.min=1;units.max=100000;format.maxLength=120;
  const check=()=>{net.required=units.required=format.required=!!(net.value||units.value||format.value.trim())};
  box.oninput=check;
  return ()=>net.value?{id,net:Math.round(+net.value*100),units:+units.value,format:format.value}:null;
 });
 const notes=add(add(form,'label','Condiciones, IVA, pedido mínimo, portes y validez. Si no puede ofertar, indíquelo aquí.'),'textarea');notes.rows=5;notes.maxLength=2000;
 add(form,'p','Solo podrá enviar una respuesta por enlace. Para corregirla, conteste al correo. Esta solicitud no supone un pedido.');
 const btn=add(form,'button','Enviar respuesta');btn.className='btn';
 form.onsubmit=async e=>{
  e.preventDefault();const lines=rows.map(f=>f()).filter(Boolean);
  if(!lines.length&&!notes.value.trim()){msg.textContent='Indique al menos un precio o comentario.';return;}
  btn.disabled=true;
  try{await send({lines,notes:notes.value});root.replaceChildren();msg.textContent='Muchas gracias. Villa Gemina ha recibido su respuesta.';}
  catch(e){btn.disabled=false;msg.textContent=e.message;}
 };
}
start().catch(e=>msg.textContent=e.message);

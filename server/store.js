import {proposal} from '../data/offers.js';
import {minimumPrice} from '../data/pricing.js';
import {productForDestination,euCountries,retailById} from '../data/retail.js';
import {randomBytes} from 'node:crypto';
import {transaction} from './database.js';
import {HttpError,bad,text,integer,email,uuid,slug,day,futureDay,contact,bookingQuote,capacityAvailable,allowedTransition,newId,destination} from './validation.js';
import {financeCategories,retiredService} from './catalog.js';
import {project} from '../data/model.js';
const one=async(c,q,args=[])=>{const {rows}=await c.query(q,args);return rows[0]||null};
const rows=async(c,q,args=[])=> (await c.query(q,args)).rows;
const missing=()=>{throw new HttpError(404,'Record not found.');};
const conflict=message=>{throw new HttpError(409,message);};
const ref=prefix=>prefix+'-'+randomBytes(6).toString('hex').toUpperCase();
const audit=(c,action,target)=>c.query('INSERT INTO vg_audit(id,action,target) VALUES($1,$2,$3)',[newId(),action,target]);

async function customer(c,contact){
 return one(c,`INSERT INTO vg_customers(id,email,name,phone,language) VALUES($1,$2,$3,$4,$5)
 ON CONFLICT(email) DO UPDATE SET updated_at=now() RETURNING id`,[newId(),contact.email,contact.name,contact.phone,contact.language]);
}
export async function getCatalog(db,location='priego'){
 const dest=destination(location);
 return {
  destination:dest,
  sepa:!!(await one(db,'SELECT 1 FROM vg_bank WHERE active')),
  services:await rows(db,"SELECT id,name_en,name_es,name_sv,price_cents,unit,max_guests,nights FROM vg_services WHERE active=true AND id NOT LIKE 'castrum-%' ORDER BY id"),
  products:await rows(db,`SELECT id,name_en,name_es,name_sv,category,price_cents,stock+stock_caravaca AS stock,stock AS stock_priego_local,stock_caravaca AS stock_caravaca_local,active,
  CASE WHEN (instant->>'remaining')::int>0 AND (instant->>'expires')::timestamptz>now()
    AND (instant->>'price')::int=price_cents THEN (instant - 'supplier' - 'reference' - 'cost' - 'vat' - 'extra') || jsonb_build_object('shipping_vat',instant->'vat') ELSE NULL END AS offer FROM vg_products WHERE active=true ORDER BY category,id`)
 };
}
export async function createBooking(db,body){
 const person=contact(body);const key=uuid(body.request_key,'Request key');const serviceId=slug(body.service_id,'Service');const dest=destination(body.destination);if(retiredService(serviceId))bad('This experience is not available.');
 return transaction(db,async c=>{
  const existing=await one(c,'SELECT ref,status,contact_email,total_cents,destination FROM vg_bookings WHERE request_key=$1',[key]);
  if(existing){if(existing.contact_email!==person.email||existing.destination!==dest)conflict('Request identifier already used.');return {ref:existing.ref,status:existing.status,total_cents:existing.total_cents};}
  const service=await one(c,'SELECT * FROM vg_services WHERE id=$1 AND active=true',[serviceId]);if(!service)bad('This experience is not available.');
  const quote=bookingQuote(service,body);const resource=dest==='caravaca'?'caravaca-'+service.resource:service.resource;
  const customerRow=await customer(c,person);
  const result=await one(c,`INSERT INTO vg_bookings(id,request_key,ref,customer_id,service_id,resource,contact_name,contact_email,contact_phone,start_date,end_date,guests,units,price_cents,total_cents,note,destination)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT(request_key) DO NOTHING RETURNING ref,status,total_cents`,
    [newId(),key,ref('VG-B'),customerRow.id,service.id,resource,person.name,person.email,person.phone,quote.from,quote.end,quote.guests,quote.units,service.price_cents,quote.total,person.note,dest]);
  if(result)return {...result,notification:{email:person.email,language:body.language,date:quote.from,guests:quote.guests,service:service.id,destination:dest}};
  const duplicate=await one(c,'SELECT ref,status,total_cents,contact_email,destination FROM vg_bookings WHERE request_key=$1',[key]);
  if(!duplicate||duplicate.contact_email!==person.email||duplicate.destination!==dest)conflict('Request identifier already used.');
  return {ref:duplicate.ref,status:duplicate.status,total_cents:duplicate.total_cents};
 });
}
export async function createOrder(db,body,checkout){
 const person=contact(body);const key=uuid(body.request_key,'Request key');const method=body.fulfillment_method??'pickup';
 if(!['shipping','pickup'].includes(method))bad('Invalid delivery method.');
 let delivery=null;
 if(method==='shipping'){
  const country=body.shipping_country;
  const postcode=text(body.shipping_postcode,'Postal code',{min:country==='IE'?0:1,max:12});
  if(!euCountries.includes(country)||!(country==='IE'&&!postcode)&&!(country==='SE'?/^[0-9]{3} ?[0-9]{2}$/:country==='ES'?/^(0[1-9]|[1-4][0-9]|5[0-2])[0-9]{3}$/:/^[a-z0-9][a-z0-9 -]{0,11}$/i).test(postcode))bad('Check delivery country and postal code.');
  if(body.payment_choice!==undefined&&!['paypal','wise'].includes(body.payment_choice))bad('Invalid payment method.');
  delivery={...(body.payment_choice?{payment:body.payment_choice}:{}),country,postcode,address:text(body.shipping_address,'Address',{min:3,max:200}),city:text(body.shipping_city,'City',{min:2,max:100})};
 }
 const pickup=!delivery&&body.pickup_date?futureDay(body.pickup_date):null;const dest=destination(body.destination);const stockColumn=dest==='caravaca'?'stock_caravaca':'stock';
 if(!Array.isArray(body.items)||body.items.length<1||body.items.length>100)bad('Choose one or more products.');
 const desired=new Map();for(const line of body.items){const id=slug(line.product_id,'Product');const qty=integer(line.quantity,'Quantity',1,20);if(desired.has(id))bad('Duplicate product.');desired.set(id,qty);}
 if([...desired.values()].reduce((a,b)=>a+b,0)>100)bad('Order quantity is too large.');
 return transaction(db,async c=>{
  const existing=await one(c,'SELECT ref,status,contact_email,total_cents,destination FROM vg_orders WHERE request_key=$1',[key]);
  if(existing){if(existing.contact_email!==person.email||existing.destination!==dest)conflict('Request identifier already used.');return {ref:existing.ref,status:existing.status,total_cents:existing.total_cents};}
  const available=await rows(c,'SELECT * FROM vg_products WHERE id=ANY($1::text[]) AND active=true ORDER BY id',[[...desired.keys()]]);
  if(available.length!==desired.size||!delivery&&available.some(p=>!productForDestination(p.id,dest)))bad('A selected product is not available at this destination.');
  const requestedPrices=new Map(body.items.map(line=>[line.product_id,line.price_cents]));
  if(available.some(p=>requestedPrices.get(p.id)!==undefined&&requestedPrices.get(p.id)!==p.price_cents))conflict('Catalogue price changed.');
  if(available.some(p=>retailById[p.id]?.wine)&&body.adult_confirmed!==true)bad('Confirm legal age for wine requests.');
  // A request never charges money or reserves stock. Stock is checked again at confirmation.
  let total=0;for(const p of available){const qty=desired.get(p.id);const availableQty=delivery?(p.stock==null||p.stock_caravaca==null?null:p.stock+p.stock_caravaca):p[stockColumn];if(availableQty!=null&&qty>availableQty)conflict('Requested quantity is currently unavailable.');total+=p.price_cents*qty;}
  if(total>10000000)bad('Order total is too large.');
  const cus=await customer(c,person);const id=newId();
  const added=await one(c,`INSERT INTO vg_orders(id,request_key,ref,customer_id,contact_name,contact_email,contact_phone,total_cents,pickup_date,note,destination,delivery)
   VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT(request_key) DO NOTHING RETURNING ref,status,total_cents`,
   [id,key,ref('VG-O'),cus.id,person.name,person.email,person.phone,total,pickup,person.note,dest,delivery]);
  if(!added){const duplicate=await one(c,'SELECT ref,status,total_cents,contact_email,destination FROM vg_orders WHERE request_key=$1',[key]);if(!duplicate||duplicate.contact_email!==person.email||duplicate.destination!==dest)conflict('Request identifier already used.');return {ref:duplicate.ref,status:duplicate.status,total_cents:duplicate.total_cents};}
  for(const p of available)await c.query('INSERT INTO vg_order_items(order_id,product_id,product_name,quantity,price_cents) VALUES($1,$2,$3,$4,$5)',[id,p.id,p.name_en,desired.get(p.id),p.price_cents]);
  const source=body.attribution?.channel, campaign=body.attribution?.campaign;
  if(['facebook','instagram','youtube','pinterest','newsletter','google','direct','internal','other'].includes(source)
     && typeof campaign==='string'&&/^[a-z][a-z0-9_]{0,35}$/.test(campaign)){
   await c.query('UPDATE vg_orders SET traffic_source=$1, traffic_campaign=$2 WHERE id=$3',[source,campaign,id]);
  }
  if(body.instant===true&&checkout)return checkout(c,{id,delivery,desired,added,total,available,requestedPrices});
  return added;
 });
}
export async function setBookingStatus(db,body){
 const id=uuid(body.id),status=text(body.status,'Status',{min:1,max:20});
 return transaction(db,async c=>{
  const booking=await one(c,'SELECT *,start_date::text AS start_date,end_date::text AS end_date FROM vg_bookings WHERE id=$1 FOR UPDATE',[id]);if(!booking)missing();
  if(!allowedTransition('booking',booking.status,status))conflict('This status change is not permitted.');
  if(status==='confirmed'){
   if(retiredService(booking.service_id))conflict('This experience has been paused.');
   if(booking.service_id==='motor-tour'&&booking.total_cents===0)conflict('Set an agreed tour price before confirming.');
   const resource=await one(c,'SELECT capacity FROM vg_resources WHERE id=$1 FOR UPDATE',[booking.resource]);
   const overlapping=await rows(c,`SELECT units,start_date::text AS start_date,end_date::text AS end_date FROM vg_bookings
     WHERE resource=$1 AND id<>$2 AND status IN ('confirmed','completed') AND start_date<$3 AND end_date>$4`,[booking.resource,id,booking.end_date,booking.start_date]);
   if(!resource||!capacityAvailable(overlapping,booking.start_date,booking.end_date,booking.units,resource.capacity))conflict('Insufficient confirmed capacity for the requested dates.');
  }
  await c.query('UPDATE vg_bookings SET status=$2,updated_at=now() WHERE id=$1',[id,status]);await audit(c,'booking:'+status,id);return {ok:true};
 });
}
export async function quoteBooking(db,body){
 const id=uuid(body.id),total=integer(body.total_cents,'Agreed tour price',1,100000000);
 return transaction(db,async c=>{const b=await one(c,'SELECT * FROM vg_bookings WHERE id=$1 FOR UPDATE',[id]);if(!b)missing();if(b.service_id!=='motor-tour'||b.status!=='pending')conflict('Only pending motorcycle tours can be quoted.');await c.query('UPDATE vg_bookings SET total_cents=$2,price_cents=$3,updated_at=now() WHERE id=$1',[id,total,Math.round(total/b.guests)]);await audit(c,'booking:quote',id);return {ok:true};});
}
export async function quoteShipping(db,body){
 const id=uuid(body.id),cost=integer(body.shipping_cents,'Shipping',0,1000000);
 return transaction(db,async c=>{
  const result=await c.query("UPDATE vg_orders SET shipping_cents=$2,updated_at=now() WHERE id=$1 AND delivery IS NOT NULL AND status='pending'",[id,cost]);
  if(!result.rowCount)conflict('Only pending shipments can be quoted.');
  await audit(c,'order:shipping',id);return {ok:true};
 });
}
export async function setOrderStatus(db,body,onConfirm){
 const id=uuid(body.id),status=text(body.status,'Status',{min:1,max:20});
 return transaction(db,async c=>{
  const order=await one(c,'SELECT * FROM vg_orders WHERE id=$1 FOR UPDATE',[id]);if(!order)missing();
  if(!allowedTransition('order',order.status,status))conflict('This status change is not permitted.');
  if(order.delivery&&order.status==='confirmed'){
   const pay=await one(c,'SELECT state FROM vg_payments WHERE order_id=$1',[id]);
   if(status==='fulfilled'&&pay?.state!=='paid')conflict('Stäm av betalningen före leverans.');
   if(status==='cancelled'&&['open','paid'].includes(pay?.state))conflict('Makulera underlaget eller registrera återbetalningen först.');
  }
  const direct=body.direct===true;
  if(direct&&(!order.delivery||status!=='confirmed'))bad('Direktleverans gäller bara leveransorder som ska bekräftas.');
  if(status==='fulfilled'&&order.allocations?.some(a=>a.site==='supplier')){
   const tracking=text(body.tracking,'Sändningsreferens',{min:2,max:600});
   await c.query('UPDATE vg_orders SET delivery=$2 WHERE id=$1',[id,JSON.stringify({...order.delivery,tracking})]);
  }
  if(status==='confirmed'||(status==='cancelled'&&order.status==='confirmed')){
   if(status==='confirmed'&&order.delivery&&order.shipping_cents==null)conflict('Ange överenskommen frakt före bekräftelse.');
   const lines=await rows(c,'SELECT product_id,quantity,price_cents FROM vg_order_items WHERE order_id=$1 ORDER BY product_id',[id]);
   const catalog=await rows(c,'SELECT id,stock AS priego,stock_caravaca AS caravaca,active FROM vg_products WHERE id=ANY($1::text[]) ORDER BY id FOR UPDATE',[lines.map(l=>l.product_id)]);
   const allocations=[];
   if(status==='confirmed'){
    if(lines.some(l=>retailById[l.product_id]?.wine)){
     if(body.wine_verified!==true)conflict('Kontrollera ålder och leveransvillkor för vin.');
     await audit(c,'order:wine-verified',id);
    }
    if(direct){
     if(body.shipping_cents!==order.shipping_cents)conflict('Fraktbeloppet har ändrats. Uppdatera ordern.');
     if(body.verified!==true)bad('Bekräfta leveransvillkoren först.');
     const reference=text(body.reference,'Leverantörsreferens',{min:2,max:600});
     const deals=await rows(c,'SELECT * FROM vg_purchasing WHERE product_id=ANY($1::text[]) ORDER BY product_id FOR UPDATE',[lines.map(l=>l.product_id)]);
     for(const [i,line] of lines.entries()){
      const deal=deals.find(d=>d.product_id===line.product_id);
      if(!catalog[i]?.active||!deal||deal.stage!=='agreed'||!deal.supplier?.trim()||!deal.cost_cents||deal.vat_bp==null)
       conflict('Kontrollera aktiv vara, avtal, inköpspris och moms för '+line.product_id);
      if(deal.supplier!==body.suppliers?.[line.product_id])conflict('Leverantören har ändrats. Uppdatera ordern.');
      if(line.price_cents<minimumPrice(deal))conflict('Varumarginalen understiger 35 % för '+line.product_id);
      allocations.push({site:'supplier',supplier:deal.supplier,product_id:line.product_id,quantity:line.quantity,reference});
     }
     await audit(c,'order:direct',id);
    }else{
    const sites=order.delivery?['priego','caravaca']:[order.destination];
    const single=sites.find(site=>lines.every((line,i)=>catalog[i][site]>=line.quantity));
    for(const [i,line] of lines.entries()){
     const product=catalog[i];let needed=line.quantity;
     if(!product.active)conflict('Inactive product: '+product.id);
     for(const site of single?[single]:sites){
      const quantity=Math.min(needed,product[site]??0);
      if(quantity)allocations.push({site,quantity,product_id:product.id});
      needed-=quantity;
     }
     if(needed)conflict('Insufficient verified stock for '+product.id);
    }
    }
    await c.query('UPDATE vg_orders SET allocations=$2 WHERE id=$1',[id,JSON.stringify(allocations)]);
   }else{
    // Legacy confirmed pickups predate allocation records.
    allocations.push(...(order.allocations??lines.map(line=>({...line,site:order.destination}))));
   }
   for(const a of allocations){
    if(a.site==='supplier')continue;
    const col=a.site==='priego'?'stock':'stock_caravaca';
    const result=await c.query(`UPDATE vg_products SET ${col}=${col}+$2,updated_at=now() WHERE id=$1 AND ${col} IS NOT NULL`,[a.product_id,status==='confirmed'?-a.quantity:a.quantity]);
    if(!result.rowCount)conflict('Verify inventory before changing this order.');
   }
  }
  await c.query('UPDATE vg_orders SET status=$2,updated_at=now() WHERE id=$1',[id,status]);await audit(c,'order:'+status,id);
  if(onConfirm&&status==='confirmed'&&order.delivery)return onConfirm(c,order);
  return {ok:true};
 });
}
export async function saveCustomer(db,body){
 const id=body.id?uuid(body.id):newId();
 const values=[id,text(body.name,'Name',{min:2,max:120}),email(body.email),text(body.phone,'Phone',{max:40}),text(body.notes,'Notes',{max:3000}),['en','es','sv'].includes(body.language)?body.language:'en'];
 try{await transaction(db,async c=>{if(body.id){const r=await c.query('UPDATE vg_customers SET name=$2,email=$3,phone=$4,notes=$5,language=$6,updated_at=now() WHERE id=$1',values);if(!r.rowCount)missing();}
 else await c.query('INSERT INTO vg_customers(id,name,email,phone,notes,language) VALUES($1,$2,$3,$4,$5,$6)',values);
 await audit(c,body.id?'customer:update':'customer:create',id);});}catch(e){if(e.code==='23505')conflict('That email already exists in the customer register.');throw e;}return {ok:true};
}
export async function saveProduct(db,body){
 const id=slug(body.id);const names=['name_en','name_es','name_sv'].map(k=>text(body[k],k,{min:2,max:120}));
 const category=text(body.category,'Category',{min:2,max:60}),price=integer(body.price_cents,'Price',0,1000000),stock=body.stock===null?null:integer(body.stock,'Stock',0,1000000);
 const second=body.stock_caravaca==null?null:integer(body.stock_caravaca,'Caravaca stock',0,1000000);
 if(typeof body.active!=='boolean')bad('Active is invalid.');
 await transaction(db,async c=>{
 await c.query('SELECT id FROM vg_products WHERE id=$1 FOR UPDATE',[id]);
 const purchase=await one(c,'SELECT cost_cents,extra_cents,vat_bp FROM vg_purchasing WHERE product_id=$1',[id]);
 const min=minimumPrice(purchase,sourcing.entries[id]?.estimate);
 if(min!=null&&price<min)bad('För 35 % marginal krävs minst '+(min/100).toFixed(2)+' €.');
 await c.query(`INSERT INTO vg_products(id,name_en,name_es,name_sv,category,price_cents,stock,active,stock_caravaca)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(id) DO UPDATE SET name_en=EXCLUDED.name_en,name_es=EXCLUDED.name_es,name_sv=EXCLUDED.name_sv,category=EXCLUDED.category,price_cents=EXCLUDED.price_cents,stock=EXCLUDED.stock,active=EXCLUDED.active,stock_caravaca=CASE WHEN $10 THEN EXCLUDED.stock_caravaca ELSE vg_products.stock_caravaca END,updated_at=now()`,[id,...names,category,price,stock,body.active,second,Object.hasOwn(body,'stock_caravaca')]);await audit(c,'product:save',id);});return {ok:true};
}
export async function saveService(db,body){
 const id=slug(body.id);if(retiredService(id)&&body.active)bad('This experience is paused.');const price=integer(body.price_cents,'Price',0,1000000);if(typeof body.active!=='boolean')bad('Active is invalid.');
 await transaction(db,async c=>{const r=await c.query('UPDATE vg_services SET price_cents=$2,active=$3 WHERE id=$1',[id,price,body.active]);if(!r.rowCount)missing();await audit(c,'service:update',id);});return {ok:true};
}
export async function saveCapacity(db,body){
 const id=slug(body.id);const cap=integer(body.capacity,'Capacity',0,10000);
 await transaction(db,async c=>{
  const resource=await one(c,'SELECT * FROM vg_resources WHERE id=$1 FOR UPDATE',[id]);if(!resource)missing();
  const bookings=await rows(c,"SELECT units,start_date::text AS start_date,end_date::text AS end_date FROM vg_bookings WHERE resource=$1 AND status='confirmed' AND end_date>CURRENT_DATE",[id]);
  // Reject lowering capacity below any future confirmed day's committed units.
  for(const b of bookings)if(!capacityAvailable(bookings,b.start_date,b.end_date,0,cap))conflict('Capacity would be below existing confirmed reservations.');
  await c.query('UPDATE vg_resources SET capacity=$2 WHERE id=$1',[id,cap]);await audit(c,'capacity:update',id);
 });return {ok:true};
}
export async function addFinance(db,body){
 const id=newId(),date=day(body.entry_date),description=text(body.description,'Description',{min:2,max:160}),category=text(body.category,'Category',{min:1,max:80});
 if(!financeCategories.includes(category))bad('Select a category.');
 if(!['income','expense'].includes(body.direction)||!['planned','actual'].includes(body.kind))bad('Choose a type and direction.');
 const amount=integer(body.amount_cents,'Amount',1,1000000000),dest=destination(body.destination,{shared:true});
 await transaction(db,async c=>{await c.query('INSERT INTO vg_finance(id,entry_date,description,category,direction,kind,amount_cents,destination) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[id,date,description,category,body.direction,body.kind,amount,dest]);await audit(c,'finance:add',id);});return {ok:true};
}
export async function deleteFinance(db,body){
 const id=uuid(body.id);await transaction(db,async c=>{const r=await c.query('DELETE FROM vg_finance WHERE id=$1',[id]);if(!r.rowCount)missing();await audit(c,'finance:delete',id);});return {ok:true};
}
import {sourcing} from './sourcing.js';
export async function savePurchase(db,body){
 const id=slug(body.id),stage=body.stage;
 if(!['lead','requested','quoted','agreed'].includes(stage))bad('Ogiltig offertstatus.');
 const cost=body.cost_cents===null?null:integer(body.cost_cents,'Inköpspris',0,100000000);
 if((stage==='quoted'||stage==='agreed')!==(cost!==null))bad('Ange inköpspris bara för offert eller avtal. Offert och avtal kräver pris.');
 const fields=[id,text(body.supplier,'Leverantör',{min:2,max:160}),text(body.contact,'Kontakt',{max:450}),stage,cost,integer(body.extra_cents,'Omkostnad',0,100000000),body.vat_bp===null?null:integer(body.vat_bp,'Moms',0,10000),text(body.notes,'Anteckningar',{max:2000})];
 return transaction(db,async c=>{
  const product=await one(c,'SELECT price_cents FROM vg_products WHERE id=$1 FOR UPDATE',[id]);
  if(!product)missing();
  const min=minimumPrice({cost_cents:cost,extra_cents:fields[5],vat_bp:fields[6]},sourcing.entries[id]?.estimate);
  if(body.rfq){
   const request=await one(c,'SELECT * FROM vg_rfq WHERE id=$1 FOR UPDATE',[uuid(body.rfq)]);
   const line=request?.reply?.lines.find(x=>x.id===id);
   if(!line||request.closed||request.applied[id]||stage!=='quoted'||fields[1]!==request.vendor||fields[2]!==request.recipient||fields[6]===null)conflict('Offerten är inte tillgänglig.');
   const units=integer(body.units,'Säljenheter',1,100000),add=integer(body.add,'Övrig kostnad',0,100000000);
   const calc=proposal(line,units,add,fields[5],fields[6],product.price_cents);
   if(calc.cost!==cost||calc.price!==min||body.acceptFloor!==min||min>1000000||product.price_cents!==body.previous)conflict('Kontrollera beräkningen och aktuellt pris.');
   const existing=await one(c,'SELECT stage,updated_at FROM vg_purchasing WHERE product_id=$1',[id]);
   if((existing?.updated_at?.toISOString()??null)!==body.version)conflict('Inköpsuppgifterna har ändrats. Uppdatera sidan.');
   await c.query("UPDATE vg_rfq SET applied=applied || $2::jsonb WHERE id=$1",[request.id,JSON.stringify({[id]:{price:min,cost,units,add,extra:fields[5],vat:fields[6],previous:product.price_cents}})]);
   await c.query('UPDATE vg_products SET price_cents=$2,updated_at=now() WHERE id=$1',[id,min]);
   await audit(c,'rfq:publish',request.id+'/'+id);
  }else   if(min!=null&&product.price_cents<min){
   if(min>1000000)bad('Minimipris överstiger tillåtet belopp. Kontrollera kostnad och enhet.');
   if(body.acceptFloor!==min)bad('För att spara med 35 % marginal måste priset höjas till '+(min/100).toFixed(2)+' €. Kontrollera och godkänn priset.');
   await c.query('UPDATE vg_products SET price_cents=$2,updated_at=now() WHERE id=$1',[id,min]);
   await audit(c,'product:floor35',id);
  }
  await c.query(`INSERT INTO vg_purchasing(product_id,supplier,contact,stage,cost_cents,extra_cents,vat_bp,notes)
  VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(product_id) DO UPDATE SET
  supplier=EXCLUDED.supplier,contact=EXCLUDED.contact,stage=EXCLUDED.stage,cost_cents=EXCLUDED.cost_cents,
  extra_cents=EXCLUDED.extra_cents,vat_bp=EXCLUDED.vat_bp,notes=EXCLUDED.notes,updated_at=now()`,fields);
  await audit(c,'purchase:'+stage,id);return {ok:true};
 });
}
export async function adminData(db){
 const purchases=await rows(db,'SELECT * FROM vg_purchasing');
 const [customers,bookings,orders,products,services,resources,finance,auditLog,summary]=await Promise.all([
  rows(db,`SELECT c.*, (SELECT count(*)::int FROM vg_bookings b WHERE b.customer_id=c.id) AS booking_count,
    (SELECT count(*)::int FROM vg_orders o WHERE o.customer_id=c.id) AS order_count FROM vg_customers c ORDER BY updated_at DESC LIMIT 500`),
  rows(db,`SELECT b.*,b.start_date::text AS start_date,b.end_date::text AS end_date,s.name_sv AS service_name FROM vg_bookings b JOIN vg_services s ON s.id=b.service_id ORDER BY b.created_at DESC LIMIT 500`),
  rows(db,`SELECT o.*,(SELECT state FROM vg_payments WHERE order_id=o.id) AS payment_state,o.pickup_date::text AS pickup_date,COALESCE((SELECT json_agg(json_build_object('id',i.product_id,'name',i.product_name,'quantity',i.quantity,'price_cents',i.price_cents) ORDER BY i.product_id) FROM vg_order_items i WHERE i.order_id=o.id),'[]'::json) AS items FROM vg_orders o ORDER BY o.created_at DESC LIMIT 500`),
  rows(db,'SELECT * FROM vg_products ORDER BY category,id'),rows(db,'SELECT * FROM vg_services ORDER BY id'),rows(db,'SELECT * FROM vg_resources ORDER BY id'),
  rows(db,'SELECT *,entry_date::text AS entry_date FROM vg_finance f ORDER BY f.entry_date DESC,f.created_at DESC LIMIT 2000'),
  rows(db,'SELECT action,target,created_at FROM vg_audit ORDER BY created_at DESC LIMIT 50'),
  one(db,`SELECT (SELECT count(*)::int FROM vg_customers) AS customer_count,
    (SELECT count(*)::int FROM vg_bookings WHERE status='pending') AS pending_bookings,
    (SELECT count(*)::int FROM vg_orders WHERE status='pending') AS pending_orders,
    (SELECT COALESCE(sum(total_cents),0)::text FROM vg_bookings WHERE status='confirmed') AS confirmed_bookings_cents,
    (SELECT COALESCE(sum(total_cents+COALESCE(shipping_cents,0)),0)::text FROM vg_orders WHERE status='confirmed') AS confirmed_orders_cents`)
 ]);
 const meetings=await rows(db,'SELECT id,town,meeting_day::text,notes,followup FROM vg_meetings ORDER BY meeting_day DESC,created_at DESC');
 return {towns,meetings,purchases,sourcing,customers,bookings,orders,products,services,resources,finance,auditLog,summary,financeCategories,project};
}

import {towns} from './meetings.js';
export async function addMeeting(db,b){
 const town=slug(b.town);
 if(!Object.hasOwn(towns,town))bad('Välj kommun.');
 const id=newId(),when=day(b.meeting_day),notes=text(b.notes,'Notes',{min:1,max:2400}),follow=text(b.followup,'Next step',{max:500});
 return transaction(db,async c=>{
  await c.query('INSERT INTO vg_meetings(id,town,meeting_day,notes,followup) VALUES($1,$2,$3,$4,$5)',[id,town,when,notes,follow]);
  await audit(c,'meeting-added',id);
  return {id};
 });
}


// A supplier allocation is separate from both physical shops. No estimate is eligible.
export async function setInstant(db,b){
 const id=slug(b.id,'Product');
 return transaction(db,async c=>{
  const p=await one(c,'SELECT * FROM vg_products WHERE id=$1 FOR UPDATE',[id]);
  if(!p)missing();
  if((p.instant?.revision??null)!==b.revision)conflict('Ladda om produkten först.');
  let rule=null;
  if(!b.disable){
   const deal=await one(c,'SELECT * FROM vg_purchasing WHERE product_id=$1 FOR UPDATE',[id]);
   if(!p.active||!retailById[id]||retailById[id].wine||!deal?.supplier?.trim()||deal.stage!=='agreed'||!deal.cost_cents||deal.vat_bp==null||deal.supplier!==b.supplier)
    conflict('Kontrollera aktiv vara, avtal, leverantör, inköp och moms. Vin är spärrat.');
   if(b.checked!==true||!euCountries.includes(b.country)||!/^([A-Z0-9-]{1,12})?$/.test(b.prefix??''))bad('Kontrollera land, postnummerområde och lagerbekräftelse.');
   const hours=integer(b.hours,'Giltighet',1,720);
   rule={revision:newId(),supplier:deal.supplier,price:p.price_cents,country:b.country,prefix:b.prefix||'',
    remaining:integer(b.remaining,'Reserverat saldo',1,100000),expires:new Date(Date.now()+hours*3600000).toISOString(),
    reference:text(b.reference,'Avtalsreferens',{min:2,max:200}),shipping:integer(b.shipping,'Frakt',0,1000000),
    cost:integer(b.cost,'Kostnad',0,1000000),extra:integer(b.extra,'Övrigt',0,1000000),vat:integer(b.vat,'Moms',0,10000)};
   const net=p.price_cents*10000/(10000+deal.vat_bp)+rule.shipping*10000/(10000+rule.vat);
   if(!net||deal.cost_cents+deal.extra_cents+rule.cost+rule.extra+Math.ceil((p.price_cents+rule.shipping)*44/1000)+35>net*.65+1e-7)
    conflict('Under 35 % marginal efter frakt och PayPal.');
  }
  await c.query('UPDATE vg_products SET instant=$2 WHERE id=$1',[id,rule]);
  await audit(c,rule?'checkout:enable':'checkout:disable',id);
  return {ok:true};
 });
}
export async function reserveInstant(c,{id,delivery,desired,total,available,requestedPrices},body){
 if(delivery?.payment!=='paypal')conflict('PayPal shipping required.');
 const items=await rows(c,'SELECT * FROM vg_products WHERE id=ANY($1::text[]) ORDER BY id FOR UPDATE',[[...desired.keys()]]);
 const deals=await rows(c,'SELECT * FROM vg_purchasing WHERE product_id=ANY($1::text[]) ORDER BY product_id FOR UPDATE',[[...desired.keys()]]);
 let shipping=0,cost=0,extra=0,vat,expires=Date.now()+3600000;
 const allocations=[];
 if(items.length!==available.length)conflict('Product changed.');
 for(const p of items){
  const r=p.instant,q=desired.get(p.id),d=deals.find(x=>x.product_id===p.id);
  if(!p.active||!retailById[p.id]||retailById[p.id].wine||!r||r.remaining<q||r.price!==p.price_cents||requestedPrices.get(p.id)!==r.price||
    !d||d.stage!=='agreed'||d.supplier!==r.supplier||!d.cost_cents||d.vat_bp==null||r.country!==delivery.country||
    !delivery.postcode.replaceAll(' ','').toUpperCase().startsWith(r.prefix)||Date.parse(r.expires)<=Date.now()||
    (vat!==undefined&&vat!==r.vat)||body.items.find(x=>x.product_id===p.id)?.revision!==r.revision)conflict('Offer changed.');
  vat=r.vat;shipping+=q*r.shipping;cost+=q*r.cost;extra+=q*r.extra;expires=Math.min(expires,Date.parse(r.expires));
  allocations.push({site:'supplier',supplier:r.supplier,product_id:p.id,quantity:q,reference:r.reference});
  await c.query('UPDATE vg_products SET instant=$2 WHERE id=$1',[p.id,{...r,remaining:r.remaining-q,revision:newId()}]);
 }
 if(body.amount!==total+shipping||shipping>1000000||expires<Date.now()+300000)conflict('Total or validity changed.');
 await c.query("UPDATE vg_orders SET status='confirmed',shipping_cents=$2,allocations=$3,updated_at=now() WHERE id=$1",[id,shipping,JSON.stringify(allocations)]);
 await audit(c,'order:instant',id);
 return {id,amount:total+shipping,shipping_cost:cost,shipping_vat:vat,fee:extra,expires:new Date(expires)};
}
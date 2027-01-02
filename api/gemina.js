import {recordTraffic,trafficReport} from '../server/traffic.js';
import * as live from '../server/paypal-live.js';
import {sandbox,sandboxStatus} from '../server/paypal.js';
import {bookingMail,status as automation,events,setup,sendLink,wiseHook} from '../server/automation.js';
import {payments,instruction,token} from '../server/payments.js';
import {fundingPlans,importFunding} from '../server/funding.js';
import {supplierMail,dropBoard,saveDrop,dashboard,dispatch,answer,closeRequest} from '../server/rfq.js';
import {meeting,archive} from '../server/meetings.js';

import {database,hasDatabase} from '../server/database.js';
import {publicServices,products} from '../server/catalog.js';
import {HttpError,destination} from '../server/validation.js';
import {getConfig,assertOrigin,rateLimit,login,session,logout} from '../server/auth.js';
import * as store from '../server/store.js';

const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
async function body(req,limit=20000){
 if(!(req.headers.get('content-type')||'').includes('application/json'))throw new HttpError(415,'Use application/json.');
 if(Number(req.headers.get('content-length')||0)>limit)throw new HttpError(413,'Request is too large.');
 const raw=await req.text();if(raw.length>limit)throw new HttpError(413,'Request is too large.');
 try{const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid');return v;}catch{throw new HttpError(400,'Invalid request body.');}
}
const mutations={
 'meeting-add':store.addMeeting,
 'booking-status':store.setBookingStatus,'booking-quote':store.quoteBooking,'shipping-quote':store.quoteShipping,'order-status':store.setOrderStatus,'customer-save':store.saveCustomer,
 'purchase-save':store.savePurchase,'instant-save':store.setInstant,'product-save':store.saveProduct,'service-save':store.saveService,'capacity-save':store.saveCapacity,
 'finance-add':store.addFinance,'finance-delete':store.deleteFinance
};
export function makeHandler({getDb=database,configured=hasDatabase,env=process.env,transport=fetch}={}){
 return async function handle(req){
  try{
   const action=new URL(req.url).searchParams.get('action')||'health';const method=req.method.toUpperCase();const cfg=getConfig(env);
   if(method==='GET'&&action==='health'){
    if(!configured())return json({ready:false,adminConfigured:cfg.configured});
    await getDb();return json({ready:true,adminConfigured:cfg.configured});
   }
   if(method==='GET'&&action==='catalog'){
    const dest=destination(new URL(req.url).searchParams.get('destination'));
    if(!configured())return json({ready:false,destination:dest,services:publicServices.map(({resource,...s})=>s),products});
    const db=await getDb();return json({ready:cfg.configured,paypalLive:await live.enabled(db,cfg),...await store.getCatalog(db,dest)});
   }
   if(!['POST','GET'].includes(method))throw new HttpError(405,'Method not allowed.');
   if(method==='POST'&&action==='wise-notify')return json(await wiseHook(req,getDb,cfg,env,transport));
   if(method==='POST'&&action==='paypal-notify')return json(await live.notify(await getDb(),req,await body(req,131072),cfg,transport));
   if(method==='POST')assertOrigin(req);
   // Never fall back to local storage, fake save, or a default admin password.
   if(!configured())throw new HttpError(503,'Database setup is pending. No information has been saved.');
   const db=await getDb();
   if(method==='POST'&&action==='traffic'){
    const data=await body(req,512);
    if(!cfg.configured)throw new HttpError(503,'Unavailable');
    await rateLimit(db,req,cfg,'traffic',120,1);
    return json(await recordTraffic(db,data));
   }
   if(['booking','order'].includes(action)&&!cfg.configured)throw new HttpError(503,'Booking and order requests are not yet open. No information has been saved.');
   if(method==='POST'&&action==='booking'){const data=await body(req);await rateLimit(db,req,cfg,'request',12);
    const {notification,...booking}=await store.createBooking(db,data);
    if(notification)booking.emailAccepted=await bookingMail(db,cfg,env,transport,booking.ref,notification);
    return json(booking,201);
   }
   if(method==='POST'&&action==='order'){const data=await body(req);await rateLimit(db,req,cfg,'request',12);
    const result=await store.createOrder(db,data,async(c,order)=>{
     const a=await automation(c,cfg,env);
     if(!a.live)throw new HttpError(409,'PayPal unavailable.');
     const bill=await store.reserveInstant(c,order,data);
     await payments(db,{...bill,op:'issue',provider:'paypal',checkout:true,checked:true},cfg,env,c);
     const p=(await c.query("UPDATE vg_payments SET expires=$2,mail_state=$3 WHERE order_id=$1 RETURNING id",[order.id,bill.expires,a.from?'queued':null])).rows[0];
     return {...order.added,status:'confirmed',pay:token(cfg.secret,p.id),queued:a.from?p.id:null};
    });
    const {queued,...response}=result;
    if(queued)try{await sendLink(db,queued,cfg,env,transport)}catch{/* Payment remains accessible in admin. */}
    return json(response,201);
   }
   if(method==='POST'&&action==='login'){const result=await login(db,req,cfg,await body(req));return json({ok:true,email:result.email},200,{'Set-Cookie':result.cookie});}
   if(method==='POST'&&action==='logout')return json({ok:true},200,{'Set-Cookie':await logout(db,req)});
   if(method==='POST'&&action==='rfq-response'&&cfg.configured){
    await rateLimit(db,req,cfg,'supplier',60);
    return json(await answer(db,await body(req),cfg.secret));
   }
   if(method==='POST'&&action==='payment-view'){
    await rateLimit(db,req,cfg,'pay-view',60);
    return json(await instruction(db,await body(req,1024),cfg));
   }
   if(method==='POST'&&['paypal-start','paypal-return'].includes(action)){
    await rateLimit(db,req,cfg,'paypal-public',40);
    return json(await (action==='paypal-start'?live.start:live.sync)(db,await body(req,1024),cfg,transport));
   }
   const current=await session(db,req,cfg);
   if(method==='GET'&&action==='traffic')return json(await trafficReport(db,new URL(req.url).searchParams.get("from")));
   if(method==='POST'&&action==='paypal-live'){
    await rateLimit(db,req,cfg,'paypal-live',10);
    return json(await live.connect(db,await body(req,2048),cfg,transport));
   }
   if(method==='POST'&&action==='paypal-sync')return json(await live.sync(db,await body(req,1024),cfg,transport,true));
   if(action==='paypal-test'&&method==='POST'){
    await rateLimit(db,req,cfg,'paypal-test',20);
    return json(await sandbox(db,cfg,await body(req,2048),transport));
   }
   if(action==='automation'&&method==='POST'){
    const b=await body(req,2048);
    await rateLimit(db,req,cfg,'automation',b.kind==='review'?100:8);
    return json(await setup(db,b,cfg));
   }
   if(action==='send-link'&&method==='POST'){
    await rateLimit(db,req,cfg,'send-link',50);
    return json(await sendLink(db,(await body(req)).payment,cfg,env,transport));
   }
   if(method==='POST'&&action==='order-status'){
    const b=await body(req);
    const result=await store.setOrderStatus(db,b,async(c,o)=>{
     const a=await automation(c,cfg,env);
     if((!a.account&&!a.live)||!a.from)return {ok:true,notice:'Ordern är bekräftad. Skapa och dela betalningslänken manuellt under Betalningar.'};
     if(!b.billing)throw new HttpError(409,'Uppdatera ordervyn och fyll i kostnaderna för automatisk betalningslänk.');
     await payments(db,{...b.billing,id:o.id,op:'issue',checkout:b.billing.checkout===true,provider:b.billing.checkout===true?'paypal':'wise'},cfg,env,c);
     const row=(await c.query("UPDATE vg_payments SET mail_state='queued' WHERE order_id=$1 RETURNING id",[o.id])).rows[0];
     return {ok:true,queued:row.id};
    });
    if(result.queued){
     try{return json(await sendLink(db,result.queued,cfg,env,transport))}
     catch{return json({ok:true,notice:'Ordern är bekräftad. Kontrollera mejlstatus under Betalningar.'})}
    }
    return json(result);
   }
   if(action==='payments'){
    if(method==='GET')return json({sandbox:await sandboxStatus(db,cfg),...await payments(db,null,cfg,env),automation:await automation(db,cfg,env),events:await events(db)});
    const b=method==='POST'?await body(req,4096):null;
    if(b&&['bank','disable'].includes(b.op))await rateLimit(db,req,cfg,'bank',8);
    return json(await payments(db,b,cfg,env));
   }
   if(action==='supplier-mail')return json(await supplierMail(db,method==='POST'?await body(req,64000):null));
   if(action==='dropshipping'&&method==='GET')return json(await dropBoard(db));
   if(action==='dropshipping'&&method==='POST')return json(await saveDrop(db,await body(req)),201);
   if(action==='funding'&&method==='GET'){const plans=await fundingPlans(db);return json({plan:plans.priego,plans});}
   if(action==='funding'&&method==='POST')return json(await importFunding(db,await body(req,48000)),201);
   if(method==='GET'&&action==='rfq')return json(await dashboard(db,env));
   if(method==='POST'&&action==='rfq-send'){
    await rateLimit(db,req,cfg,'rfq-send',90);
    return json(await dispatch(db,await body(req),env,cfg,transport));
   }
   if(method==='POST'&&action==='rfq-record')return json(await answer(db,await body(req)));
   if(method==='POST'&&action==='rfq-close')return json(await closeRequest(db,await body(req)));
   if(method==='GET'&&action==='meeting')return meeting(new URL(req.url));
   if(method==='GET'&&action==='archive')return await archive(new URL(req.url).searchParams.get('file'));
   if(method==='GET'&&action==='session')return json({email:current.email});
   if(method==='GET'&&action==='admin')return json({...await store.adminData(db),automation:await automation(db,cfg,env)});
   if(method==='POST'&&Object.hasOwn(mutations,action))return json(await mutations[action](db,await body(req)));
   throw new HttpError(404,'Unknown action.');
  }catch(e){
   if(e instanceof HttpError)return json({error:e.message},e.status);
   // No request bodies, customer records, database URL or secrets in logs or responses.
   console.error('Villa Gemina request failed',e?.code||e?.name||'unknown');
   return json({error:'The service is temporarily unavailable. Please try again.'},503);
  }
 };
}
export default {fetch:makeHandler()};

import {HttpError} from './validation.js';
const ready=new WeakMap();
async function init(db){
 if(!ready.has(db))ready.set(db,db.query(`CREATE TABLE IF NOT EXISTS vg_traffic_daily(
 day date NOT NULL, channel text NOT NULL, campaign text NOT NULL, event text NOT NULL,
 hits bigint NOT NULL DEFAULT 1, PRIMARY KEY(day,channel,campaign,event))`).catch(e=>{ready.delete(db);throw e}));
 await ready.get(db);
}
export async function recordTraffic(db,input){
 const {channel,campaign,event}=input||{};
 if(!['facebook','instagram','pinterest','youtube','google','newsletter','direct','internal','other'].includes(channel)||
 !['index','shop','catalog','journal','preview','product','other','cart','request'].includes(event)||
 typeof campaign!=='string'||! /^(?:-|[a-z][a-z0-9_]{0,35})$/.test(campaign))throw new HttpError(400,'Invalid event');
 await init(db);
 await db.query(`INSERT INTO vg_traffic_daily(day,channel,campaign,event) VALUES ((now() at time zone 'UTC')::date,$1,$2,$3)
 ON CONFLICT(day,channel,campaign,event) DO UPDATE SET hits=vg_traffic_daily.hits+1`,[channel,campaign,event]);
 return {ok:true};
}
export async function trafficReport(db,from=null){
 if(from&&(!/^\d{4}-\d\d-\d\d$/.test(from)||!Number.isFinite(Date.parse(from))||new Date(from).toISOString().slice(0,10)!==from||from<'2000-01-01'))throw new HttpError(400,'Invalid date');
 const args=[from||null];
 await init(db);
 const {rows}=await db.query(`SELECT channel,campaign,event,sum(hits)::int AS hits FROM vg_traffic_daily
 WHERE day >= greatest((now() at time zone 'UTC')::date - 29,$1::date) GROUP BY channel,campaign,event ORDER BY channel,campaign`,args);
 const sales=await db.query(`SELECT o.traffic_source AS channel,o.traffic_campaign AS campaign,
 count(*)::int AS submitted, count(*) FILTER(WHERE p.state='paid')::int AS paid,
 coalesce(sum(p.amount) FILTER(WHERE p.state='paid'),0)::bigint AS cents,
 count(*) FILTER(WHERE p.state='refunded')::int AS refunded
 FROM vg_orders o LEFT JOIN vg_payments p ON p.order_id=o.id
 WHERE o.traffic_campaign IS NOT NULL AND o.created_at >= (greatest((now() at time zone 'UTC')::date - 29,$1::date)::timestamp AT TIME ZONE 'UTC')
 GROUP BY o.traffic_source,o.traffic_campaign`,args);
 return {rows,sales:sales.rows};
}
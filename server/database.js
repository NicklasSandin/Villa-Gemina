import {reprice} from './reprice.js';
import pg from 'pg';
import { schema } from './schema.js';
import { resources, services, products, publicServices } from './catalog.js';
import { HttpError } from './validation.js';

let pool;
let ready;
export const hasDatabase=()=>Boolean(process.env.DATABASE_URL||process.env.POSTGRES_URL);
function getPool(){
 if(!hasDatabase())throw new HttpError(503,'Database setup is pending. No information has been saved.');
 if(!pool)pool=new pg.Pool({connectionString:process.env.DATABASE_URL||process.env.POSTGRES_URL,max:3,connectionTimeoutMillis:8000,idleTimeoutMillis:10000,statement_timeout:12000});
 return pool;
}
// Check the schema and seed revisions before repeating DDL on a cold start.
// Product availability, names and prices are still read live for every request.
const revision=JSON.stringify(schema);
const steps=['catalog-v1','destinations-v2','culinary-retail-v3','eu-shop-v6','margin35-v3'];
export async function ensureSetup(db){
 try{
  const {rows}=await db.query(`SELECT 1 FROM vg_setup WHERE key='schema-revision' AND value=$1
   AND (SELECT COUNT(*) FROM vg_setup WHERE key=ANY($2::text[]))=$3`,[revision,steps,steps.length]);
  if(rows.length)return;
 }catch(error){
  if(error.code!=='42P01')throw error; // First run without the setup table.
 }
 await initialize(db);
}
export async function initialize(db){
 const client=await db.connect();
 try{
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(78421001)');
  for(const sql of schema)await client.query(sql);
  const marker=await client.query("SELECT value FROM vg_setup WHERE key='catalog-v1'");
  if(!marker.rows.length){
   for(const row of resources)await client.query('INSERT INTO vg_resources(id,name,capacity) VALUES($1,$2,$3) ON CONFLICT(id) DO NOTHING',row);
   for(const s of services)await client.query('INSERT INTO vg_services(id,name_en,name_es,name_sv,price_cents,unit,resource,max_guests,nights) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(id) DO NOTHING',[s.id,s.name_en,s.name_es,s.name_sv,s.price_cents,s.unit,s.resource,s.max_guests,s.nights]);
   for(const p of products)await client.query('INSERT INTO vg_products(id,name_en,name_es,name_sv,category,price_cents,stock,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(id) DO NOTHING',[p.id,p.name_en,p.name_es,p.name_sv,p.category,p.price_cents,p.stock,p.active]);
   await client.query("INSERT INTO vg_setup(key,value) VALUES('catalog-v1','1') ON CONFLICT DO NOTHING");
  }
  // The second destination is additive. Existing data retains Priego as its default;
  // prices remain shared, while each location has independent capacity and stock.
  const v2=await client.query("SELECT value FROM vg_setup WHERE key='destinations-v2'");
  if(!v2.rows.length){
   for(const row of resources.filter(r=>r[0]!=='castrum')){
    await client.query('INSERT INTO vg_resources(id,name,capacity) VALUES($1,$2,$3) ON CONFLICT(id) DO NOTHING',row);
    await client.query('INSERT INTO vg_resources(id,name,capacity) VALUES($1,$2,$3) ON CONFLICT(id) DO NOTHING',['caravaca-'+row[0],row[1],row[2]]);
   }
   for(const s of publicServices)await client.query('INSERT INTO vg_services(id,name_en,name_es,name_sv,price_cents,unit,resource,max_guests,nights) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(id) DO NOTHING',[s.id,s.name_en,s.name_es,s.name_sv,s.price_cents,s.unit,s.resource,s.max_guests,s.nights]);
   await client.query("UPDATE vg_services SET active=false WHERE id LIKE 'castrum-%'");
   await client.query("INSERT INTO vg_setup(key,value) VALUES('destinations-v2','1')");
  }
  // Add retail SKUs on existing installations without overwriting stock, prices or admin edits.
  const v3=await client.query("SELECT value FROM vg_setup WHERE key='culinary-retail-v3'");
  if(!v3.rows.length){
   for(const p of products)await client.query('INSERT INTO vg_products(id,name_en,name_es,name_sv,category,price_cents,stock,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(id) DO NOTHING',[p.id,p.name_en,p.name_es,p.name_sv,p.category,p.price_cents,p.stock,p.active]);
   await client.query("INSERT INTO vg_setup(key,value) VALUES('culinary-retail-v3','1')");
  }
  const v4=await client.query("SELECT value FROM vg_setup WHERE key='eu-shop-v6'");
  if(!v4.rows.length){
   await client.query(`INSERT INTO vg_products(id,name_en,name_es,name_sv,category,price_cents,active)
    SELECT id,name_en,name_es,name_sv,category,price_cents,active FROM jsonb_to_recordset($1::jsonb)
    AS x(id text,name_en text,name_es text,name_sv text,category text,price_cents int,active boolean) ON CONFLICT(id) DO NOTHING`,[JSON.stringify(products)]);
   await client.query("INSERT INTO vg_setup(key,value) VALUES('eu-shop-v6','1')");
  }
  await reprice(client);
  await client.query("INSERT INTO vg_setup(key,value) VALUES('schema-revision',$1) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value",[revision]);
  await client.query('COMMIT');
 }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
}
export async function database(){
 const p=getPool();if(!ready)ready=ensureSetup(p).catch(e=>{ready=null;throw e;});await ready;return p;
}
export async function transaction(db,fn){
 const c=await db.connect();try{await c.query('BEGIN');const result=await fn(c);await c.query('COMMIT');return result;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
}


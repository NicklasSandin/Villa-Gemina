import {HttpError} from './validation.js';

function validate(value){
 const str=x=>typeof x==='string';
 const web=x=>str(x)&&/^https:\/\/[^\s]+$/.test(x);
 const validGrid=g=>Array.isArray(g)&&g.length>0&&g.every(row=>Array.isArray(row)&&row.length===g[0].length&&row.every(cell=>str(cell)||Number.isFinite(cell)));
 const block=b=>Array.isArray(b)&&str(b[0])&&str(b[1])&&(b.length===2||validGrid(b[2]));
 const section=s=>Array.isArray(s)&&str(s[0])&&Array.isArray(s[1])&&s[1].every(block);
 const contact=c=>Array.isArray(c)&&c.length===5&&c.every(str)&&/^(?:\d{9}(?: \d{9})*)?$/.test(c[1])&&/^[\w.@+-]*$/.test(c[2])&&web(c[3]);
 if(!str(value.subject)||!str(value.letter)||!Array.isArray(value.sections)||!value.sections.length||
   !value.sections.every(section)||!Array.isArray(value.contacts)||!value.contacts.length||!value.contacts.every(contact))
  throw new HttpError(400,'Kontrollera att du valt rätt finansieringsfil.');
}

// Keep the original single-row table untouched, including its CHECK(id=1).
const prepare=async db=>{
 await db.query('CREATE TABLE IF NOT EXISTS vg_funding_plan (id integer PRIMARY KEY CHECK(id=1), plan jsonb NOT NULL)');
 await db.query('CREATE TABLE IF NOT EXISTS vg_funding_caravaca (id integer PRIMARY KEY CHECK(id=1), plan jsonb NOT NULL)');
};

export async function fundingPlans(db){
 await prepare(db);
 const {rows}=await db.query('SELECT (SELECT plan FROM vg_funding_plan WHERE id=1) AS priego, (SELECT plan FROM vg_funding_caravaca WHERE id=1) AS caravaca');
 return rows[0];
}

export async function importFunding(db,input){
 const bundle=input.format==='villa-gemina-funding-v2';
 const priego=bundle?input.priego:input;
 const caravaca=bundle?input.caravaca:null;
 if(!priego || (priego.destination && priego.destination!=='priego') ||
   (bundle && (priego.destination!=='priego'||caravaca?.destination!=='caravaca')))
  throw new HttpError(400,'Kontrollera destinationerna i filen.');
 validate(priego);
 if(bundle)validate(caravaca);
 await prepare(db);
 // One atomic statement, also when an earlier import already exists.
 const {rows}=await db.query(`WITH p AS (
   INSERT INTO vg_funding_plan(id,plan) VALUES(1,$1::jsonb) ON CONFLICT DO NOTHING RETURNING id
 ), c AS (
   INSERT INTO vg_funding_caravaca(id,plan) SELECT 1,$2::jsonb WHERE $2::jsonb IS NOT NULL ON CONFLICT DO NOTHING RETURNING id
 ) SELECT EXISTS(SELECT 1 FROM p) AS priego, EXISTS(SELECT 1 FROM c) AS caravaca`,
 [JSON.stringify(priego),bundle?JSON.stringify(caravaca):null]);
 const added=rows[0];
 if(!added.priego&&!added.caravaca)throw new HttpError(409,'Underlaget finns redan. Inget skrevs över. Uppdatera sidan.');
 return {ok:true,added};
}

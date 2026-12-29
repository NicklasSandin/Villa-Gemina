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

export async function fundingPlan(db,input){
 if(input)validate(input);
 await db.query('CREATE TABLE IF NOT EXISTS vg_funding_plan (id integer PRIMARY KEY CHECK(id=1), plan jsonb NOT NULL)');
 if(input){
  const result=await db.query('INSERT INTO vg_funding_plan(id,plan) VALUES (1,$1::jsonb) ON CONFLICT DO NOTHING RETURNING id',[JSON.stringify(input)]);
  if(!result.rows.length)throw new HttpError(409,'Det finns redan en plan. Uppdatera sidan.');
  return {ok:true};
 }
 const {rows}=await db.query('SELECT plan FROM vg_funding_plan WHERE id=1');
 return rows[0]?.plan||null;
}

import {floor35} from '../data/pricing.js';
import {estimates} from './estimates.js';
import {products} from './catalog.js';

// Only replace previous list prices. Keep custom prices unless below the floor.
const previous = {
  "priego-turrolate": 650,
  "gift": 2500,
  "almonds": 650,
  "pilgrim-box": 1600,
  "priego-orange-oil-cake": 650,
  "caravaca-alfajor": 650,
  "caravaca-chorizo": 850,
  "caravaca-almonds": 750,
  "caravaca-heritage-box": 2900,
  "priego-black-olive": 550,
  "priego-almond": 650,
  "caravaca-wine-cheese": 1090,
  "caravaca-anise": 490,
  "greek-thyme": 1290,
  "oil": 1500,
  "cheese": 800,
  "ham": 900,
  "saffron": 750,
  "panis-gemina": 350,
  "panis-olivarum": 450,
  "panis-legionis": 300,
  "panis-mellitus": 500,
  "panis-artolaganus": 400,
  "honey": 850,
  "olives": 450,
  "herb-mix": 450,
  "priego-oil": 1850,
  "priego-membrillo": 550,
  "priego-rute-sweets": 850,
  "caravaca-rice": 650,
  "caravaca-yemas": 800,
  "priego-hojiblanca": 1150,
  "priego-vinegar": 790,
  "priego-palillos": 480,
  "priego-pinonate": 620,
  "priego-mostachos": 590,
  "priego-fig-loaf": 720,
  "priego-orange": 540,
  "priego-quince-jam": 580,
  "priego-rosemary": 850,
  "priego-chickpeas": 440,
  "priego-lomo": 940,
  "priego-sheep": 1020,
  "caravaca-paprika": 390,
  "caravaca-nora": 460,
  "caravaca-nora-paste": 540,
  "caravaca-bomba": 690,
  "caravaca-peach": 680,
  "caravaca-apricot": 550,
  "caravaca-lemon": 520,
  "caravaca-capers": 450,
  "caravaca-caperberries": 490,
  "caravaca-artichokes": 790,
  "caravaca-peppers": 590,
  "caravaca-tomato": 520,
  "caravaca-pisto": 650,
  "caravaca-thyme": 840,
  "caravaca-wine-1": 1490,
  "caravaca-wine-2": 1990,
  "caravaca-wine-3": 1290,
  "caravaca-wine-4": 1390,
  "caravaca-wine-5": 1590,
  "caravaca-wine-6": 1790,
  "caravaca-wine-7": 1190,
  "caravaca-wine-8": 2190,
  "priego-wine-9": 1190,
  "priego-wine-10": 1590,
  "priego-wine-11": 1450,
  "priego-wine-12": 2390,
  "priego-wine-13": 2490,
  "priego-wine-14": 3290,
  "priego-wine-15": 2250,
  "priego-wine-16": 1890,
  "caravaca-cordiales": 1290,
  "priego-milflores": 1790,
  "priego-romero": 1190,
  "priego-torta": 2490,
};
export async function reprice(client){
 const marker='margin35-v3';
 const done=await client.query('SELECT value FROM vg_setup WHERE key=$1',[marker]);
 if(done.rows.length)return;
 const v1=await client.query("SELECT value FROM vg_setup WHERE key='margin35-v1'");
 const v2=await client.query("SELECT value FROM vg_setup WHERE key='margin35-v2'");
 const baseline=v2.rows.length?secondList:v1.rows.length?{...secondList,...lastList}:previous;
 const {rows}=await client.query(`SELECT p.id,p.price_cents,b.cost_cents,b.extra_cents,b.vat_bp
   FROM vg_products p LEFT JOIN vg_purchasing b ON b.product_id=p.id`);
 const current=new Map(rows.map(row=>[row.id,row]));
 const updates=[];
 for(const product of products){
  const {id,price_cents}=product,row=current.get(id),e=estimates[id];
  if(!row||!e) continue;
  const minimum=floor35(row.cost_cents??e.cents,row.extra_cents??e.extra,row.vat_bp??e.vat*100);
  const target=Math.max(minimum,row.price_cents===baseline[id]?price_cents:row.price_cents);
  if(target!==row.price_cents) updates.push({id,price:target});
 }
 if(updates.length)await client.query(`UPDATE vg_products p SET price_cents=u.price
  FROM jsonb_to_recordset($1::jsonb) AS u(id text,price int) WHERE p.id=u.id`,[JSON.stringify(updates)]);
 await client.query("INSERT INTO vg_setup(key,value) VALUES($1,'1')",[marker]);
}

// Prior production list, to distinguish operator edits from catalogue prices.
const lastList = {
  "ham": 650,
  "saffron": 525,
  "panis-aureus": 600,
  "honey": 695,
  "olives": 345,
  "almonds": 465,
  "herb-mix": 350,
  "priego-pestinos": 550,
  "priego-orange-oil-cake": 585,
  "priego-turrolate": 415,
  "priego-goat-cheese": 950,
  "priego-membrillo": 395,
  "priego-rute-sweets": 645,
  "caravaca-alfajor": 495,
  "caravaca-rice": 545,
  "caravaca-chorizo": 645,
  "caravaca-heritage-box": 2395,
  "priego-picudo": 1250,
  "priego-green-olive": 490,
  "priego-pinonate": 640,
  "priego-fig-loaf": 435,
  "priego-quince-jam": 425,
  "priego-rosemary": 885,
  "priego-chickpeas": 345,
  "priego-lomo": 755,
  "priego-sheep": 695,
  "caravaca-paprika": 450,
  "caravaca-nora": 495,
  "caravaca-nora-paste": 415,
  "caravaca-bomba": 875,
  "caravaca-peach": 525,
  "caravaca-apricot": 535,
  "caravaca-capers": 345,
  "caravaca-caperberries": 350,
  "caravaca-peppers": 425,
  "caravaca-tomato": 365,
  "caravaca-pisto": 395,
  "caravaca-wine-cheese": 875,
  "caravaca-thyme": 645,
  "caravaca-anise": 395,
  "caravaca-wine-1": 995,
  "caravaca-wine-2": 1750,
  "caravaca-wine-4": 1010,
  "caravaca-wine-5": 1095,
  "caravaca-wine-6": 1430,
  "caravaca-wine-7": 1095,
  "caravaca-wine-8": 2230,
  "priego-wine-9": 1165,
  "priego-wine-11": 1295,
  "priego-wine-12": 2845,
  "priego-wine-15": 1480,
  "greek-thyme": 995,
  "caravaca-cacahuete": 1190,
  "caravaca-magdalenas": 490,
  "caravaca-cabello": 1050,
  "caravaca-pelado": 490,
  "caravaca-romana": 690,
  "priego-sin-azucar": 450,
  "priego-porciones": 550,
  "priego-vinagre-px": 1290,
};

const secondList = {
  "panis-artolaganus": 425,
  "honey": 450,
  "priego-oil": 1600,
  "priego-hojiblanca": 915,
  "caravaca-wine-1": 965,
  "caravaca-wine-2": 1735,
  "caravaca-wine-3": 930,
  "caravaca-wine-5": 1080,
  "caravaca-wine-7": 1080,
  "priego-wine-9": 1160,
  "priego-porciones": 530,
  "priego-milflores": 1840
};

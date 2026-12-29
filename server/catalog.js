import {extraProducts} from '../data/retail.js';
// Initial trial-price catalogue. Inventory and operational availability are not assumed.
export const services = [
  {id:'villa',name_en:'Villa Gemina · 4 days / 3 nights',name_es:'Villa Gemina · 4 días / 3 noches',name_sv:'Villa Gemina · 4 dagar / 3 nätter',price_cents:47500,unit:'package',resource:'villa',max_guests:10,nights:3},
  {id:'pilgrim',name_en:'Pilgrim · own tent',name_es:'Peregrino · tienda propia',name_sv:'Pilgrim · eget tält',price_cents:1000,unit:'night',resource:'own-camp',max_guests:1,nights:0},
  {id:'cyclist',name_en:'Cyclist · own tent',name_es:'Ciclista · tienda propia',name_sv:'Cyklist · eget tält',price_cents:1200,unit:'night',resource:'own-camp',max_guests:1,nights:0},
  {id:'motorbike',name_en:'Motorcyclist · own tent',name_es:'Motorista · tienda propia',name_sv:'Motorcyklist · eget tält',price_cents:1600,unit:'night',resource:'own-camp',max_guests:1,nights:0},
  {id:'own-two',name_en:'Two guests · own tent',name_es:'Dos personas · tienda propia',name_sv:'Två gäster · eget tält',price_cents:2200,unit:'night',resource:'own-camp',max_guests:2,nights:0},
  {id:'rental-one',name_en:'Ready-to-use tent · one guest',name_es:'Tienda preparada · una persona',name_sv:'Färdigt tält · en gäst',price_cents:2500,unit:'night',resource:'rental-camp',max_guests:1,nights:0},
  {id:'rental-two',name_en:'Ready-to-use tent · two guests',name_es:'Tienda preparada · dos personas',name_sv:'Färdigt tält · två gäster',price_cents:3500,unit:'night',resource:'rental-camp',max_guests:2,nights:0},
  {id:'dinner',name_en:'Historical dinner',name_es:'Cena histórica',name_sv:'Historisk middag',price_cents:5500,unit:'person',resource:'dining',max_guests:10,nights:1},
  {id:'cooking',name_en:'Cooking class',name_es:'Curso de cocina',name_sv:'Matlagningskurs',price_cents:7500,unit:'person',resource:'cooking',max_guests:10,nights:1},
  {id:'bread-class',name_en:'Bread workshop',name_es:'Taller de pan',name_sv:'Brödkurs',price_cents:2500,unit:'person',resource:'bread-class',max_guests:10,nights:1},
  {id:'motor-tour',name_en:'Motorcycle tour · own motorcycle (quote on request)',name_es:'Ruta en moto · moto propia (presupuesto a consultar)',name_sv:'MC-tur · egen motorcykel (pris på förfrågan)',price_cents:0,unit:'person',resource:'motor-tour',max_guests:6,nights:1},
  {id:'castrum-family',name_en:'Living history · family (2 adults + 2 children)',name_es:'Historia viva · familia (2 adultos + 2 niños)',name_sv:'Levande historia · familj (2 vuxna + 2 barn)',price_cents:4500,unit:'family',resource:'castrum',max_guests:4,nights:1},
  {id:'castrum-adult',name_en:'Living history · adult',name_es:'Historia viva · adulto',name_sv:'Levande historia · vuxen',price_cents:700,unit:'person',resource:'castrum',max_guests:10,nights:1},
  {id:'castrum-junior',name_en:'Junior Legionary workshop',name_es:'Taller de legionario junior',name_sv:'Juniorlegionärsworkshop',price_cents:1500,unit:'person',resource:'castrum',max_guests:10,nights:1},
];
export const resources=[
  ['villa','Villa guest capacity (people)',10],['own-camp','Own-tent camping pitches',10],['rental-camp','Ready-to-use tent pitches',4],
  ['dining','Dinner seats',10],['cooking','Cooking class seats',10],['bread-class','Bread workshop seats',10],['castrum','Archived living-history capacity',20],['motor-tour','Motorcycle tour guests (planning cap)',6],
];
export const products = [
 ['oil','Extra virgin olive oil · 500 ml','Aceite de oliva virgen extra · 500 ml','Extra jungfruolivolja · 500 ml','Mercatus',1500],
 ['cheese','Regional cheese · 250 g','Queso regional · 250 g','Regional ost · 250 g','Mercatus',800],
 ['ham','Serrano ham · 150 g','Jamón serrano · 150 g','Serranoskinka · 150 g','Mercatus',900],
 ['saffron','Andalusian saffron · 0.5 g','Azafrán andaluz · 0,5 g','Andalusiskt saffran · 0,5 g','Mercatus',750],
 ['gift','Regional gift box','Caja regalo regional','Regional presentlåda','Mercatus',2500],
 ['panis-gemina','Panis Gemina · sourdough','Panis Gemina · masa madre','Panis Gemina · surdeg','Pistrinum',350],
 ['panis-aureus','Panis Aureus · saffron','Panis Aureus · azafrán','Panis Aureus · saffran','Pistrinum',600],
 ['panis-olivarum','Panis Olivarum · olive and rosemary','Panis Olivarum · aceituna y romero','Panis Olivarum · oliv och rosmarin','Pistrinum',450],
 ['panis-legionis','Panis Legionis · spelt and barley','Panis Legionis · espelta y cebada','Panis Legionis · dinkel och korn','Pistrinum',300],
 ['panis-mellitus','Panis Mellitus · fig, honey and walnut','Panis Mellitus · higo, miel y nuez','Panis Mellitus · fikon, honung och valnöt','Pistrinum',500],
 ['panis-artolaganus','Panis Artolaganus · olive oil bread','Panis Artolaganus · pan con aceite','Panis Artolaganus · olivoljebröd','Pistrinum',400],
].map(([id,name_en,name_es,name_sv,category,price_cents])=>({id,name_en,name_es,name_sv,category,price_cents,stock:null,active:true})).concat(extraProducts);

export const retiredService=id=>id.startsWith('castrum-');
export const publicServices=services.filter(s=>!retiredService(s.id));
export const financeCategories=['Lodging','Camping','Shop','Bakery','Experiences','Other income','Food & supplies','Staff','Rent','Utilities','Marketing','Insurance','Maintenance','Equipment','Permits','Other expense'];

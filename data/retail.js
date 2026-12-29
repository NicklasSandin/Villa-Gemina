// where controls physical assortment only. Supplier and stock are provisional.
const l=(en,es,sv)=>({en,es,sv});
const p=(id,where,category,price_cents,name,description,photo=null)=>({id,where,category,price_cents,name_en:name.en,name_es:name.es,name_sv:name.sv,description,photo,stock:null,active:true});
const bread=(id,price,name,desc)=>p(id,'both','Pistrinum',price,name,desc,'food-bread');
export const sharedBread=[
 bread('panis-gemina',350,l('Panis Gemina · sourdough','Panis Gemina · masa madre','Panis Gemina · surdeg'),l('Rustic round sourdough loaf.','Hogaza redonda de masa madre.','Rustik rund surdegslimpa.')),
 bread('panis-aureus',600,l('Panis Aureus · saffron','Panis Aureus · azafrán','Panis Aureus · saffran'),l('Golden saffron loaf.','Pan dorado con azafrán.','Gyllene saffransbröd.')),
 bread('panis-olivarum',450,l('Panis Olivarum · olive and rosemary','Panis Olivarum · aceituna y romero','Panis Olivarum · oliv och rosmarin'),l('Olive and rosemary bread.','Pan con aceitunas y romero.','Bröd med oliver och rosmarin.')),
 bread('panis-legionis',300,l('Panis Legionis · spelt and barley','Panis Legionis · espelta y cebada','Panis Legionis · dinkel och korn'),l('Hearty grain loaf for the road.','Pan de cereales para el camino.','Matigt spannmålsbröd för resan.')),
 bread('panis-mellitus',500,l('Panis Mellitus · fig, honey and walnut','Panis Mellitus · higo, miel y nuez','Panis Mellitus · fikon, honung och valnöt'),l('Sweet loaf with dried figs, honey and walnuts.','Pan dulce con higos secos, miel y nueces.','Sött bröd med torkade fikon, honung och valnötter.')),
 bread('panis-artolaganus',400,l('Panis Artolaganus · olive oil bread','Panis Artolaganus · pan con aceite','Panis Artolaganus · olivoljebröd'),l('Soft olive oil bread, ideal with dips.','Pan tierno de aceite, ideal con cremas.','Mjukt olivoljebröd till röror.')),
];
export const extraProducts=[
 p('honey', 'both','Mercatus',850,l('Regional honey · 250 g','Miel regional · 250 g','Regional honung · 250 g'),l('Source from nearby beekeepers; floral variety varies.','De apicultores cercanos; variedad floral variable.','Målet är lokala biodlare; blomursprung varierar.'),'product-honey'),
 p('olives','both','Mercatus',450,l('Marinated olives · 200 g','Aceitunas aliñadas · 200 g','Marinerade oliver · 200 g'),l('Herbs, citrus and olives in a jar.','Aceitunas con hierbas y cítricos.','Oliver med örter och citrus.'),'food-olives'),
 p('almonds','both','Mercatus',650,l('Roasted almonds · 200 g','Almendras tostadas · 200 g','Rostade mandlar · 200 g'),l('A travel snack sourced from regional growers.','Aperitivo de productores regionales.','Resesnacks från regionala odlare.'),'product-almonds'),
 p('herb-mix','both','Mercatus',450,l('Gemina herb blend · 30 g','Mezcla de hierbas Gemina · 30 g','Geminas örtblandning · 30 g'),l('Rosemary, thyme and oregano for your camp kitchen.','Romero, tomillo y orégano para cocinar en ruta.','Rosmarin, timjan och oregano till campingköket.')),
 p('pilgrim-box','both','Mercatus',1600,l('Pilgrim picnic box · one','Caja picnic peregrina · una','Pilgrimspicknick · en person'),l('Bread, cheese, fruit, olives and nuts; ingredients confirmed when ordering.','Pan, queso, fruta, aceitunas y frutos secos; ingredientes a confirmar.','Bröd, ost, frukt, oliver och nötter; innehåll bekräftas vid beställning.'),'food-bread'),
 p('roman-date-bites','both','Pistrinum',450,l('Dulcia · six date bites','Dulcia · seis bocados de dátil','Dulcia · sex dadelbitar'),l('Dates, honey and nuts, inspired by Roman sweets.','Dátiles, miel y frutos secos, de inspiración romana.','Dadlar, honung och nötter, romerskt inspirerat.')),
 p('priego-pestinos','priego','Pistrinum',550,l('Pestiños · six','Pestiños · seis','Pestiños · sex st'),l('Honey and sesame pastries, seasonal.','Dulces de miel y sésamo, de temporada.','Bakverk med honung och sesam, i säsong.'),'dish-pestino'),
 p('priego-hornazo','priego','Pistrinum',550,l('Hornazo · seasonal','Hornazo · de temporada','Hornazo · säsongsbröd'),l('Easter-inspired local bread with egg.','Pan pascual local con huevo.','Lokalt påskinspirerat bröd med ägg.'),'food-bread'),
 p('priego-orange-oil-cake','priego','Pistrinum',650,l('Orange & olive oil cake','Bizcocho de naranja y aceite','Apelsin- och olivoljekaka'),l('An Andalusian-style slice or small cake with local oil.','Bizcocho de estilo andaluz con aceite local.','En andalusiskt inspirerad mindre kaka med lokal olja.')),
 p('priego-oil','priego','Mercatus',1850,l('Priego-area extra virgin olive oil · 500 ml','AOVE de la zona de Priego · 500 ml','Extra jungfruolivolja från Priegotrakten · 500 ml'),l('Sourcing goal: certified DOP Priego de Córdoba oil.','Objetivo: aceite certificado DOP Priego de Córdoba.','Inköpsmål: certifierad DOP Priego de Córdoba-olja.'),'food-olives'),
 p('priego-turrolate','priego','Mercatus',650,l('Turrolate · 100 g','Turrolate · 100 g','Turrolate · 100 g'),l('Traditional Priego cocoa and almond sweet; source from a local maker.','Dulce de cacao y almendra de Priego; de productor local.','Traditionellt kakaogodis med mandel från Priego; lokal tillverkare söks.')),
 p('priego-goat-cheese','priego','Mercatus',950,l('Subbética goat cheese · 250 g','Queso de cabra de la Subbética · 250 g','Subbéticas getost · 250 g'),l('Explore producers around Zuheros; keep refrigerated.','Buscar productores de Zuheros; conservar refrigerado.','Undersök producenter kring Zuheros; kylvara.'),'product-cheese'),
 p('priego-membrillo','priego','Mercatus',550,l('Quince paste · 250 g','Carne de membrillo · 250 g','Kvittenmarmelad · 250 g'),l('Local-style fruit paste to accompany cheese.','Dulce de fruta para acompañar queso.','Fruktmarmelad till ost.'),'product-quince'),
 p('priego-rute-sweets','priego','Mercatus',850,l('Rute-style seasonal sweets · 250 g','Dulces de temporada de estilo Rute · 250 g','Säsongsgodis i Rutestil · 250 g'),l('Mantecados and other seasonal pastries; makers to be agreed.','Mantecados y otros dulces de temporada; proveedores por acordar.','Mantecados och andra säsongsbakverk; leverantörer ska avtalas.'),'product-mantecados'),
 p('caravaca-alfajor','caravaca','Pistrinum',650,l('Alfajor · four pieces','Alfajor · cuatro piezas','Alfajor · fyra bitar'),l('Spanish-style honey and almond sweet, especially at Christmas.','Dulce español de miel y almendra, especialmente navideño.','Spansk honungs- och mandelsötsak, särskilt till jul.'),'dish-alfajor'),
 p('caravaca-pilgrim-bread','caravaca','Pistrinum',450,l('Pan del peregrino','Pan del peregrino','Pilgrimsbröd'),l('Rustic bread with olive oil, barley and rosemary.','Pan rústico con aceite, cebada y romero.','Rustikt bröd med olivolja, korn och rosmarin.'),'food-bread'),
 p('caravaca-shield-biscuit','caravaca','Pistrinum',550,l('Heraldic honey biscuits · six','Galletas heráldicas de miel · seis','Heraldikkakor med honung · sex st'),l('Proposed shield-stamped biscuits using founder-approved designs.','Galletas con sello heráldico aprobado por los fundadores.','Planerade sköldstämplade kakor med grundarnas godkända motiv.')),
 p('caravaca-rice','caravaca','Mercatus',650,l('Calasparra rice · 1 kg','Arroz de Calasparra · 1 kg','Calasparrarris · 1 kg'),l('Sourcing target: genuine certified DOP Calasparra rice.','Objetivo: arroz certificado DOP Calasparra.','Inköpsmål: äkta certifierat DOP Calasparrarris.'),'dish-rice'),
 p('caravaca-yemas','caravaca','Mercatus',800,l('Caravaca-style yemas · six','Yemas de estilo Caravaca · seis','Yemas i Caravacastil · sex st'),l('Traditional egg-yolk sweets; local artisan supplier to be confirmed.','Dulces tradicionales de yema; proveedor artesanal por confirmar.','Traditionella äggulesötsaker; lokalt hantverksbageri ska bekräftas.')),
 p('caravaca-chorizo','caravaca','Mercatus',850,l('Regional cured sausage · 200 g','Embutido curado regional · 200 g','Regional lufttorkad korv · 200 g'),l('Explore producers in northwest Murcia; keep as directed on label.','Buscar productores del Noroeste; conservar según etiqueta.','Undersök producenter i nordvästra Murcia; förvara enligt etikett.')),
 p('caravaca-almonds','caravaca','Mercatus',750,l('Local-style honey almonds · 200 g','Almendras con miel · 200 g','Honungsmandlar i lokal stil · 200 g'),l('Sweet snack inspired by regional almond and honey traditions.','Aperitivo dulce inspirado en almendras y miel regionales.','Sött snacks inspirerat av traktens mandel- och honungstraditioner.'),'product-almonds'),
 p('caravaca-heritage-box','caravaca','Mercatus',2900,l('Pilgrim heritage gift box','Caja regalo del peregrino','Pilgrimens kulturarvslåda'),l('Planned assortment of regional sweets, almonds and herbs with family-heraldic packaging.','Surtido previsto de dulces, almendras y hierbas con envase heráldico.','Planerad blandning av regionalt godis, mandel och örter i heraldisk förpackning.'))
];
extraProducts.push(
 p('priego-picudo','priego','Mercatus',1250,l("Picudo olive oil","Aceite de oliva Picudo","Picudoolja"),l('250 ml · Córdoba','250 ml · Córdoba','250 ml · Córdoba')),
 p('priego-hojiblanca','priego','Mercatus',1150,l("Hojiblanca olive oil","Aceite Hojiblanca","Hojiblancaolivolja"),l('250 ml · Córdoba','250 ml · Córdoba','250 ml · Córdoba')),
 p('priego-vinegar','priego','Mercatus',790,l("Montilla wine vinegar","Vinagre de vino de Montilla","Vinäger från Montilla"),l('250 ml · Córdoba','250 ml · Córdoba','250 ml · Córdoba')),
 p('priego-black-olive','priego','Mercatus',550,l("Black olive spread","Paté de aceituna negra","Svart olivkräm"),l('120 g · Córdoba','120 g · Córdoba','120 g · Córdoba')),
 p('priego-green-olive','priego','Mercatus',490,l("Green olives with fennel","Aceitunas al hinojo","Gröna oliver med fänkål"),l('250 g · Córdoba','250 g · Córdoba','250 g · Córdoba')),
 p('priego-almond','priego','Mercatus',650,l("Almond polvorones","Polvorones de almendra","Spanska mandelkakor"),l('180 g · Córdoba','180 g · Córdoba','180 g · Córdoba')),
 p('priego-palillos','priego','Mercatus',480,l("Palillos de leche biscuits","Palillos de leche","Palillos de leche, mjölkkakor"),l('150 g · Córdoba','150 g · Córdoba','150 g · Córdoba')),
 p('priego-pinonate','priego','Mercatus',620,l("Piñonate with honey","Piñonate con miel","Piñonate med honung"),l('160 g · Córdoba','160 g · Córdoba','160 g · Córdoba')),
 p('priego-mostachos','priego','Mercatus',590,l("Priego mostachos","Mostachos de Priego","Mostachos från Priego"),l('150 g · Córdoba','150 g · Córdoba','150 g · Córdoba')),
 p('priego-fig-loaf','priego','Mercatus',720,l("Fig and almond loaf","Pan de higo con almendras","Fikonbröd med mandel"),l('200 g · Córdoba','200 g · Córdoba','200 g · Córdoba')),
 p('priego-orange','priego','Mercatus',540,l("Bitter orange marmalade","Mermelada de naranja amarga","Pomeransmarmelad"),l('220 g · Córdoba','220 g · Córdoba','220 g · Córdoba')),
 p('priego-quince-jam','priego','Mercatus',580,l("Quince and cinnamon jam","Mermelada de membrillo y canela","Kvittenmarmelad med kanel"),l('200 g · Córdoba','200 g · Córdoba','200 g · Córdoba')),
 p('priego-rosemary','priego','Mercatus',850,l("Rosemary honey","Miel de romero","Rosmarinhonung"),l('250 g · Córdoba','250 g · Córdoba','250 g · Córdoba')),
 p('priego-chickpeas','priego','Mercatus',440,l("Andalusian chickpeas","Garbanzos andaluces","Andalusiska kikärter"),l('500 g · Córdoba','500 g · Córdoba','500 g · Córdoba')),
 p('priego-lomo','priego','Mercatus',940,l("Cured pork loin","Lomo embuchado","Lufttorkad fläskytterfilé"),l('100 g · Córdoba','100 g · Córdoba','100 g · Córdoba')),
 p('priego-sheep','priego','Mercatus',1020,l("Mature sheep cheese","Queso curado de oveja","Lagrad fårost"),l('200 g · Córdoba','200 g · Córdoba','200 g · Córdoba')),
 p('caravaca-paprika','caravaca','Mercatus',390,l("Sweet Murcian paprika","Pimentón dulce murciano","Sött paprikapulver från Murcia"),l('70 g · Murcia','70 g · Murcia','70 g · Murcia')),
 p('caravaca-nora','caravaca','Mercatus',460,l("Dried ñora peppers","Ñoras secas","Torkad ñorapaprika"),l('50 g · Murcia','50 g · Murcia','50 g · Murcia')),
 p('caravaca-nora-paste','caravaca','Mercatus',540,l("Ñora pepper paste","Carne de ñora","Kräm av ñorapaprika"),l('120 g · Murcia','120 g · Murcia','120 g · Murcia')),
 p('caravaca-bomba','caravaca','Mercatus',690,l("Bomba rice","Arroz bomba","Bombaris"),l('500 g · Murcia','500 g · Murcia','500 g · Murcia')),
 p('caravaca-peach','caravaca','Mercatus',680,l("Peaches in syrup","Melocotón en almíbar","Persikor i sockerlag"),l('400 g · Murcia','400 g · Murcia','400 g · Murcia')),
 p('caravaca-apricot','caravaca','Mercatus',550,l("Apricot jam","Mermelada de albaricoque","Aprikosmarmelad"),l('220 g · Murcia','220 g · Murcia','220 g · Murcia')),
 p('caravaca-lemon','caravaca','Mercatus',520,l("Lemon marmalade","Mermelada de limón","Citronmarmelad"),l('200 g · Murcia','200 g · Murcia','200 g · Murcia')),
 p('caravaca-capers','caravaca','Mercatus',450,l("Capers in brine","Alcaparras en salmuera","Kapris i lag"),l('100 g · Murcia','100 g · Murcia','100 g · Murcia')),
 p('caravaca-caperberries','caravaca','Mercatus',490,l("Pickled caper berries","Alcaparrones encurtidos","Inlagd kaprisfrukt"),l('180 g · Murcia','180 g · Murcia','180 g · Murcia')),
 p('caravaca-artichokes','caravaca','Mercatus',790,l("Artichoke hearts","Corazones de alcachofa","Kronärtskockshjärtan"),l('250 g · Murcia','250 g · Murcia','250 g · Murcia')),
 p('caravaca-peppers','caravaca','Mercatus',590,l("Roasted red peppers","Pimientos asados","Rostad röd paprika"),l('240 g · Murcia','240 g · Murcia','240 g · Murcia')),
 p('caravaca-tomato','caravaca','Mercatus',520,l("Murcian tomato sauce","Tomate frito murciano","Murcisk tomatsås"),l('300 g · Murcia','300 g · Murcia','300 g · Murcia')),
 p('caravaca-pisto','caravaca','Mercatus',650,l("Murcian vegetable stew","Pisto murciano","Murcisk grönsaksröra"),l('300 g · Murcia','300 g · Murcia','300 g · Murcia')),
 p('caravaca-wine-cheese','caravaca','Mercatus',1090,l("Wine-rind goat cheese","Queso de cabra al vino","Getost med vinskorpa"),l('200 g · Murcia','200 g · Murcia','200 g · Murcia')),
 p('caravaca-thyme','caravaca','Mercatus',840,l("Thyme honey","Miel de tomillo","Timjanhonung"),l('250 g · Murcia','250 g · Murcia','250 g · Murcia')),
 p('caravaca-anise','caravaca','Mercatus',490,l("Anise rings","Rollos de anís","Anisringar"),l('180 g · Murcia','180 g · Murcia','180 g · Murcia')),
);
const basic=[
 p('oil','both','Mercatus',1500,l('Extra virgin olive oil · 500 ml','Aceite de oliva virgen extra · 500 ml','Extra jungfruolivolja · 500 ml'),l('Regional oil; producer to be confirmed.','Aceite regional; productor a confirmar.','Regional olja; producent ska bekräftas.'),'food-olives'),
 p('cheese','both','Mercatus',800,l('Regional cheese · 250 g','Queso regional · 250 g','Regional ost · 250 g'),l('Selection varies by location.','Selección según destino.','Sortiment varierar efter plats.'),'product-cheese'),
 p('ham','both','Mercatus',900,l('Serrano ham · 150 g','Jamón serrano · 150 g','Serranoskinka · 150 g'),l('Sealed sliced cured ham.','Jamón curado en lonchas envasado.','Förpackad lufttorkad skinka.')),
 p('saffron','both','Mercatus',750,l('Saffron · 0.5 g','Azafrán · 0,5 g','Saffran · 0,5 g'),l('Packaged saffron; supplier and origin to be confirmed.','Azafrán envasado; origen y proveedor a confirmar.','Förpackad saffran; ursprung och leverantör bekräftas.'),'food-saffron'),
 p('gift','both','Mercatus',2500,l('Regional gift box','Caja regalo regional','Regional presentlåda'),l('A selection of local-style delicacies.','Selección de Delicias regionales.','Ett urval av regionalt inspirerade delikatesser.'))
];
import {deli,wines} from './deli.js';
for(const [id,region,price,name,section,photo,en,es,sv] of wines){
 extraProducts.push({...p(id,region,'Vino',price,l(name,name,name),l(en,es,sv),photo),section,wine:true});
}
extraProducts.push({...p('greek-thyme','both','Mercatus',1290,l('Greek thyme honey · 250 g','Miel griega de tomillo · 250 g','Grekisk timjanhonung · 250 g'),l('A taste of the Greek islands. Spoon thyme blossom honey over strained yoghurt and compare it with our Murcian selection.','Prueba la miel de flor de tomillo sobre yogur griego y compárala con nuestra selección murciana.','Smaka den grekiska klassikern på tjock yoghurt med rostade valnötter. Jämför med timjanhonungen från Murcia.'),'product-honey'),section:'honey'});
export const retailItems=[...basic,...sharedBread,...extraProducts];
for(const item of retailItems){
 const row=deli[item.id];if(!row)continue;
 const [section,photo,en,es,sv]=row;
 Object.assign(item,{section,photo,description:l(en,es,sv)});
}
export const retailById=Object.fromEntries(retailItems.map(p=>[p.id,p]));
export const productForDestination=(id,destination)=>!retailById[id]||retailById[id].where==='both'||retailById[id].where===destination;
export const retailFor=destination=>retailItems.filter(p=>productForDestination(p.id,destination));

export const euCountries='AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');

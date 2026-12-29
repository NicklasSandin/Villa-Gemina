// Official tourism sources. Route suggestions are concepts, not validated guided-tour schedules.
export const destinationIds=['priego','caravaca'];
export const destinationNames={priego:'Priego de Córdoba',caravaca:'Caravaca de la Cruz'};
export const selectDestination=value=>destinationIds.includes(value)?value:'priego';
export const destinationFromURL=()=>{const url=new URL(location.href);const page=url.pathname.split('/').pop().replace(/\.html$/,'');return destinationIds.includes(page)?page:selectDestination(url.searchParams.get('destination'));};
export const destinationLink=(path,id)=>{const selected=selectDestination(id);return ['index.html','./','/'].includes(path)?selected+'.html':path+'?destination='+encodeURIComponent(selected);};
const l=(en,es,sv)=>({en,es,sv});
export const destinationUI={
 choose:l('Choose your destination','Elige tu destino','Välj din destination'),
 concept:l('One Villa Gemina concept. Two different settings.','Un mismo concepto Villa Gemina. Dos entornos diferentes.','Ett Villa Gemina-koncept. Två olika miljöer.'),
 selected:l('Selected destination','Destino seleccionado','Vald destination'),
 history:l('History & places to discover','Historia y lugares por descubrir','Historia och platser att upptäcka'),
 tourism:l('Official visitor information','Información turística oficial','Officiell turistinformation'),
 rides:l('Motorcycle journeys','Rutas en moto','Motorcykelturer'),
 routesIntro:l('Bring your own motorcycle and explore the countryside at your own pace. Proposed routes can be adapted to weather, riding experience and road conditions. Ask us about a guided ride; price and availability on request.','Trae tu propia moto y explora el entorno a tu ritmo. Las rutas propuestas se adaptan al clima, la experiencia y las carreteras. Consulta una ruta guiada; precio y disponibilidad bajo petición.','Ta med egen motorcykel och upptäck landsbygden i din egen takt. Turförslagen anpassas efter väder, körvana och vägförhållanden. Fråga oss om en guidad tur; pris och tillgänglighet på förfrågan.'),
 quoteRide:l('Request a motorcycle tour','Solicitar una ruta en moto','Förfrågan om MC-tur'),
 source:l('Official information','Información oficial','Officiell information'),
 plan:l('Proposed destination · Exact site and opening subject to confirmation','Destino propuesto · Ubicación exacta y apertura pendientes de confirmación','Planerad destination · Exakt plats och öppning ännu inte bekräftade'),
 destination:l('Destination','Destino','Destination'),
 priceRequest:l('Price on request','Precio a consultar','Pris på förfrågan'),
};
export const destinations={
 priego:{
  name:destinationNames.priego, region:l('Córdoba · Andalucía','Córdoba · Andalucía','Córdoba · Andalusien'),
  tagline:l('Olive groves, Roman heritage and white villages','Olivares, patrimonio romano y pueblos blancos','Olivlundar, romerskt kulturarv och vita byar'),
  short:l('In the Sierras Subbéticas, between Priego and Almedinilla.','En las Sierras Subbéticas, entre Priego y Almedinilla.','I Sierras Subbéticas, mellan Priego och Almedinilla.'),
  description:l('The proposed retreat in the Subbética brings together Roman-inspired cooking, olive oil, rural camping and the rich history of Córdoba. Visit whitewashed streets, hilltop castles and the archaeological heritage of Almedinilla.','El retiro propuesto en la Subbética reúne cocina de inspiración romana, aceite de oliva, acampada rural e historia cordobesa. Descubre calles encaladas, castillos y el patrimonio arqueológico de Almedinilla.','Den planerade vistelsen i Subbética förenar romersk matlagning, olivolja, lantlig camping och Córdobas rika historia. Upptäck vitkalkade gränder, borgar och Almedinillas arkeologiska kulturarv.'),
  image:'olive-grove', tourism:'https://turismodepriego.com/',
  places:[
   {name:'Villa Romana El Ruedo · Almedinilla',desc:l('A Roman rural estate, with remarkable sculptures now exhibited at the archaeological museum.','Una villa rural romana con destacadas esculturas expuestas en el museo arqueológico.','En romersk lantvilla med imponerande skulpturer som visas på det arkeologiska museet.'),url:'https://en.andalucia.org/listing/roman-villa-el-ruedo/16425101/'},
   {name:'Cerro de la Cruz · Almedinilla',desc:l('An Iberian settlement and a window into life before Roman rule.','Un poblado íbero que permite conocer la vida anterior a la dominación romana.','En iberisk bosättning som visar livet före det romerska styret.'),url:'https://www.andalucia.org/listing/almedinilla/15194102/'},
   {name:'Castillo & Barrio de la Villa',desc:l('Discover Priego’s medieval fortress, narrow white streets and the Balcón del Adarve viewpoint.','Descubre la fortaleza medieval de Priego, sus calles blancas y el mirador del Balcón del Adarve.','Upptäck Priegos medeltida fästning, vita gränder och utsikten från Balcón del Adarve.'),url:'https://turismodepriego.com/lugares/barrio-de-la-villa-y-balcon-del-adarve/'},
   {name:'Fuente del Rey',desc:l('Priego’s monumental Baroque fountain, completed in the early nineteenth century.','La monumental fuente barroca de Priego, terminada a comienzos del siglo XIX.','Priegos monumentala barockfontän, färdigställd i början av 1800-talet.'),url:'https://turismodepriego.com/lugares/fuente-del-rey/'},
   {name:'Zuheros · Cueva de los Murciélagos',desc:l('A white village beneath a rocky castle and a cave site with prehistoric archaeology.','Un pueblo blanco bajo un castillo roquero y una cueva con restos prehistóricos.','En vit by under en klippborg och en grotta med förhistorisk arkeologi.'),url:'https://www.andalucia.org/listing/cueva-de-los-murci%C3%A9lagos/15531102/'},
  ],
  rides:[
   {title:l('Roman roots & hilltop towns','Raíces romanas y pueblos de altura','Romerska rötter och bergsstäder'),stops:'Priego de Córdoba → Almedinilla → Alcalá la Real → Priego de Córdoba',desc:l('Olive-country roads, Roman heritage and a historic hilltop town.','Carreteras entre olivos, patrimonio romano y una ciudad histórica en altura.','Vägar bland olivlundar, romerskt kulturarv och en historisk bergsstad.')},
   {title:l('White villages of the Subbética','Pueblos blancos de la Subbética','Subbéticas vita byar'),stops:'Priego de Córdoba → Cabra → Zuheros → Luque → Priego de Córdoba',desc:l('Limestone mountain scenery, white villages and scenic viewpoints.','Paisajes calizos, pueblos blancos y miradores.','Kalkstensberg, vita byar och vackra utsiktsplatser.')},
  ],
  visit:l('Breakfast, regional olive oil and saffron tasting, and a planned cultural visit to El Ruedo or another local historical site.','Desayuno, cata de aceite y azafrán y visita cultural prevista a El Ruedo u otro lugar histórico local.','Frukost, provsmakning av olivolja och saffran samt planerad kulturutflykt till El Ruedo eller annan historisk plats.')
 },
 caravaca:{
  name:destinationNames.caravaca,region:l('Northwest · Región de Murcia','Noroeste · Región de Murcia','Nordväst · Región de Murcia'),
  tagline:l('Pilgrim trails, sacred heritage and mountain roads','Caminos de peregrinación, patrimonio y carreteras de montaña','Pilgrimsleder, heligt kulturarv och bergsvägar'),
  short:l('A historic pilgrimage town in the mountains of northwest Murcia.','Una ciudad histórica de peregrinación en las montañas del noroeste murciano.','En historisk pilgrimsstad bland bergen i nordvästra Murcia.'),
  description:l('The same Villa Gemina experience, set near Caravaca de la Cruz. Roman-inspired meals, tents and rural camping meet a historic pilgrimage destination, fortified sanctuary, ancient settlements and the quiet landscape of inland Murcia.','La misma experiencia Villa Gemina, cerca de Caravaca de la Cruz. Cocina de inspiración romana, tiendas y acampada rural junto a una ciudad de peregrinación, un santuario fortificado, yacimientos antiguos y el paisaje del interior murciano.','Samma Villa Gemina-upplevelse, nära Caravaca de la Cruz. Romersk matlagning, tält och lantlig camping möter en historisk pilgrimsstad, ett befäst heligt område, forntida bosättningar och Murcias lugna inland.'),
  image:'pool-retreat',tourism:'https://www.turismoregiondemurcia.es/en/caravaca_de_la_cruz/',
  places:[
   {name:'Real Basílica de la Vera Cruz & Castillo',desc:l('The hilltop sanctuary inside the castle is the heart of the historic pilgrimage town.','El santuario en el recinto del castillo es el corazón de la histórica ciudad de peregrinación.','Helgedomen innanför borgens murar är den historiska pilgrimsstadens hjärta.'),url:'https://www.caminodecaravacadelacruz.es/es/monumento/basilica---santuario-de-la-vera-cruz-323/'},
   {name:'La Encarnación',desc:l('An archaeological landscape with remains from prehistoric, Iberian, Roman and medieval periods, including a sanctuary of Roman Republican date.','Un conjunto arqueológico con restos prehistóricos, íberos, romanos y medievales, incluido un santuario de época republicana romana.','Ett arkeologiskt område med förhistoriska, iberiska, romerska och medeltida lämningar, däribland en helgedom från romersk republikansk tid.'),url:'https://www.turismoregiondemurcia.es/en/monuments/?localidad=caravaca-de-la-cruz'},
   {name:'Casco histórico · El Salvador',desc:l('Explore historic streets, churches and museums in the old town beneath the castle.','Recorre las calles, iglesias y museos del casco antiguo bajo el castillo.','Utforska historiska gränder, kyrkor och museer i gamla stan nedanför borgen.'),url:'https://www.turismocaravaca.com/pdf/mapa-caravaca.pdf#page=1'},
   {name:'Fuentes del Marqués',desc:l('A peaceful natural area with springs and a historic tower, just outside town.','Un tranquilo paraje natural de manantiales y una torre histórica cerca de la ciudad.','Ett rofyllt naturområde med källor och ett historiskt torn strax utanför staden.'),url:'https://www.turismoregiondemurcia.es/en/caravaca_de_la_cruz/'},
   {name:'Museo de Música Étnica · Barranda',desc:l('A museum of musical instruments from different cultures, in the nearby village of Barranda.','Un museo de instrumentos musicales de distintas culturas, en la cercana pedanía de Barranda.','Ett museum med musikinstrument från olika kulturer i den närbelägna byn Barranda.'),url:'https://www.turismoregiondemurcia.es/en/caravaca_de_la_cruz/'},
  ],
  rides:[
   {title:l('Pilgrim town & mountain heritage','Ciudad peregrina y patrimonio de montaña','Pilgrimsstad och bergshistoria'),stops:'Caravaca de la Cruz → Cehegín → Moratalla → Caravaca de la Cruz',desc:l('Historic towns, the landscape of northwest Murcia and quiet stops for local food.','Pueblos históricos, paisajes del noroeste murciano y paradas para la gastronomía local.','Historiska städer, nordvästra Murcias landskap och lugna stopp för lokal mat.')},
   {title:l('Ancient sanctuaries & rural villages','Santuarios antiguos y pedanías','Forntida helgedomar och landsbygdsbyar'),stops:'Caravaca de la Cruz → La Encarnación → Barranda → Archivel → Caravaca de la Cruz',desc:l('A tour through historic rural settlements, with archaeology and views of inland Murcia.','Una ruta por poblaciones rurales e históricas, con arqueología y vistas del interior murciano.','En tur genom historiska landsbygdsbosättningar med arkeologi och vyer över Murcias inland.')},
  ],
  visit:l('Breakfast, regional olive oil and saffron tasting, and a planned cultural visit to La Encarnación or the historic Caravaca sanctuary.','Desayuno, cata regional de aceite y azafrán y visita cultural prevista a La Encarnación o al santuario histórico de Caravaca.','Frukost, provsmakning av olivolja och saffran samt planerad kulturutflykt till La Encarnación eller Caravacas historiska helgedom.')
 }
};

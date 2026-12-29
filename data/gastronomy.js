const l=(en,es,sv)=>({en,es,sv});
export const gastronomy={
 title:l('Four days in the Roman kitchen','Cuatro días en la cocina romana','Fyra dagar i det romerska köket'),
 intro:l('Stay for three nights and discover Roman-inspired cuisine in a small group. Cook with saffron, bake bread, share a historical dinner, taste olive oil and discover the heritage of your chosen region.','Alójate tres noches y descubre la cocina de inspiración romana en un grupo reducido. Cocina con azafrán, elabora pan, disfruta de una cena histórica, cata aceite y descubre el patrimonio regional.','Bo i tre nätter och upptäck romerskt inspirerad matlagning i en liten grupp. Laga mat med saffran, baka bröd, dela en historisk middag, prova olivolja och upptäck traktens kulturarv.'),
 focus:l('Roman-inspired gastronomy · Camping · Motorcycle journeys','Gastronomía de inspiración romana · Camping · Rutas en moto','Romerskt inspirerad gastronomi · Camping · MC-turer'),
 packagePrice:l('€475 per guest','475 € por persona','475 € per gäst'),
 couple:l('€950 for two guests · indicative trial price','950 € para dos personas · precio orientativo','950 € för två gäster · preliminärt testpris'),
 includes:l('What the proposed package includes','Qué incluye el paquete propuesto','Vad det planerade paketet innehåller'),
 inclusionItems:[
  l('3 nights in a furnished tent','3 noches en tienda amueblada','3 nätter i möblerat tält'),
  l('3 breakfasts (days 2–4)','3 desayunos (días 2–4)','3 frukostar (dag 2–4)'),
  l('Roman cooking class with saffron and bread','Curso de cocina romana con azafrán y pan','Romersk matlagningskurs med saffran och bröd'),
  l('1 historical dinner on day 2','1 cena histórica el día 2','1 historisk middag på dag 2'),
  l('Olive oil and saffron tasting','Cata de aceite de oliva y azafrán','Provsmakning av olivolja och saffran'),
  l('A planned local heritage visit','Visita cultural local prevista','En planerad lokal kulturutflykt')
 ],
 note:l('Indicative programme for up to ten guests. Other meals, entrance fees and transport are not specified in the current package; final details and availability are confirmed before booking. No online payment.','Programa orientativo para un máximo de diez personas. Otras comidas, entradas y transporte no están especificados en el paquete actual; los detalles y disponibilidad se confirman antes de reservar. Sin pago en línea.','Preliminärt program för högst tio gäster. Övriga måltider, entréavgifter och transport är inte specificerade i nuvarande paket; detaljer och tillgänglighet bekräftas före bokning. Ingen nätbetalning.'),
 dayHeading:l('Your four-day culinary journey','Tu experiencia gastronómica de cuatro días','Ditt gastronomiska fyradagarsprogram'),
 day:[
  {title:l('Arrive & settle in','Llegada y bienvenida','Ankomst och välkomnande'),items:[
   l('Check in and settle into your furnished tent.','Llegada e instalación en la tienda amueblada.','Checka in och kom till rätta i ditt möblerade tält.'),
   l('Meet your hosts and learn about Villa Gemina and the local area.','Conoce a los anfitriones, Villa Gemina y el entorno.','Träffa värdarna och lär känna Villa Gemina och området.')
  ],image:'canvas-tents',label:l('Concept: furnished tents','Concepto: tiendas amuebladas','Koncept: möblerade tält')},
  {title:l('Cook, bake & dine','Cocina, elabora pan y cena','Laga mat, baka och ät historisk middag'),items:[
   l('Breakfast before the Roman-inspired cooking class.','Desayuno antes del curso de cocina romana.','Frukost före den romerskt inspirerade matlagningskursen.'),
   l('Work with saffron, herbs and bread.','Trabaja con azafrán, hierbas y pan.','Arbeta med saffran, örter och bröd.'),
   l('Share the historical three-course dinner in the evening.','Comparte la cena histórica de tres servicios por la noche.','Avsluta dagen med den historiska trerättersmiddagen.')
  ],photo:'food-apicius',label:l('Modern recreation of an Apicius recipe by another cook','Recreación moderna de una receta de Apicio por otra persona','En modern tolkning av ett Apicius-recept, tillagad av en annan kock')},
  {title:l('Oil, saffron & heritage','Aceite, azafrán y patrimonio','Olivolja, saffran och historia'),items:[
   l('Breakfast, olive oil and saffron tasting.','Desayuno y cata de aceite y azafrán.','Frukost och provsmakning av olivolja och saffran.')
  ],photo:'food-olives',label:l('Olives and olive oil · ingredient inspiration','Aceitunas y aceite · inspiración de ingredientes','Oliver och olivolja · råvaruinspiration')},
  {title:l('Breakfast & farewell','Desayuno y despedida','Frukost och avresa'),items:[
   l('Have breakfast and check out.','Desayuno y salida.','Ät frukost och checka ut.'),
   l('Explore the bakery or shop before you leave (purchases optional).','Visita la panadería o tienda antes de partir (compras opcionales).','Upptäck bageriet eller butiken innan avresa (frivilliga inköp).')
  ],photo:'food-bread',label:l('Modern Roman bread and moretum · inspiration','Pan romano y moretum modernos · inspiración','Modernt romerskt bröd och moretum · inspiration')}
 ],
 localVisit:{
  priego:l('Planned cultural visit to the Roman Villa El Ruedo or another local heritage site.','Visita cultural prevista a la Villa Romana El Ruedo u otro lugar patrimonial.','Planerad kulturutflykt till den romerska villan El Ruedo eller annan lokal historisk plats.'),
  caravaca:l('Planned cultural visit to the ancient La Encarnación site or Caravaca’s historic sanctuary.','Visita cultural prevista a La Encarnación o al santuario histórico de Caravaca.','Planerad kulturutflykt till La Encarnación eller Caravacas historiska helgedom.')
 },
 visitsTitle:l('Taste Villa Gemina without the overnight stay','Saborea Villa Gemina sin alojarte','Smaka på Villa Gemina utan att övernatta'),
 visitsIntro:l('Individual experiences for local visitors, campers and motorcyclists. Prices are provisional and requests are confirmed separately.','Experiencias individuales para visitantes, campistas y motoristas. Precios orientativos; solicitudes confirmadas por separado.','Separata upplevelser för lokalbesökare, campinggäster och motorcyklister. Priserna är preliminära och förfrågningar bekräftas separat.'),
 visits:[
  {service:'dinner',price:55,title:l('Historical dinner','Cena histórica','Historisk middag'),desc:l('A Roman-inspired three-course evening meal, with seasonal dishes.','Cena de tres servicios de inspiración romana con platos de temporada.','En romerskt inspirerad trerättersmiddag med säsongsanpassade rätter.'),image:'main-dishes'},
  {service:'cooking',price:75,title:l('Roman cooking class','Curso de cocina romana','Romersk matlagningskurs'),desc:l('A small-group class working with herbs, saffron and bread.','Curso en grupo reducido con hierbas, azafrán y pan.','Matlagningskurs i liten grupp med örter, saffran och bröd.'),photo:'food-saffron',label:l('Saffron threads · ingredient photograph, not supplier stock','Hebras de azafrán · foto de ingrediente, no stock del proveedor','Saffranstrådar · råvarufoto, inte leverantörens lager')},
  {service:'bread-class',price:25,title:l('Bread workshop','Taller de pan','Brödbakningskurs'),desc:l('Learn the craft behind our Roman-inspired loaves.','Aprende el oficio de nuestros panes de inspiración romana.','Lär dig hantverket bakom våra romerskt inspirerade bröd.'),photo:'food-bread',label:l('Modern Roman bread and moretum · inspiration','Pan romano y moretum modernos · inspiración','Modernt romerskt bröd och moretum · inspiration')}
 ],
 tasting:l('Photo inspiration from ingredients and modern recreations; these photographs are not from Villa Gemina. Our menus are modern adaptations of Apicius, with local sourcing to be confirmed.','Inspiración fotográfica de ingredientes y recreaciones modernas; no son fotografías de Villa Gemina. Nuestros menús son adaptaciones de Apicio y los proveedores están pendientes.','Fotografisk inspiration från råvaror och moderna tolkningar; bilderna är inte tagna på Villa Gemina. Våra menyer är moderna tolkningar av Apicius, med lokala leverantörer som ännu ska bekräftas.'),
 reserve:l('Request this experience','Solicitar esta experiencia','Skicka bokningsförfrågan'),
 requestPackage:l('Request the four-day package','Solicitar el paquete de cuatro días','Förfrågan om fyradagarsprogrammet'),
 perGuest:l('per guest','por persona','per gäst'),
 concept:l('AI concept illustration','Ilustración conceptual por IA','AI-genererad konceptillustration'),
 menuExample:l('Example dishes from our Roman-inspired menu','Ejemplos de platos de nuestro menú romano','Exempelrätter från vår romerskt inspirerade meny'),
 menuNote:l('This is a sample menu, not a promise that every dish is served at one dinner. The menu is adjusted to season, availability and dietary needs; let us know about allergies beforehand.','Menú de ejemplo: no se sirven necesariamente todos los platos en una cena. Se adapta a temporada, disponibilidad y necesidades alimentarias; informa de alergias previamente.','Detta är en exempelmeny, inte ett löfte om att samtliga rätter serveras vid samma middag. Menyn anpassas efter säsong, tillgänglighet och kostbehov; meddela allergier i förväg.')
};

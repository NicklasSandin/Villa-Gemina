// Editorial itinerary suggestions. Actual driving geometry and time are in all-routes.js.
const l=(en,es,sv)=>({en,es,sv});
const n=(en,es,sv)=>l(en,es,sv);
const guide=(kind,outing,photo,photoLabel,notes,source,title,desc)=>({kind,outing,photo,photoLabel,notes,source,title,desc});
export const rideGuide={
 priego:[
  guide('short','3–4','el-ruedo',l('Villa Romana El Ruedo','Villa Romana El Ruedo','Romerska villan El Ruedo'),[
   n('Roman villa El Ruedo and archaeological museum.','Villa romana El Ruedo y museo arqueológico.','Romerska villan El Ruedo och arkeologiska museet.'),
   n('Fortaleza de la Mota on the hill; café or lunch in town.','Fortaleza de la Mota; café o almuerzo en el pueblo.','Bergsfästningen Fortaleza de la Mota; fika eller lunch i staden.')
  ],'https://en.andalucia.org/listing/roman-villa-el-ruedo/16425101/'),
  guide('short','3–4','zuheros',l('Castle of Zuheros','Castillo de Zuheros','Borgen i Zuheros'),[
   n('Historic centre and the foothills of the Subbética.','Casco histórico y estribaciones de la Subbética.','Gamla stan och Subbéticas bergssluttningar.'),
   n('Rock-top castle, white village and viewpoint.','Castillo sobre la roca, pueblo blanco y mirador.','Klippborg, vit by och utsiktsplats.'),
   n('Hilltop village and a coffee stop.','Pueblo en altura y parada para café.','Bergsby och fikastopp.')
  ],'https://www.andalucia.org/listing/museo-arqueol%C3%B3gico-de-zuheros/16134102/'),
  guide('half','3–5','route-iznajar',l('Iznájar reservoir','Embalse de Iznájar','Iznájars vattenreservoar'),[
   n('Castle hill and whitewashed streets.','Cerro del castillo y calles blancas.','Borgkullen och vitkalkade gränder.'),
   n('Coffee break and traditional sweets in Rute.','Café y dulces tradicionales en Rute.','Fika och traditionella sötsaker i Rute.'),
   n('Castle village above the lake; panoramic views and lunch.','Pueblo del castillo sobre el embalse; vistas y almuerzo.','Borgbyn ovanför sjön; panoramautsikt och lunch.')
  ],'https://www.andalucia.org/listing/izn%C3%A1jar/19362102/',l('Castles and the lake of Iznájar','Castillos y lago de Iznájar','Borgar och Iznájarsjön'),l('A varied loop through the olive-covered hills of the Subbética, traditional towns and the waters of Iznájar.','Circuito entre colinas de olivos, pueblos tradicionales y las aguas de Iznájar.','En omväxlande runda genom olivklädda Subbética, traditionella småstäder och utsikt över Iznájarsjön.')),
  guide('half','4–5','route-alcaudete',l('Calatrava castle at Alcaudete','Castillo calatravo de Alcaudete','Calatravaborgen i Alcaudete'),[
   n('Calatrava castle and medieval town; views across the olive groves.','Castillo calatravo y casco medieval; vistas a olivares.','Calatravaborgen och den medeltida staden; utsikt över olivlundar.'),
   n('Castle towers and the historic olive-oil town.','Torres del castillo y localidad histórica del aceite.','Borgtornen och den historiska olivoljestaden.'),
   n('White village, rock-top castle and mountain panorama.','Pueblo blanco, castillo roquero y panorama serrano.','Vit by, klippborg och bergspanorama.')
  ],'https://en.andalucia.org/listing/castillo-de-alcaudete/17060101/',l('Medieval fortresses and olive country','Fortalezas medievales y olivares','Medeltida borgar och olivlandskap'),l('Follow the historical frontier across the countryside of Córdoba and Jaén, with three fortified towns.','Recorre la frontera histórica por Córdoba y Jaén, con tres poblaciones fortificadas.','Följ den historiska gränsregionen över Córdobas och Jaéns landsbygd med tre befästa städer.')),
  guide('full','5–7','route-montefrio',l('View of Montefrío from the Iglesia de la Villa','Vista de Montefrío desde la Iglesia de la Villa','Utsikt över Montefrío från Iglesia de la Villa'),[
   n('Spectacular hilltop Iglesia de la Villa and village panorama.','Iglesia de la Villa en la peña y panorama del pueblo.','Iglesia de la Villa på klippan och panoramavy över byn.'),
   n('Remains of the frontier castle overlooking the town.','Restos del castillo fronterizo sobre el pueblo.','Lämningarna av gränsborgen ovanför staden.'),
   n('Fortress hill and countryside viewpoints; pause for lunch.','Cerro de la fortaleza y miradores; parada para almorzar.','Borgkullen och utsikter över landsbygden; lunchstopp.'),
   n('Fortaleza de la Mota and the historic centre.','Fortaleza de la Mota y casco histórico.','Fortaleza de la Mota och den historiska stadskärnan.')
  ],'https://fr.andalucia.org/listing/iglesia-castillo-de-la-villa-fortaleza-%C3%A1rabe/15971104/',l('The castle frontier of Granada','La frontera de castillos de Granada','Granadas gamla borggräns'),l('A full day through the hills of western Granada and southern Jaén. Curving country roads connect the old defensive towns; allow time to explore on foot.','Un día por las colinas del poniente granadino y el sur de Jaén. Carreteras rurales enlazan fortificaciones; reserva tiempo para caminar.','En heldag bland västra Granadas och södra Jaéns kullar. Krokiga landsvägar förbinder gamla försvarsstäder; avsätt tid för besök till fots.')),
  guide('full','7–9','route-antequera',l('Alcazaba of Antequera','Alcazaba de Antequera','Alcazaba i Antequera'),[
   n('Lake and hilltop village for a morning photo stop.','Embalse y pueblo en altura para una parada fotográfica.','Sjön och bergsbyn för ett fotostopp.'),
   n('Plaza Ochavada and views of the old fortress hill.','Plaza Ochavada y vistas al cerro de la fortaleza.','Plaza Ochavada och utsikt mot borgkullen.'),
   n('Alcazaba or UNESCO-listed dolmens; choose one major visit and lunch.','Alcazaba o dólmenes UNESCO; elige una visita y almuerzo.','Alcazaba eller UNESCO-listade dösar; välj ett längre besök och lunch.'),
   n('Mountain foothills and a refreshment stop.','Estribaciones de la sierra y parada para descansar.','Bergssluttningar och paus för förfriskningar.'),
   n('Historic town in the Genil valley.','Ciudad histórica del valle del Genil.','Historisk stad i Genildalen.'),
   n('Final panorama of Montefrío before returning.','Último panorama de Montefrío antes del regreso.','Sista panoramavyn över Montefrío före hemfärd.')
  ],'https://en.andalucia.org/listing/conjunto-arqueol%C3%B3gico-d%C3%B3lmenes-de-antequera/16855101/',l('Great Andalusian heritage loop','Gran circuito del patrimonio andaluz','Den stora andalusiska kulturarvsrundan'),l('A longer day linking lakes, limestone hills, historic squares and the ancient heritage of Antequera. Scenic rural sections alternate with faster road links.','Una jornada larga entre embalses, sierras calizas, plazas históricas y el patrimonio de Antequera. Tramos rurales alternan con enlaces rápidos.','En längre heldag med sjöar, kalkstensberg, historiska torg och Antequeras uråldriga kulturarv. Vackra landsvägar varvas med snabbare vägsträckor.'))
 ],
 caravaca:[
  guide('short','2–3','vera-cruz',l('Basilica of the Vera Cruz','Basílica de la Vera Cruz','Basilikan Vera Cruz'),[
   n('Old town and historic streets.','Casco antiguo y calles históricas.','Gamla stan och historiska gränder.'),
   n('Castle hill and a coffee stop.','Cerro del castillo y café.','Borgkullen och fikastopp.')
  ],'https://www.turismoregiondemurcia.es/en/caravaca_de_la_cruz/'),
  guide('short','2–3','encarnacion',l('Sanctuary of La Encarnación','Santuario de La Encarnación','Helgedomen La Encarnación'),[
   n('Ancient archaeological landscape and sanctuary; confirm access.','Paisaje arqueológico y santuario; confirmar acceso.','Arkeologiskt landskap och helgedom; kontrollera tillträde.'),
   n('Museum of ethnic music.','Museo de Música Étnica.','Museet för världens musikinstrument.'),
   n('Quiet village and mountain-country views.','Pedanía tranquila y vistas serranas.','Lugn by och vyer över bergslandskapet.')
  ],'https://www.turismocaravaca.com/es/nuestra-tierra/pedanias/la-encarnacion'),
  guide('half','3–4','route-calasparra',l('Cave sanctuary of the Virgen de la Esperanza','Santuario de la Virgen de la Esperanza','Grotthelgedomen Virgen de la Esperanza'),[
   n('Historic rice-growing town; coffee in the centre.','Localidad arrocera histórica; café en el centro.','Historisk risodlarstad; fika i centrum.'),
   n('Rock-cut sanctuary on the Segura River; short walk from parking.','Santuario excavado en la roca junto al Segura; paseo desde el aparcamiento.','Helgedom uthuggen i berget vid Segurafloden; kort promenad från parkering.'),
   n('Historic hill town and a lunch or photo stop.','Casco histórico en altura y parada para almorzar o fotografiar.','Historisk bergsstad; lunch- eller fotostopp.')
  ],'https://www.turismoregiondemurcia.es/en/monument/santuario-de-la-virgen-de-la-esperanza-345/',l('River sanctuary and old towns','Santuario del río y pueblos históricos','Flodhelgedom och gamla städer'),l('Ride across inland Murcia to the riverside pilgrimage sanctuary near Calasparra, then return through Cehegín.','Recorre el interior murciano hasta el santuario junto al río en Calasparra, con regreso por Cehegín.','Kör genom Murcias inland till pilgrimshelgedomen vid floden utanför Calasparra och återvänd via Cehegín.')),
  guide('half','3–5','route-mula',l('Marquis castle of Mula','Castillo marquesal de Mula','Markisens borg i Mula'),[
   n('Wine museum and vineyard history; no alcohol before riding.','Museo del Vino e historia vitícola; sin alcohol antes de conducir.','Vinmuseum och vinodlingens historia; ingen alkohol före körning.'),
   n('Marquis castle above the old town; admire from accessible public areas.','Castillo marquesal sobre el casco antiguo; vistas desde zonas públicas.','Markisborgen ovanför gamla stan; utsikt från tillgängliga offentliga platser.'),
   n('Historic village on the edge of Sierra Espuña; lunch stop.','Pueblo histórico junto a Sierra Espuña; parada para almorzar.','Historisk by vid Sierra Espuña; lunchstopp.'),
   n('Old town and a last café stop.','Casco antiguo y última parada para café.','Gamla stan och ett sista fikastopp.')
  ],'https://www.turismoregiondemurcia.es/es/ruta_vino_bullas/rvbullas.es/',l('Vineyards, castles and the foothills','Viñedos, castillos y piedemonte','Vingårdar, borgar och bergssluttningar'),l('A country-road circuit through the wine-growing region and the historic Vega Alta del Mula area. Enjoy vineyard scenery, old architecture and rural food stops.','Circuito entre la región vinícola y la histórica cuenca de Mula, con paisajes, arquitectura y gastronomía rural.','En landsvägsrunda genom vinregionen och det historiska området kring Mula, med vingårdslandskap, gammal arkitektur och lantliga matstopp.')),
  guide('full','5–7','route-nerpio',l('Taibilla reservoir scenery near Nerpio (regional view)','Paisaje del embalse de Taibilla cerca de Nerpio (vista regional)','Taibillasjön nära Nerpio (landskapsbild från området)'),[
   n('Medieval hill town and castle.','Pueblo medieval en altura y castillo.','Medeltida bergsstad och borg.'),
   n('Highland hamlet and juniper country; pause for photos.','Pedanía de altura y sabinares; parada fotográfica.','Högt belägen by och enlandskap; fotopaus.'),
   n('Sierra del Segura mountain town; lunch and local heritage.','Pueblo serrano de la Sierra del Segura; almuerzo y patrimonio.','Bergsstad i Sierra del Segura; lunch och lokalt kulturarv.'),
   n('Rural village among the high plains on the return.','Pedanía rural entre altiplanos en el regreso.','Landsbygdsby bland högslätterna på återvägen.')
  ],'https://www.turismocastillalamancha.es/es/destinos/encanto-rural/albacete/nerpio',l('Sierra del Segura mountain day','Jornada serrana por la Sierra del Segura','Heldag i Sierra del Segura'),l('Cross from inland Murcia into the mountain country of Albacete. The winding roads around El Sabinar and Nerpio make a rewarding long day with historic villages and broad mountain views.','Desde el interior murciano hacia las montañas de Albacete. Carreteras sinuosas entre El Sabinar y Nerpio, pueblos históricos y panoramas serranos.','Från Murcias inland till Albacetes bergstrakter. Kurviga vägar kring El Sabinar och Nerpio ger en fin heldag med historiska byar och vidsträckta bergsvyer.')),
  guide('full','7–9','route-aledo',l('Medieval town of Aledo','Villa medieval de Aledo','Medeltidsstaden Aledo'),[
   n('Fortress of the Sun and Lorca’s historic centre; choose a major visit.','Fortaleza del Sol y casco histórico de Lorca; elige una visita.','Fortaleza del Sol och Lorcas historiska centrum; välj ett längre besök.'),
   n('Medieval walled town and Torre del Homenaje.','Villa medieval amurallada y Torre del Homenaje.','Medeltida muromgärdad stad och Torre del Homenaje.'),
   n('Village and badlands landscape on the edge of Sierra Espuña.','Pedanía y paisaje de barrancos junto a Sierra Espuña.','By och ravinlandskap vid Sierra Espuña.'),
   n('Historic town and lunch or refreshment stop.','Localidad histórica y parada para comer o descansar.','Historisk stad och lunch- eller fikastopp.'),
   n('View of Mula’s castle and old streets.','Vistas del castillo de Mula y calles antiguas.','Utsikt över Mulas borg och gamla gränder.'),
   n('Vineyard country and a final break before returning.','Tierra de viñedos y última pausa antes del regreso.','Vinlandskap och sista pausen före hemfärd.')
  ],'https://www.turismoregiondemurcia.es/en/monument/torre-del-homenaje-176/',l('Lorca, Aledo and Sierra Espuña','Lorca, Aledo y Sierra Espuña','Lorca, Aledo och Sierra Espuña'),l('A longer full day combining the great fortresses of Lorca and Aledo with the scenery around Sierra Espuña and Gebas. Rural roads alternate with faster links.','Una jornada larga entre las fortalezas de Lorca y Aledo y los paisajes de Sierra Espuña y Gebas. Tramos rurales alternan con enlaces rápidos.','En längre heldag som förenar Lorcas och Aledos stora borgar med landskapen kring Sierra Espuña och Gebas. Landsvägar varvas med snabbare sträckor.'))
 ]
};

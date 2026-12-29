import {readFile} from 'node:fs/promises';
import {photos} from '../data/photos.js';
import {HttpError} from './validation.js';

// Only reviewed editorial content enters presentation mode. No database records.
export const towns={
 priego:{
  name:'Priego de Córdoba',photo:'priego',heritage:'barrio-de-la-villa',
  phone:'+34 957 708 400',site:'https://priegodecordoba.es/ayuntamiento/',
  headline:'Del olivar al casco histórico',
  route:'Una cata de aceite abre el recorrido. Después proponemos caminar por el Barrio de la Villa, asomarse al Balcón del Adarve y descubrir la arquitectura barroca de Priego.',
  kitchen:'Aceite de la Subbética, pan de masa madre y membrillo. Nos gustaría invitar a una almazara a explicar cómo la variedad de aceituna cambia el sabor de un plato.',
  request:'¿Qué zonas convendría estudiar fuera del núcleo urbano? Pedimos una reunión con Urbanismo y Turismo para contrastar usos del suelo, acceso y protección del paisaje.',
  next:'Preparar una ficha por parcela y consultar a las almazaras y guías que sugiera la oficina de turismo.',
  team:'Be om besked om landskapskrav och markanvändning. Undersök lokala olivkvarnar och hänvisning till GDR Subbética.'
 },
 almedinilla:{
  name:'Almedinilla',photo:'el-ruedo',heritage:'cerro-de-la-cruz',
  phone:'+34 957 703 085',site:'https://almedinilla.es/directorio/',
  headline:'Una mesa para entender El Ruedo',
  route:'El Cerro de la Cruz y la villa romana de El Ruedo permiten comparar un poblado ibérico con una explotación rural romana. Proponemos que las visitas se organicen con profesionales del municipio.',
  kitchen:'Pan, aceite, miel e higos sirven para conversar sobre alimentación antigua. El taller distinguiría los testimonios arqueológicos de nuestras adaptaciones culinarias.',
  request:'¿Con quién se deben revisar los itinerarios, los aforos y las zonas de protección arqueológica? Nos gustaría contrastar la propuesta con Cultura y Urbanismo.',
  next:'Consultar al equipo del museo sobre visitas en grupos pequeños y estudiar la compatibilidad de las parcelas sin intervenir en los yacimientos.',
  team:'Skilj en kulturutflykt från ett eventuellt arrende. Bekräfta museets gruppvillkor och diskutera FESTUM endast som en möjlighet.'
 },
 caravaca:{
  name:'Caravaca de la Cruz',photo:'caravaca',heritage:'vera-cruz',
  phone:'+34 968 702 000',site:'https://www.caravaca.org/',
  headline:'Una parada en el camino de la Vera Cruz',
  route:'Proponemos unir el casco histórico y el recinto de la Vera Cruz con una visita interpretada a La Encarnación. La historia medieval y la tradición peregrina se contarían por separado de las leyendas.',
  kitchen:'Arroz de Calasparra, ñora y miel de tomillo para una mesa del Noroeste. Un paseo por el casco histórico puede terminar con una degustación de yemas de Caravaca.',
  request:'¿Qué servicios faltan para peregrinos y viajeros en moto? Pedimos contrastar con Turismo y Urbanismo las rutas, el estacionamiento y las posibles ubicaciones.',
  next:'Revisar el acceso de emergencia, los horarios de los recursos patrimoniales y la conexión con guías y productores del Noroeste.',
  team:'Fråga om pilgrimsflöden utanför högsäsong, vattenförsörjning och parkering. Be om introduktion till regional turism och lokala guider.'
 }
};
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
export async function archive(file){
 const files={dossier:'project-dossier-en-es.pdf',kitchen:'romersk-gastronomi.pdf'};
 if(!Object.hasOwn(files,file))throw new HttpError(404,'Unknown document.');
 const name=files[file];
 return new Response(await readFile(new URL('../docs/'+name,import.meta.url)),{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+name+'"'}});
}
function picture(key){
 const p=photos[key];
 if(!p)return '<figure><img src="/assets/'+key+'.webp" alt=""><figcaption>Visualización del concepto · Proyecto en estudio</figcaption></figure>';
 return '<figure><img src="/'+p.src+'" alt=""><figcaption><a href="'+p.source+'">'+p.author+'</a> · <a href="'+p.licenseUrl+'">'+p.license+'</a> · Foto recortada</figcaption></figure>';
}
export function meeting(url){
 const id=url.searchParams.get('town'),mode=url.searchParams.get('mode');
 if(!Object.hasOwn(towns,id)||!['deck','brief'].includes(mode))throw new HttpError(404,'Unknown meeting.');
 const t=towns[id],brief=mode==='brief';
 const slides=[
 ['Propuesta familiar',t.headline,'Villa Gemina propone una estancia de cuatro días y tres noches en tiendas amuebladas. La cocina de inspiración romana sería el hilo conductor entre el campo, el comercio y el patrimonio de '+t.name+'.','Objetivo de hoy · Identificar interlocutores y acordar una primera consulta técnica.',t.photo],
 ['La experiencia','Cuatro días en el territorio','Día 1 · Llegada, acogida y primer encuentro con los sabores locales. Día 2 · Pan, taller de cocina y cena de inspiración romana.','Día 3 · Salida cultural y tiempo libre. Día 4 · Desayuno, productos de la zona y despedida. Las visitas dependen de disponibilidad.','food-retreat'],
 ['Patrimonio y gastronomía','Una visita que continúa en la mesa',t.route,t.kitchen,t.heritage],
 ['Turismo rural','Un grupo pequeño, varias formas de llegar','Estudiamos cinco tiendas para un máximo orientativo de diez huéspedes en el programa gastronómico. La zona de acampada independiente requiere un estudio de capacidad propio.','Rutas a pie, en bici y en moto por vías permitidas. Proponemos grupos reducidos, paradas en comercios locales y llegadas diurnas para limitar el ruido.','canvas-tents'],
 ['Medio ambiente','Proteger la parcela desde el primer día','Antes de elegir terreno se estudiarán agua potable, saneamiento, acceso de emergencia y riesgo de incendio. Se propone separar los residuos, recoger el aceite de cocina y proteger el suelo en el estacionamiento.','Se priorizarían equipos desmontables y un plan de retirada. La reutilización de agua y el compostaje quedarían sujetos a revisión técnica y autorización.','food-olives'],
 ['Economía local','Medir qué queda en el municipio','Queremos comprar a productores de la zona, contratar visitas con guías locales y ofrecer productos de temporada en una pequeña tienda y panadería.','Proponemos medir por trimestre las pernoctaciones fuera de temporada, las compras a proveedores locales en euros y las visitas contratadas. Son indicadores propuestos, sin resultados previstos garantizados.','food-bread'],
 ['Próximo paso','Una consulta antes de elegir terreno',t.request,t.next,t.photo]
 ];
 const summary=[['Estancia propuesta',slides[0][2]+' '+slides[3][2]],['Identidad local',t.route+' '+t.kitchen],['Beneficio local',slides[5][3]],['Viabilidad',slides[4][2]],['Petición al Ayuntamiento',t.request+' '+t.next]];
 const notice='Proyecto en estudio · Sin parcela, autorizaciones, financiación ni apertura confirmadas.';
 const content=brief?'<article><small>Villa Gemina · Ayuntamiento de '+t.name+'</small><h1>'+t.headline+'</h1>'+summary.map(([a,b])=>'<h2>'+a+'</h2><p>'+b+'</p>').join('')+'<footer>'+notice+'<br>Villa Gemina · villa-gemina.vercel.app</footer></article>':
 slides.map(([label,title,a,b,img],i)=>'<section id="p'+i+'"><div><small>Villa Gemina &nbsp; / &nbsp; '+t.name+' &nbsp; · &nbsp; '+(i+1)+' / '+slides.length+'</small><h3>'+label+'</h3><h1>'+title+'</h1><p>'+a+'</p><p>'+b+'</p><footer>'+notice+'<br>villa-gemina.vercel.app</footer></div>'+picture(img)+'</section>').join('');
 const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Villa Gemina · '+t.name+'</title><link rel="stylesheet" href="/meeting.css"><body class="'+mode+'"><nav><strong>VII &nbsp; VILLA GEMINA</strong>'+(brief?'':'<button id="prev">← Anterior</button><button id="next">Siguiente →</button><button id="full">Pantalla completa</button>')+'<button id="print">Imprimir / PDF</button></nav><main>'+content+'</main><script src="/meeting.js" defer></script></body></html>';
 return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}

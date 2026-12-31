// Style guide only. The catalogue has no producer or vintage identifiers.
// Each entry matches a stable SKU, not its position in the shop.
const notes={
 'caravaca-wine-1':[0,'Ripe blackberry, plum and dried herbs with a firm finish.','Mora madura, ciruela y hierbas secas con un final firme.','Mogna björnbär, plommon och torkade örter med tydlig strävhet i avslutningen.'],
 'caravaca-wine-2':[0,'Oak ageing can add cedar and sweet spice to dark cherry fruit.','La crianza en madera puede aportar cedro y especias dulces a la cereza negra.','Fatlagring kan ge toner av ceder och söta kryddor bakom de mörka körsbären.'],
 'caravaca-wine-3':[1,'A lively, fragrant rosé with redcurrant and wild strawberry notes.','Rosado vivo y aromático con notas de grosella roja y fresa silvestre.','Livlig rosé med doft av röda vinbär och smultron.'],
 'caravaca-wine-4':[2,'Delicate pear and citrus peel with a gentle floral scent.','Pera y piel de cítricos con un delicado aroma floral.','Mild päronfrukt, citrusskal och en lätt blommig doft.'],
 'caravaca-wine-5':[0,'Black cherries and blackberries with generous body and pronounced tannins.','Cereza negra y mora con mucho cuerpo y taninos marcados.','Svarta körsbär och björnbär med rik fyllighet och tydliga tanniner.'],
 'caravaca-wine-6':[0,'Syrah can bring black pepper and violet to the ripe plum fruit of Monastrell.','La syrah puede sumar pimienta negra y violeta a la ciruela madura de la monastrell.','Syrah kan ge svartpeppar och viol till Monastrells mogna plommonton.'],
 'caravaca-wine-7':[1,'Fresh raspberry and soft floral aromas with a juicy finish.','Frambuesa fresca y suaves notas florales con un final jugoso.','Färska hallon och en lätt blommighet med saftigt avslut.'],
 'caravaca-wine-8':[5,'Sweet and concentrated, reminiscent of blackberry preserve and dried cherries.','Dulce y concentrado, con recuerdos de confitura de mora y cerezas secas.','Söt och koncentrerad med drag av björnbärssylt och torkade körsbär.'],
 'priego-wine-9':[2,'A light, youthful white with orchard fruit and a hint of white blossom.','Blanco joven y ligero con fruta de huerta y un toque de flores blancas.','Ungt och lätt med toner av äpple, päron och vita blommor.'],
 'priego-wine-10':[3,'Ageing can give the white wine a rounder texture with notes of ripe apple and toast.','La crianza puede dar una textura redonda con notas de manzana madura y pan tostado.','Lagringen kan ge en rundare känsla med toner av moget äpple och rostat bröd.'],
 'priego-wine-11':[3,'Very dry and savoury with fresh almond and bread dough from ageing under flor.','Muy seco y sabroso, con almendra fresca y masa de pan de la crianza bajo velo de flor.','Mycket torrt med färsk mandel och en doft av bröddeg från lagringen under ett jästtäcke.'],
 'priego-wine-12':[4,'Dry and layered, with toasted hazelnut, a touch of yeast and a long finish.','Seco y complejo, con avellana tostada, un toque de levadura y final largo.','Torrt och nyanserat med rostad hasselnöt, ett stråk av jäst och lång eftersmak.'],
 'priego-wine-13':[4,'Oxidative ageing brings walnut, polished wood and spice to a rich, usually dry palate.','La crianza oxidativa aporta nuez, madera y especias a un vino amplio y normalmente seco.','Oxidativ lagring ger valnöt, trä och kryddor i ett fylligt, oftast torrt vin.'],
 'priego-wine-14':[4,'A fine hazelnut aroma leads to a broad, dry palate with a hint of orange peel.','Aroma fino de avellana y boca amplia y seca con un toque de piel de naranja.','Fin doft av hasselnöt följd av en fyllig, torr smak med en antydan till apelsinskal.'],
 'priego-wine-15':[5,'Sun-dried grapes give this velvety wine intense sweetness, fig and raisin flavours.','Las uvas pasificadas al sol dan dulzor intenso y sabores de higo y pasa con textura aterciopelada.','Soltorkade druvor ger intensiv sötma, sammetslen konsistens och smak av fikon och russin.'],
 'priego-wine-16':[4,'Sweet and rounded, combining toasted nuts with dried fruit and caramel.','Dulce y redondo, con frutos secos tostados, fruta pasificada y caramelo.','Sött och runt med rostade nötter, torkad frukt och kola.']
};
export function styleNote(p,l){
 const i=['en','es','sv'].indexOf(l);
 const [slot,...taste]=notes[p.id];
 const pick=(...s)=>s[i];
 const [source,href]=p.id.startsWith('priego')?['Montilla-Moriles','https://www.montillamoriles.es/vinos/']:p.id==='caravaca-wine-3'?['Vivino · Bodegas del Rosario','https://www.vivino.com/en/bodegas-del-rosario-bullas-monastrell-nino-de-las-uvas-rosado/w/3883740']:Number(p.id.split('-').pop())<5?['Bodegas del Rosario','https://bodegasdelrosario.es/nuestros-vinedos/']:['DOP Jumilla','https://jumilla.wine/en/blog/mad-for-monastrell/'];
 return {slot,taste:taste[i],heading:pick('Typical flavours','Perfil de sabor','Typisk smak'),pair:pick('Food pairing','Maridaje','Passar till'),caption:pick('Illustrative bottle. Producer and vintage confirmed on enquiry.','Botella ilustrativa. Consulta la bodega y la añada.','Exempelflaska. Fråga oss om producent och årgång.'),more:pick('Further reading','Más información','Läs mer'),source,href};
}

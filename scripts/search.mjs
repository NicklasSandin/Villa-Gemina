import {selection,groups as ranges,boundaries,translated} from '../assets/ranges.js';
import {stories} from './editorial.mjs';
const sectionNames={
oil:['Öle und Essig','Olie en azijn'],dairy:['Käse','Kaas'],meat:['Wurst und Schinken','Vleeswaren'],spice:['Gewürze','Specerijen'],gift:['Geschenke','Cadeaus'],bread:['Brot','Brood'],honey:['Honig','Honing'],olive:['Oliven','Olijven'],nut:['Nüsse und Feigen','Noten en vijgen'],sweet:['Süßes','Zoetigheden'],fruit:['Fruchtaufstriche und Obst','Jam en fruit'],rice:['Reis und Hülsenfrüchte','Rijst en peulvruchten'],veg:['Gemüse und Saucen','Groenten en sauzen'],red:['Rotwein','Rode wijn'],white:['Weißwein','Witte wijn'],rose:['Rosé','Rosé'],dessert:['Süßwein und Likörwein','Zoete en versterkte wijn']};
const concepts=[
['Modern interpretations of Roman art. Ask about scale, materials and finishes.','Interpretaciones modernas del arte romano. Consulta la escala, los materiales y el acabado.','Nutida tolkningar av romersk konst. Fråga om skala, material och ytbehandling.','Moderne Interpretationen römischer Kunst. Fragen Sie nach Maßstab, Material und Oberfläche.','Moderne interpretaties van Romeinse kunst. Vraag naar schaal, materialen en afwerking.'],
['A collection for the daily rituals of dressing, washing and unwinding.','Una colección para los rituales diarios de vestirse, asearse y descansar.','En kollektion för vardagens stunder, från morgonens klädval till kvällens vila.','Eine Auswahl für kleine Alltagsrituale vom Anziehen bis zur Abendruhe.','Een collectie voor dagelijkse rituelen, van aankleden tot ontspannen.'],
['An idea for the Spanish pantry. Ask us about ingredients, pack size and origin.','Una idea para la despensa española. Consulta ingredientes, formato y origen.','En idé för det spanska skafferiet. Fråga oss om innehåll, storlek och ursprung.','Eine Idee für die spanische Vorratskammer. Fragen Sie nach Zutaten, Menge und Herkunft.','Een idee voor de Spaanse voorraadkast. Vraag naar ingrediënten, inhoud en herkomst.'],
['Inspired by Spanish kitchens and shared tapas tables. Ask us about dimensions and care.','Inspirado en las cocinas españolas y las mesas de tapas. Consulta medidas y cuidados.','Inspirerat av spanska kök och gemensamma tapasbord. Fråga om mått och skötsel.','Inspiriert von spanischen Küchen und gemeinsamen Tapas-Abenden. Fragen Sie nach Maßen und Pflege.','Geïnspireerd op Spaanse keukens en gedeelde tapas. Vraag naar afmetingen en onderhoud.'],
['A keepsake inspired by the roads to Santiago and Caravaca.','Un recuerdo inspirado en los caminos a Santiago y Caravaca.','Ett minne från vägarna till Santiago och Caravaca.','Ein Andenken an die Wege nach Santiago und Caravaca.','Een aandenken aan de routes naar Santiago en Caravaca.'],
['For stops along the Spanish backroads. Leisure collection only, without protective functions.','Para las paradas en las carreteras secundarias de España. Colección de ocio sin función protectora.','För pauserna längs Spaniens småvägar. Fritidssortiment utan skyddsfunktion.','Für Pausen an Spaniens Nebenstraßen. Freizeitkollektion ohne Schutzfunktion.','Voor pauzes langs Spaanse binnenwegen. Vrijetijdscollectie zonder beschermende functie.']];
const previewText=['Preview only · AI illustration · Not available to order','Avance · Ilustración con IA · Aún no se puede pedir','Förhandsvisning · AI-illustration · Ännu inte beställningsbar','Vorschau · KI-Illustration · Noch nicht bestellbar','Voorbeeld · AI-illustratie · Nog niet te bestellen'];
const ask=['Ask about this item','Consultar por correo','Fråga om varan','Zum Artikel anfragen','Vraag over dit artikel'];
const journal=l=>'journal-'+l+'.html', look=(l,id)=>'preview-'+l+'-'+id+'.html';
const viewName=['Collections','Colecciones','Kollektioner','Kollektionen','Collecties'];
const storyPath=(l,s)=>'journal-'+l+'-'+s.slug+'.html';
const notes={
 "oil": [
  "Über warmes Sauerteigbrot träufeln und mit etwas Salz abschließen.",
  "Druppel over warm zuurdesembrood en voeg een beetje zout toe."
 ],
 "cheese": [
  "Mit feinen Scheiben Quittenbrot servieren.",
  "Serveer met dunne plakjes kweepeerpasta."
 ],
 "ham": [
  "Mit geriebenen Tomaten auf geröstetem Brot probieren.",
  "Probeer met geraspte tomaat op geroosterd brood."
 ],
 "saffron": [
  "Die Fäden in warmer Brühe ziehen lassen und zum Reis geben.",
  "Laat de draadjes trekken in warme bouillon en voeg toe aan rijst."
 ],
 "gift": [
  "Fragen Sie nach der aktuellen Zusammenstellung und einem gemeinsamen Versand.",
  "Vraag naar de actuele inhoud en verzending in één pakket."
 ],
 "panis-gemina": [
  "Eine dicke Scheibe rösten und mit Olivenöl beträufeln.",
  "Rooster een dikke snee en besprenkel met olijfolie."
 ],
 "panis-aureus": [
  "Mit mildem Käse probieren, damit der Safran zur Geltung kommt.",
  "Combineer met milde kaas zodat de saffraan goed uitkomt."
 ],
 "panis-olivarum": [
  "Zu einer kleinen Schale Tomatensuppe reichen.",
  "Serveer bij een kommetje tomatensoep."
 ],
 "panis-legionis": [
  "Dünn schneiden und mit gereiftem Käse belegen.",
  "Snijd dun en beleg met gerijpte kaas."
 ],
 "panis-mellitus": [
  "Mit frischem Ziegenkäse zum Frühstück probieren.",
  "Probeer bij het ontbijt met verse geitenkaas."
 ],
 "panis-artolaganus": [
  "Zu geschmortem Gemüse servieren und die Sauce damit aufnehmen.",
  "Serveer bij gestoofde groenten en dep er de saus mee op."
 ],
 "honey": [
  "In Naturjoghurt mit gerösteten Mandeln rühren.",
  "Roer door yoghurt met geroosterde amandelen."
 ],
 "olives": [
  "Vor dem Servieren mit etwas Zitronenschale verfeinern.",
  "Voeg voor het serveren wat citroenrasp toe."
 ],
 "almonds": [
  "Grob hacken und über geröstete Paprika streuen.",
  "Hak grof en strooi over geroosterde paprika."
 ],
 "herb-mix": [
  "Mit Öl verrühren und auf Ofenkartoffeln verteilen.",
  "Meng met olie en verdeel over aardappelen uit de oven."
 ],
 "pilgrim-box": [
  "Fragen Sie vor einer Wanderung nach Inhalt und Kühlbedarf.",
  "Vraag voor de wandeling naar de inhoud en benodigde koeling."
 ],
 "roman-date-bites": [
  "Zum Abschluss eines Tapas-Abends mit schwarzem Kaffee reichen.",
  "Serveer na de tapas met zwarte koffie."
 ],
 "priego-pestinos": [
  "Mit einer Tasse kräftigem Kaffee servieren.",
  "Serveer met een kop sterke koffie."
 ],
 "priego-hornazo": [
  "Fragen Sie nach der Saison und dem aktuellen Rezept.",
  "Vraag naar het seizoen en het huidige recept."
 ],
 "priego-orange-oil-cake": [
  "Mit frischen Orangenspalten zum Nachmittagskaffee reichen.",
  "Serveer met partjes sinaasappel bij de koffie."
 ],
 "priego-oil": [
  "Ein paar Tropfen auf kalten Salmorejo geben.",
  "Druppel over een kom koude salmorejo."
 ],
 "priego-turrolate": [
  "In kleine Stücke brechen und mit Espresso servieren.",
  "Breek in kleine stukjes en serveer bij espresso."
 ],
 "priego-goat-cheese": [
  "Mit Rosmarinhonig und einer Birnenspalte kombinieren.",
  "Combineer met rozemarijnhoning en een partje peer."
 ],
 "priego-membrillo": [
  "In dünnen Scheiben auf gereiftem Schafskäse probieren.",
  "Proef in dunne plakjes op gerijpte schapenkaas."
 ],
 "priego-rute-sweets": [
  "Fragen Sie vor dem Verschenken nach den saisonalen Sorten.",
  "Vraag welke soorten dit seizoen in het pakket zitten."
 ],
 "caravaca-alfajor": [
  "Zum Teilen halbieren und mit ungesüßtem Tee genießen.",
  "Halveer om te delen en serveer met ongezoete thee."
 ],
 "caravaca-pilgrim-bread": [
  "Mit Olivenpaste und gerösteter Paprika belegen.",
  "Beleg met olijvenpasta en geroosterde paprika."
 ],
 "caravaca-shield-biscuit": [
  "Zum Tee mit einer Schale Walnüsse reichen.",
  "Serveer bij de thee met een schaaltje walnoten."
 ],
 "caravaca-rice": [
  "Mit Gemüsebrühe und gerösteter Paprika zubereiten.",
  "Bereid met groentebouillon en geroosterde paprika."
 ],
 "caravaca-yemas": [
  "Eine kleine Süßigkeit zum Kaffee nach dem Mittagessen.",
  "Een kleine zoetigheid bij de koffie na de lunch."
 ],
 "caravaca-chorizo": [
  "Für die Tapasplatte schräg in dünne Scheiben schneiden.",
  "Snijd schuin in dunne plakjes voor de tapasplank."
 ],
 "caravaca-almonds": [
  "Als süßen Kontrast zu salzigen Oliven reichen.",
  "Serveer als zoet contrast bij zoute olijven."
 ],
 "caravaca-heritage-box": [
  "Fragen Sie nach den enthaltenen Spezialitäten und Geschenkoptionen.",
  "Vraag naar de specialiteiten en cadeauverpakking."
 ],
 "priego-picudo": [
  "Mit Hojiblanca auf zwei Stücken desselben Brotes vergleichen.",
  "Vergelijk met Hojiblanca op twee stukjes van hetzelfde brood."
 ],
 "priego-hojiblanca": [
  "Als letzten Schliff auf Toast mit Tomaten geben.",
  "Druppel als laatste over toast met tomaat."
 ],
 "priego-vinegar": [
  "Mit drei Teilen Olivenöl zu einer Vinaigrette verrühren.",
  "Klop met drie delen olijfolie tot een vinaigrette."
 ],
 "priego-black-olive": [
  "Dünn auf Crostini streichen und mit Tomate belegen.",
  "Smeer dun op crostini en beleg met tomaat."
 ],
 "priego-green-olive": [
  "Neben mildem Käse und frischem Brot servieren.",
  "Serveer naast milde kaas en vers brood."
 ],
 "priego-almond": [
  "Mit einer Tasse Kaffee und frischen Mandarinen reichen.",
  "Serveer met koffie en verse mandarijnen."
 ],
 "priego-palillos": [
  "Zum Frühstück in Milchkaffee tunken.",
  "Doop bij het ontbijt in koffie met melk."
 ],
 "priego-pinonate": [
  "In kleinen Portionen zu ungesüßtem Tee servieren.",
  "Serveer in kleine porties bij ongezoete thee."
 ],
 "priego-mostachos": [
  "Auf einem Gebäckteller mit Pestiños aus Priego kombinieren.",
  "Combineer op een schaal met pestiños uit Priego."
 ],
 "priego-fig-loaf": [
  "In dünne Scheiben schneiden und mit Schafskäse probieren.",
  "Snijd in dunne plakjes en proef met schapenkaas."
 ],
 "priego-orange": [
  "Auf warmes Butterbrot streichen oder in Joghurt rühren.",
  "Smeer op warme toast met boter of roer door yoghurt."
 ],
 "priego-quince-jam": [
  "Zu Frischkäse auf knusprigem Brot servieren.",
  "Serveer met roomkaas op knapperig brood."
 ],
 "priego-rosemary": [
  "Mit dem Ziegenkäse aus der Subbética probieren.",
  "Probeer met geitenkaas uit de Subbética."
 ],
 "priego-chickpeas": [
  "Nach dem Garen mit Paprika, Petersilie und Öl anmachen.",
  "Meng na het koken met paprika, peterselie en olie."
 ],
 "priego-lomo": [
  "Für Tapas dünn schneiden und mit grünen Oliven kombinieren.",
  "Snijd dun voor tapas en combineer met groene olijven."
 ],
 "priego-sheep": [
  "Mit Feigenbrot oder Quittenpaste servieren.",
  "Serveer met vijgenbrood of kweepeerpasta."
 ],
 "caravaca-paprika": [
  "Über Kichererbsen mit Olivenöl streuen.",
  "Strooi over kikkererwten met olijfolie."
 ],
 "caravaca-nora": [
  "Einweichen und das Fruchtfleisch für Reisgerichte auskratzen.",
  "Week de paprika en schraap het vruchtvlees eruit voor rijstgerechten."
 ],
 "caravaca-nora-paste": [
  "Mit der Zwiebel-Tomaten-Basis für Reis verrühren.",
  "Roer door de basis van ui en tomaat voor rijst."
 ],
 "caravaca-bomba": [
  "Mit Artischocken und Ñora zu einem Gemüsegericht kombinieren.",
  "Combineer met artisjokken en ñora voor een groenterijstschotel."
 ],
 "caravaca-peach": [
  "Abtropfen lassen und mit Naturjoghurt servieren.",
  "Laat uitlekken en serveer met yoghurt."
 ],
 "caravaca-apricot": [
  "Auf einem Stück geröstetem Pilgerbrot probieren.",
  "Probeer op een geroosterd sneetje pelgrimsbrood."
 ],
 "caravaca-lemon": [
  "Mit Frischkäse auf einer Scheibe Toast kombinieren.",
  "Combineer met roomkaas op toast."
 ],
 "caravaca-capers": [
  "Grob hacken und unter den Tomatensalat heben.",
  "Hak grof en meng door een tomatensalade."
 ],
 "caravaca-caperberries": [
  "Auf kleinen Spießen mit Oliven servieren.",
  "Serveer aan kleine prikkers met olijven."
 ],
 "caravaca-artichokes": [
  "Mit Zitrone und etwas Olivenöl anrichten.",
  "Serveer met citroen en een beetje olijfolie."
 ],
 "caravaca-peppers": [
  "In Streifen mit gehackten Mandeln servieren.",
  "Serveer in reepjes met gehakte amandelen."
 ],
 "caravaca-tomato": [
  "Als Grundlage für ein Pfannengericht mit Gemüse verwenden.",
  "Gebruik als basis voor een groentepannetje."
 ],
 "caravaca-pisto": [
  "Mit knusprigem Brot und einem Spiegelei anrichten.",
  "Serveer met knapperig brood en een gebakken ei."
 ],
 "caravaca-wine-cheese": [
  "Mit einem kleinen Stück Quittenbrot probieren.",
  "Probeer met een stukje kweepeerpasta."
 ],
 "caravaca-thyme": [
  "Einen Tropfen auf gereiften Käse geben.",
  "Druppel een beetje op gerijpte kaas."
 ],
 "caravaca-anise": [
  "Zum Frühstück mit Milchkaffee servieren.",
  "Serveer bij het ontbijt met koffie met melk."
 ],
 "caravaca-wine-1": [
  "Zum Vergleich mit der Variante aus Jumilla anfragen.",
  "Vraag ook naar de variant uit Jumilla om te vergelijken."
 ],
 "caravaca-wine-2": [
  "Fragen Sie nach Reifezeit und Jahrgang dieser Crianza.",
  "Vraag naar de rijpingstijd en het oogstjaar van deze crianza."
 ],
 "caravaca-wine-3": [
  "Als Begleitung zu gerösteten Paprikaschoten in Betracht ziehen.",
  "Overweeg bij geroosterde paprika."
 ],
 "caravaca-wine-4": [
  "Fragen Sie nach dem Macabeo aus Bullas zu hellen Fischgerichten.",
  "Vraag naar Macabeo uit Bullas bij witte vis."
 ],
 "caravaca-wine-5": [
  "Mit der Monastrell-Auswahl aus Bullas vergleichen.",
  "Vergelijk met de Monastrell uit Bullas."
 ],
 "caravaca-wine-6": [
  "Fragen Sie nach dem Anteil der beiden Rebsorten.",
  "Vraag naar de verhouding tussen beide druivenrassen."
 ],
 "caravaca-wine-7": [
  "Für einen Vergleich mit dem Rosado aus Bullas anfragen.",
  "Vraag ook naar de rosado uit Bullas om te vergelijken."
 ],
 "caravaca-wine-8": [
  "Als Begleitung zu dunkler Schokolade in Betracht ziehen.",
  "Overweeg bij pure chocolade."
 ],
 "priego-wine-9": [
  "Fragen Sie nach dem aktuellen Jahrgang dieses jungen Weins.",
  "Vraag naar de nieuwste jaargang van deze jonge wijn."
 ],
 "priego-wine-10": [
  "Fragen Sie nach Ausbau und Reifedauer.",
  "Vraag naar de rijpingswijze en rijpingsduur."
 ],
 "priego-wine-11": [
  "Als Begleitung zu grünen Oliven und Mandeln in Betracht ziehen.",
  "Overweeg bij groene olijven en amandelen."
 ],
 "priego-wine-12": [
  "Für eine Kombination mit einer Pilzpfanne anfragen.",
  "Vraag naar deze stijl bij gebakken paddenstoelen."
 ],
 "priego-wine-13": [
  "Als Begleitung zu geschmortem Fleisch in Betracht ziehen.",
  "Overweeg bij gestoofd vlees."
 ],
 "priego-wine-14": [
  "Fragen Sie nach den Unterschieden zu Oloroso und Amontillado.",
  "Vraag naar de verschillen met oloroso en amontillado."
 ],
 "priego-wine-15": [
  "Als Begleitung zu Feigenbrot oder Vanilleeis in Betracht ziehen.",
  "Overweeg bij vijgenbrood of vanille-ijs."
 ],
 "priego-wine-16": [
  "Fragen Sie nach dem Süßegrad der verfügbaren Abfüllung.",
  "Vraag naar de zoetheid van de beschikbare botteling."
 ],
 "greek-thyme": [
  "Mit Thymianhonig aus Murcia auf demselben Joghurt vergleichen.",
  "Vergelijk met tijmhoning uit Murcia op dezelfde yoghurt."
 ],
 "caravaca-cordiales": [
  "Zum Kaffee mit den Erdnuss-Cordiales vergleichen.",
  "Vergelijk bij de koffie met de pindacordiales."
 ],
 "caravaca-cacahuete": [
  "Zum Vergleich mit der Mandelvariante servieren.",
  "Serveer samen met de amandelvariant om te vergelijken."
 ],
 "caravaca-magdalenas": [
  "Zum Frühstück mit einer Tasse Milchkaffee reichen.",
  "Serveer bij het ontbijt met koffie met melk."
 ],
 "caravaca-cabello": [
  "Mit einer Scheibe frischer Orange zum Tee probieren.",
  "Probeer bij de thee met een schijfje sinaasappel."
 ],
 "caravaca-pelado": [
  "In der Pfanne für eine rustikale Sauce zerdrücken.",
  "Druk in de pan fijn voor een grove tomatensaus."
 ],
 "caravaca-romana": [
  "Mit einem Spritzer Zitrone als Vorspeise anrichten.",
  "Serveer als voorgerecht met een beetje citroen."
 ],
 "priego-sin-azucar": [
  "Mit Schafskäse und Walnüssen kombinieren.",
  "Combineer met schapenkaas en walnoten."
 ],
 "priego-porciones": [
  "Als kleine Portion zur Käseplatte reichen.",
  "Serveer als kleine portie bij de kaasplank."
 ],
 "priego-milflores": [
  "Zum Süßen eines Joghurts mit Mandeln verwenden.",
  "Gebruik in yoghurt met amandelen."
 ],
 "priego-romero": [
  "Mit einer dünnen Scheibe Feigenbrot servieren.",
  "Serveer met een dun plakje vijgenbrood."
 ],
 "priego-torta": [
  "Mit frischem Brot und einem kleinen Löffel Honig probieren.",
  "Probeer met vers brood en een lepeltje honing."
 ],
 "priego-vinagre-px": [
  "Tropfenweise in die Vinaigrette für geröstete Paprika geben.",
  "Voeg druppelsgewijs toe aan de dressing voor geroosterde paprika."
 ]
};
const textFor=(p,l)=>['de','nl'].includes(l)?notes[p.id][l==='de'?0:1]:p.description[l];
import {styleNote} from './wine-notes.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {retailItems} from '../data/retail.js';
import {sections} from '../data/deli.js';

const base='https://www.villagemina.store/';
const languages=['en','es','sv','de','nl'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const structured=obj=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj}).replaceAll('<','\\u003c')+'</script>';
const image=p=>'assets/shop/'+p.id+'.webp';
const product=(l,p)=>'product-'+l+'-'+p.id+'.html';
const guide=l=>'catalog-'+l+'.html';
const links=languages.map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+guide(l)+'">').join('');
const texts={
 de:['Spanische Feinkost','Produktführer','Zum Shop (Englisch)','Weine nur auf Anfrage. Verfügbarkeit, Versand und Gesamtpreis bestätigen wir vor der Zahlung.','KI-Illustration','Im Shop ansehen (Englisch)','EU-Versand','Abbildungen sind Beispiele. Bitte Zutaten, Allergene und Verpackung vor dem Kauf prüfen.'],
 nl:['Spaanse delicatessen','Productgids','Naar de winkel (Engels)','Wijn alleen op aanvraag. We bevestigen voorraad, verzending en totaalprijs vóór betaling.','AI-illustratie','Bekijk in de winkel (Engels)','Levering binnen de EU','Voorbeeldafbeeldingen. Controleer ingrediënten, allergenen en verpakking voor aankoop.'],
 sv:['Spanska delikatesser','Produktguide','Till webbutiken','Viner visas endast för förfrågningar. Vi bekräftar lager, frakt och totalpris innan du betalar.','AI-illustration','Visa i butiken','Leverans inom EU','Produktbilderna är illustrationer. Kontrollera innehåll, allergener och förpackning innan du bekräftar köpet.'],
 es:['Delicias de España','Guía de productos','Ir a la tienda','Los vinos solo admiten consultas. Confirmamos disponibilidad, envío y precio total antes del pago.','Ilustración con IA','Ver en la tienda','Envíos a la UE','Las imágenes son ilustrativas. Confirma ingredientes, alérgenos y presentación antes de comprar.'],
 en:['Spanish delicacies','Product guide','Visit the shop','Wines are for enquiries only. We confirm availability, shipping and the total before payment.','AI illustration','View in shop','EU delivery','Images are illustrative. Confirm ingredients, allergens and packaging before ordering.']
};
function social(path,title,desc,picture){
 return '<link rel="canonical" href="'+base+path+'">'+Object.entries({'og:title':title,'og:description':desc,'og:url':base+path,'og:type':'website','og:site_name':'Villa Gemina','og:image':base+picture,'twitter:card':'summary_large_image'}).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+esc(v)+'">').join('\n');
}
// Only the original illustrated collection. Remove a SKU when replacing it with photography.
const illustrated=new Set('almonds caravaca-alfajor caravaca-almonds caravaca-anise caravaca-apricot caravaca-artichokes caravaca-bomba caravaca-cabello caravaca-cacahuete caravaca-caperberries caravaca-capers caravaca-chorizo caravaca-cordiales caravaca-heritage-box caravaca-lemon caravaca-magdalenas caravaca-nora caravaca-nora-paste caravaca-paprika caravaca-peach caravaca-pelado caravaca-peppers caravaca-pilgrim-bread caravaca-pisto caravaca-rice caravaca-romana caravaca-shield-biscuit caravaca-thyme caravaca-tomato caravaca-wine-1 caravaca-wine-2 caravaca-wine-3 caravaca-wine-4 caravaca-wine-5 caravaca-wine-6 caravaca-wine-7 caravaca-wine-8 caravaca-wine-cheese caravaca-yemas cheese gift greek-thyme ham herb-mix honey oil olives panis-artolaganus panis-aureus panis-gemina panis-legionis panis-mellitus panis-olivarum pilgrim-box priego-almond priego-black-olive priego-chickpeas priego-fig-loaf priego-goat-cheese priego-green-olive priego-hojiblanca priego-hornazo priego-lomo priego-membrillo priego-milflores priego-mostachos priego-oil priego-orange priego-orange-oil-cake priego-palillos priego-pestinos priego-picudo priego-pinonate priego-porciones priego-quince-jam priego-romero priego-rosemary priego-rute-sweets priego-sheep priego-sin-azucar priego-torta priego-turrolate priego-vinagre-px priego-vinegar priego-wine-10 priego-wine-11 priego-wine-12 priego-wine-13 priego-wine-14 priego-wine-15 priego-wine-16 priego-wine-9 roman-date-bites saffron'.split(' '));
function labelIllustration(bytes){
 if(bytes.toString('ascii',12,16)!=='VP8 ')return bytes;
 const meta=Buffer.from('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>');
 const extended=Buffer.alloc(18);
 extended.write('VP8X');extended.writeUInt32LE(10,4);extended[8]=4;
 for(const offset of [0,1])extended.writeUIntLE((bytes.readUInt16LE(26+offset*2)&16383)-1,12+offset*3,3);
 const chunk=Buffer.alloc(8);chunk.write('XMP ');chunk.writeUInt32LE(meta.length,4);
 const file=Buffer.concat([bytes.subarray(0,12),extended,bytes.subarray(12),chunk,meta,Buffer.alloc(meta.length%2)]);
 file.writeUInt32LE(file.length-8,4);
 return file;
}
export async function publishSearch(dir){
 const write=(file,data)=>writeFile(join(dir,file),data);
 const bottles='assets/bottles.webp';
 await write(bottles,labelIllustration(await readFile(join(dir,bottles))));
 for(const [id] of selection){
 const file='assets/look/'+id+'.webp';
 await write(file,labelIllustration(await readFile(join(dir,file))));
 }
 const seen=new Set();
 for(const p of retailItems){
  if(seen.has(p.id)||!sections[p.section])throw Error('Check section or SKU '+p.id);
  seen.add(p.id);
  const bytes=await readFile(join(dir,image(p)));
  if(illustrated.has(p.id))await write(image(p),labelIllustration(bytes));
  if(bytes.toString('ascii',8,12)!=='WEBP'||bytes.length<1000)throw Error('Missing image '+p.id);
 }
 const pages={'index.html':'starters','shop.html':'starters','destinations.html':'olive-grove','priego.html':'locations/priego','caravaca.html':'locations/caravaca','booking.html':'canvas-tents'};
 const xml=[];
 const guides=languages.map(l=>'<a href="/'+guide(l)+'" hreflang="'+l+'" lang="'+l+'">'+texts[l][1]+'</a>').join(' · ');
 for(const [file,photo] of Object.entries(pages)){
  const path=file==='index.html'?'':file;
  let html=await readFile(join(dir,file),'utf8');
  const title=html.match(/<title>(.*?)<\/title>/i)[1].replaceAll('&amp;','&');
  const desc=html.match(/name="description" content="([^"]+)"/i)[1];
  let tags=social(path,title,desc,'assets/'+photo+'.webp');
  if(!path)tags+=structured({'@type':'WebSite',name:'Villa Gemina',url:base,inLanguage:languages});
  if(file==='index.html')html=html.replace('<a href="admin.html"','<a href="journal-en.html">Villa Gemina Journal</a><a href="admin.html"');
  if(file==='shop.html'){
   html=html.replace('<!--READS-->','<nav class="vg-reads" aria-label="Villa Gemina Journal"><a href="journal-en.html" id="vg-journal">Villa Gemina Journal</a><a href="catalog-de.html" hreflang="de" lang="de">Katalog auf Deutsch</a><a href="catalog-nl.html" hreflang="nl" lang="nl">Nederlandse catalogus</a></nav>');
   tags+=structured({'@type':'CollectionPage',name:title,url:base+path,description:desc,hasPart:languages.map(l=>({'@type':'WebPage',url:base+guide(l),name:texts[l][1],inLanguage:l}))});
   html=html.replace('<main>','<main><noscript><p>'+guides+'</p></noscript>');
  }
  html=html.replace(/<link rel="canonical"[^>]*>/g,'').replace('</head>',tags+'</head>');
  await write(file,html);
  xml.push('<url><loc>'+base+path+'</loc></url>');
 }
 for(const [index,l] of languages.entries()){
  const [title,subtitle,cta,notice,label,more,shipping,illustrations]=texts[l];
  const path=guide(l),shopLang=index<3?l:'en',name=p=>index<3?p['name_'+l]:translated[p.id][index-3],desc=title+' · '+shipping+'. '+notice;
  const groups=Object.keys(sections).filter(k=>retailItems.some(p=>p.section===k));
  const products=groups.flatMap(k=>retailItems.filter(p=>p.section===k));
  const list=structured({'@type':'ItemList',name:title,numberOfItems:products.length,itemListElement:products.map((p,i)=>({'@type':'ListItem',position:i+1,name:name(p),url:base+product(l,p),image:base+image(p)}))});
  const anchor=k=>esc(index<3?sections[k][index]:sectionNames[k][index-3]);
  const navLinks='<nav style="margin:1.5rem 0;text-decoration:underline"><a href="'+journal(l)+'">Villa Gemina Journal</a><a href="'+path+'#collections">'+viewName[index]+'</a></nav>';
  const previewTitle=['Collection preview','Avance de colecciones','Förhandsvisning av kollektioner','Kollektionsvorschau','Voorproefje van de collecties'][index];
  const illustration=id=>'assets/look/'+id+'.webp';
  const anchorFor=(href,txt)=>'<a href="'+href+'">'+esc(txt)+'</a>';
  const thumb=(href,txt,pic)=>'<article><a href="'+href+'"><img src="'+pic+'" alt="'+esc(txt)+'" loading="lazy" width="303" height="303" style="max-width:100%;height:auto;border-radius:9px"><h3>'+esc(txt)+'</h3></a></article>';
  const display=async(route,title,desc,pic,body,type='WebPage')=>{
   const file=route(l),url=base+file;
   const alternate=languages.map(k=>'<link rel="alternate" hreflang="'+k+'" href="'+base+route(k)+'">').join('');
   const locale=languages.map(k=>'<a hreflang="'+k+'" lang="'+k+'" href="'+route(k)+'">'+k.toUpperCase()+'</a>').join(' · ');
   const schema=structured({'@type':type,url,name:title,headline:title,description:desc,image:base+pic,inLanguage:l});
   await write(file,`<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Villa Gemina</title><meta name="description" content="${esc(desc)}"><link rel="stylesheet" href="styles.css">${alternate}${social(file,title,desc,pic)}${schema}</head><body class="guide"><header><a class="brand" href="/">VILLA GEMINA</a><nav>${locale}</nav></header><main><nav><a href="${path}">${subtitle}</a> · <a href="${journal(l)}">Villa Gemina Journal</a></nav><h1>${esc(title)}</h1>${body}</main></body></html>`);
   xml.push('<url><loc>'+url+'</loc><image:image><image:loc>'+base+pic+'</image:loc></image:image></url>');
  };
  const cards=stories.map(s=>thumb(storyPath(l,s),s.copy[index][0],'assets/shop/'+s.items[0]+'.webp')).join('');
  await display(journal,'Villa Gemina Journal',stories.map(s=>s.copy[index][0]).join(' · '),'assets/shop/priego-oil.webp','<div class="guide-grid">'+cards+'</div>'+navLinks,'CollectionPage');
  for(const s of stories){
   const [headline,...paras]=s.copy[index],pic='assets/shop/'+s.items[0]+'.webp';
   const items=s.items.map(id=>products.find(p=>p.id===id));
   await display(k=>storyPath(k,s),headline,paras[0],pic,'<div class="guide-grid"><figure class="sku-photo"><img width="303" height="303" src="'+pic+'" alt="'+esc(name(items[0]))+'"><figcaption>'+label+'</figcaption></figure><div>'+paras.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></div><h2>'+subtitle+'</h2><div class="guide-grid">'+items.map(p=>thumb(product(l,p),name(p),image(p))).join('')+'</div>'+navLinks,'Article');
  }
  let showcase='<section id="collections"><h2>'+previewTitle+'</h2><p>'+previewText[index]+'</p>';
  for(const [g,group] of ranges.entries()){
   const subset=selection.slice(boundaries[g],boundaries[g+1]);
   showcase+='<section id="range-'+g+'"><h2>'+esc(group)+'</h2><div class="guide-grid">'+subset.map(row=>thumb(look(l,row[0]),row[index+1],illustration(row[0]))).join('')+'</div></section>';
   for(const row of subset){
    const id=row[0],n=row[index+1],pic=illustration(id),intro=concepts[g][index];
    const email='mailto:nicklassanddin@gmail.com?subject='+encodeURIComponent('Villa Gemina · '+group+' · '+n);
    const related=subset.filter(r=>r!==row).map(r=>anchorFor(look(l,r[0]),r[index+1])).join(' · ');
    const sentence=n+' · '+group+'. '+intro+' '+previewText[index];
    await display(k=>look(k,id),n+' · '+group,sentence,pic,`<div class="guide-grid"><img style="width:100%;height:auto;max-width:410px;border-radius:12px" width="412" height="412" src="${pic}" alt="${esc(n)} · ${label}"><div><p class="eyebrow">${previewTitle}</p><p>${intro}</p><p><strong>${previewText[index]}</strong></p><a class="btn dark" href="${email}">${ask[index]} ↗</a></div></div><h2><a href="${path}#range-${g}">${esc(group)}</a></h2><nav>${related}</nav>`);
   }
  }
  showcase+='</section>';

  for(const p of products){
   const file=product(l,p), titleLine=name(p)+' | Villa Gemina';
   const url=base+file, summary=name(p)+' · '+anchor(p.section)+'. '+textFor(p,l);
   const alt=languages.map(k=>'<link rel="alternate" hreflang="'+k+'" href="'+base+product(k,p)+'">').join('');
   const switcher=languages.map(k=>'<a lang="'+k+'" hreflang="'+k+'" href="'+product(k,p)+'">'+k.toUpperCase()+'</a>').join(' · ');
   const crumbs=structured({'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:title,item:base+path},
    {'@type':'ListItem',position:2,name:name(p),item:url}
   ]});
   // Enquiries have no published offer. Do not invent availability or ratings.
   const page=structured({'@type':'WebPage',url,name:name(p),description:summary,inLanguage:l,
    primaryImageOfPage:{'@type':'ImageObject',contentUrl:base+image(p),caption:label+' · '+name(p)}});
   const article=stories.find(s=>s.items.includes(p.id));
   const related=products.filter(q=>q.section===p.section&&q.id!==p.id).slice(0,4)
    .map(q=>'<a href="'+product(l,q)+'">'+esc(name(q))+'</a>').join('');
   const wine=p.wine&&index<3?styleNote(p,l):null;
   const bottle=wine?`<div role="img" aria-label="${label} · ${wine.caption}" style="flex:0 0 24%;background:url('assets/bottles.webp') ${[2.5,21.5,40.5,59.5,78.5,97.5][wine.slot]}% center/625% auto no-repeat"></div>`:'';
   const tasting=wine?`<strong>${wine.heading}</strong><p>${wine.taste}</p><strong>${wine.pair}</strong>`:'';
   const reading=wine?`<p><small>${wine.caption} <a style="text-decoration:underline" href="${wine.href}">${wine.more} · ${wine.source}</a></small></p>`:'';
   const terms=p.wine?notice:notice.slice(notice.indexOf('. ')+2);
   await write(file,`<!doctype html><html lang="${l}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titleLine)}</title><meta name="description" content="${esc(summary)}">
<link rel="stylesheet" href="styles.css">${alt}${social(file,titleLine,summary,image(p))}${crumbs}${page}</head>
<body class="guide"><header><a class="brand" href="/">VILLA GEMINA</a><nav>${switcher}</nav></header>
<main><nav><a href="${path}">${title}</a> › <a href="${path}#group-${p.section}">${anchor(p.section)}</a></nav>
<h1>${esc(name(p))}</h1><div class="guide-grid">
<figure class="sku-photo" style="display:flex;align-items:stretch;max-width:${wine?400:303}px;align-self:start">${bottle}<img style="width:${wine?76:100}%;align-self:center" width="303" height="303" src="${image(p)}" alt="${esc(name(p))} · ${label}"><figcaption>${label}</figcaption></figure>
<div>${tasting}<p>${esc(textFor(p,l))}</p><a class="btn dark" href="shop.html?lang=${shopLang}&amp;product=${p.id}">${more} →</a>
<p><strong>${shipping}</strong></p><p>${terms}</p><small>${illustrations}</small>${reading}</div></div>
<h2><a href="${path}#group-${p.section}">${anchor(p.section)}</a></h2><nav>${related}</nav>${article?`<p><a style="text-decoration:underline" href="${storyPath(l,article)}">${esc(article.copy[index][0])}</a></p>`:""}${navLinks}</main></body></html>`);
   xml.push('<url><loc>'+url+'</loc><image:image><image:loc>'+base+image(p)+'</image:loc></image:image></url>');
  }
  const card=p=>'<article id="'+p.id+'"><a href="'+product(l,p)+'"><figure class="sku-photo"><img loading="lazy" width="303" height="303" src="'+image(p)+'" alt="'+esc(name(p))+' · '+label+'"><figcaption>'+label+'</figcaption></figure></a><h3><a href="'+product(l,p)+'">'+esc(name(p))+'</a></h3><p>'+esc(textFor(p,l))+'</p><a href="shop.html?lang='+shopLang+'&amp;product='+p.id+'">'+more+' →</a></article>';
  await write(path,'<!doctype html><html lang="'+l+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | '+subtitle+' · Villa Gemina</title><meta name="description" content="'+esc(desc)+'"><link rel="stylesheet" href="styles.css">'+links+social(path,title,desc,'assets/starters.webp')+list+'</head><body class="guide"><header><a class="brand" href="/">VILLA GEMINA</a><nav>'+guides+'</nav></header><main><p class="eyebrow">'+subtitle+' · '+shipping+'</p><h1>'+title+'</h1><a class="btn dark" href="shop.html?lang='+shopLang+'">'+cta+' →</a><p>'+notice+' '+illustrations+'</p>'+navLinks+'<nav>'+groups.map(k=>'<a href="#group-'+k+'">'+anchor(k)+'</a>').join('')+'</nav>'+groups.map(k=>'<section id="group-'+k+'"><h2>'+anchor(k)+'</h2><div class="guide-grid">'+products.filter(p=>p.section===k).map(card).join('\n')+'</div></section>').join('\n')+showcase+'</main></body></html>');
  xml.push('<url><loc>'+base+path+'</loc>'+products.map(p=>'<image:image><image:loc>'+base+image(p)+'</image:loc></image:image>').join('')+'</url>');
 }
 await write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+xml.join('\n')+'\n</urlset>');
 await write('robots.txt','User-agent: *\nAllow: /\nAllow: /api/gemina?action=catalog\nDisallow: /api/\nSitemap: '+base+'sitemap.xml\n');
 const summary=['# Villa Gemina','','> Spanish delicatessen with delivery within the EU. Rural stays, camping and motorcycle trips in Spain are planned, with no confirmed opening dates.','','## Shop','','- [Shop]('+base+'shop.html): Current selection and indicative prices in EUR. Customers request a quote. Availability, shipping, allergens and the total must be confirmed before payment. Wine is enquiry only. Product images are AI illustrations, not verified packaging.',...languages.map(l=>'- ['+texts[l][1]+']('+base+guide(l)+'): '+texts[l][0]),'','## Journal and previews',...languages.map(l=>'[Journal '+l+']('+base+journal(l)+')'),'Preview pages are concepts only. No orders or availability claims.','','## Planned destinations','','- [Destinations]('+base+'destinations.html)','- [Priego de Córdoba]('+base+'priego.html)','- [Caravaca de la Cruz]('+base+'caravaca.html)',''].join('\n');
 for(const f of ['llms.txt','llm.txt'])await write(f,summary);
}


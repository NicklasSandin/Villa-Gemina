const titles=[["Map of Roman Hispania","Mapa de la Hispania romana","Karta över romerska Hispania"],["Legionary eagle print","Lámina del águila legionaria","Konsttryck med legionens örn"],["Ceres art print","Lámina de Ceres","Konsttryck med Ceres"],["Roman pendant","Colgante romano","Romerskt hänge"],["Denarius replica","Réplica de denario","Replik av en denar"],["Minerva bust","Busto de Minerva","Minervabyst"],["Bronze relief replica","Reproducción de relieve en bronce","Bronsrelief i antik stil"],["Hemp and cotton T-shirt","Camiseta de cáñamo y algodón","T-shirt i hampa och bomull"],["Linen shirt","Camisa de lino","Linneskjorta"],["Linen towels","Toallas de lino","Linnehanddukar"],["Linen apron","Delantal de lino","Linneförkläde"],["Olive oil soap","Jabón de aceite de oliva","Olivoljetvål"],["Olive oil hand cream","Crema de manos con aceite de oliva","Handkräm med olivolja"],["Pink bath salts","Sales de baño rosas","Rosa badsalt"],["Himalayan salt lamp","Lámpara de sal del Himalaya","Saltlampa av Himalayasalt"],["Extra virgin olive oil","Aceite de oliva virgen extra","Extra jungfruolivolja"],["Garlic and chilli oil","Aceite con ajo y guindilla","Olja med vitlök och chili"],["Infused oil trio","Trío de aceites aromatizados","Tre smaksatta oljor"],["Orange blossom honey","Miel de azahar","Apelsinblomshonung"],["Saffron threads","Azafrán en hebra","Saffranstrådar"],["Dried ñora peppers","Ñoras secas","Torkad ñora"],["Whole cayenne peppers","Cayena en rama","Hel torkad cayennechili"],["Tuna belly in olive oil","Ventresca en aceite de oliva","Tonfiskbuk i olivolja"],["Artichokes in olive oil","Alcachofas en aceite de oliva","Kronärtskockor i olivolja"],["Spanish pantry basket","Cesta de la despensa","Spansk presentkorg"],["Tapas selection","Cesta de tapas","Tapaskorg"],["Terracotta casserole","Cazuela de barro","Lergryta"],["Tapas bowls","Cazuelitas para tapas","Tapasskålar"],["Ceramic serving platter","Fuente de cerámica","Serveringsfat i keramik"],["Olive wood board","Tabla de olivo","Skärbräda i olivträ"],["Kitchen apron","Delantal de cocina","Köksförkläde"],["Blue and white mug","Taza azul y blanca","Blåvit keramikmugg"],["Salt cooking block","Placa de sal para cocinar","Grillsten av salt"],["Pilgrim bracelet","Pulsera peregrina","Pilgrimsarmband"],["Camino magnets","Imanes del Camino","Kylskåpsmagneter från Camino"],["Caravaca magnet","Imán de Caravaca","Caravaca-magnet"],["Templar cross mug","Taza con cruz templaria","Mugg med tempelriddarkors"],["Hiking top","Camiseta de senderismo","Vandringströja"],["Camino art map","Mapa artístico del Camino","Karttryck över Camino"],["Scallop shell tote","Bolsa con vieira","Tygkasse med pilgrimsmussla"],["Travel journal","Diario de viaje","Resedagbok"],["Motorcycle T-shirt","Camiseta motera","MC-tröja"],["Bandana and neck warmer","Bandana y braga de cuello","Bandana och tubhalsduk"],["Riders cap","Gorra motera","MC-keps"],["Enamel camping mug","Taza esmaltada de camping","Emaljmugg för camping"],["Route art print","Lámina de ruta","Ruttkarta som konsttryck"],["Weekend bag","Bolsa de viaje","Weekendväska"]],collections=['Imperium Romanum','Ceres · Natural Living','Hispania Gourmet','Villa Gemina Cocina','Camino & Templarios','Via Romana Riders'];
const starts=[0,7,15,26,33,41,47],root=document.getElementById('collections');
let current=-1;
function make(tag,label,cls){
 const node=document.createElement(tag);
 if(label)node.textContent=label;
 if(cls)node.className=cls;
 return node;
}
function render(){
 const lang=({en:0,es:1,sv:2})[document.documentElement.lang]??0;
 const title=['Preview our collections','Avance de colecciones','Förhandsvisning av kollektioner'][lang];
 const nav=make('nav'),grid=make('div',null,'vg-grid');
 nav.setAttribute('aria-label',title);
 grid.id='vg-preview';
 root.replaceChildren(make('h2',title),nav);
 collections.forEach((name,i)=>{
   const b=make('button',name);b.type='button';b.setAttribute('aria-pressed',String(i===current));b.setAttribute('aria-controls',grid.id);
   b.onclick=()=>{current=current===i?-1:i;render();root.querySelectorAll('button')[i].focus({preventScroll:true})};
   nav.append(b);
 });
 if(current>=0){
   const notice=make('p',['Ideas under review. AI illustrations show possible designs. These items cannot be ordered yet.','Propuestas en estudio. Las ilustraciones generadas por IA muestran diseños orientativos. Estos artículos aún no se pueden pedir.','Vi undersöker sortimentet. AI-bilderna visar möjliga utföranden. Produkterna går ännu inte att beställa.'][lang]);
   const back=make('a',['Shop available products ↓','Ver productos disponibles ↓','Se butikens produkter ↓'][lang]);back.href='#products';back.style.textDecoration='underline';notice.append(' ',back);root.append(notice);
   for(let i=starts[current];i<starts[current+1];i++){
     const gift=i===24||i===25,sheet=gift?3:current,cell=gift?i-17:i-starts[current];
     const card=make('article'),pic=make('div',null,'vg-picture'),name=titles[i][lang];
     pic.style.backgroundImage='url("assets/vg-collection-'+sheet+'.webp")';
     pic.style.backgroundPosition=[1,50,99][cell%3]+'% '+[1,50,99][Math.floor(cell/3)]+'%';
     const link=make('a',['Ask about this item','Consultar por correo','Fråga om varan'][lang]+' ↗');
     link.href='mailto:nicklassanddin@gmail.com?subject='+encodeURIComponent('Villa Gemina • '+collections[current]+' • '+name);
     link.setAttribute('aria-label',link.textContent+' '+name);
     card.append(pic,make('h3',name),link);grid.append(card);
   }
 }
 root.append(grid);
}
if(root){render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
(()=>{
 const copy={
 en:['Shop','Pan con tomate for two','Two slices of bread, one ripe tomato, salt and olive oil.','Toast the bread until crisp.','Grate the tomato and spread the pulp over the toast.','Finish with a pinch of salt and a drizzle of oil.','Picudo or Hojiblanca?','Try a different olive oil from Córdoba on each slice. Which do you prefer?','View in shop','Olive oil tasting (ES)','Discover Villa Gemina'],
 sv:['Butik','Pan con tomate för två','Två skivor bröd, en mogen tomat, salt och olivolja.','Rosta brödet tills det är frasigt.','Riv tomaten och fördela fruktköttet på brödet.','Strö över en nypa salt och ringla över olivolja.','Picudo eller Hojiblanca?','Prova en olivolja från Córdoba på varje skiva. Vilken gillar du bäst?','Se i butiken','Oljeprovning (ES)','Upptäck Villa Gemina'],
 de:['Shop (EN)','Pan con tomate für zwei','Zwei Scheiben Brot, eine reife Tomate, Salz und Olivenöl.','Das Brot knusprig rösten.','Die Tomate reiben und das Fruchtfleisch auf dem Brot verteilen.','Eine Prise Salz und etwas Olivenöl darübergeben.','Picudo oder Hojiblanca?','Probiere auf jeder Scheibe ein anderes Olivenöl aus Córdoba. Welches schmeckt dir besser?','Zum Shop (EN)','Ölverkostung (ES)','Villa Gemina entdecken'],
 nl:['Winkel (EN)','Pan con tomate voor twee','Twee sneetjes brood, één rijpe tomaat, zout en olijfolie.','Rooster het brood tot het knapperig is.','Rasp de tomaat en verdeel het vruchtvlees over het brood.','Voeg een snufje zout en een scheutje olijfolie toe.','Picudo of Hojiblanca?','Probeer op elk sneetje een andere olijfolie uit Córdoba. Welke vind jij het lekkerst?','Naar de winkel (EN)','Olie proeven (ES)','Ontdek Villa Gemina']
 };
 const lang=(navigator.language||'en').toLowerCase().split('-')[0];
 if(lang==='es')return;
 const t=copy[lang]||copy.en;
 document.documentElement.lang=t===copy.en?'en':lang;
 document.title=t[1]+' · Villa Gemina';
 const nodes=document.querySelectorAll('header a:last-child,h1,main>p,li,h2,small,footer a');
 [0,1,2,3,4,5,6,7,8,8,9,10].forEach((i,j)=>nodes[j].textContent=t[i]+([0,8].includes(i)?' →':''));
 for(const a of document.querySelectorAll('a[href^="/shop.html"]')){
   const u=new URL(a.href);
   u.searchParams.set('lang',lang==='sv'?'sv':'en');
   a.href=u.href;
 }
})();
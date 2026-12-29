// Draw the calculated road geometry over a geographic OpenStreetMap tile preview.
// No external JS, tracking library or API key. Route data remains visible if tiles are unavailable.
const SVG='http://www.w3.org/2000/svg';
const W=720,H=390;
const tile=256;
const make=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n};
const svgEl=(tag,attrs)=>{const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
const mercator=([lon,lat],zoom)=>{const size=tile*2**zoom;const rad=lat*Math.PI/180;return [(lon+180)/360*size,(1-Math.asinh(Math.tan(rad))/Math.PI)/2*size]};
export function navigationURL(points){
 const p=points.map(x=>x.lat+','+x.lon);
 return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:p[0],destination:p.at(-1),waypoints:p.slice(1,-1).join('|'),travelmode:'driving'}).toString();
}
export function routeMap(route,lang,notes=[]){
 const words={
  en:{map:'Road route map',mapData:'Map data',route:'Calculated driving route',start:'Start / finish',waypoints:'Route stops'},
  es:{map:'Mapa de ruta por carretera',mapData:'Datos del mapa',route:'Ruta por carretera calculada',start:'Inicio / fin',waypoints:'Paradas de la ruta'},
  sv:{map:'Karta över körvägen',mapData:'Kartdata',route:'Beräknad körväg',start:'Start / mål',waypoints:'Turens stopp'}
 }[lang];
 const figure=make('figure','route-map-figure'),container=make('div','route-map');container.setAttribute('role','img');container.setAttribute('aria-label',words.map+': '+route.points.map(p=>p.name).join(' → '));
 let z=13, projected,box;
 for(;z>=8;z--){projected=route.geometry.map(p=>mercator(p,z));const xs=projected.map(p=>p[0]),ys=projected.map(p=>p[1]);box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];if(box[2]-box[0]<=W-64&&box[3]-box[1]<=H-64)break;}
 const x0=(box[0]+box[2]-W)/2,y0=(box[1]+box[3]-H)/2;
 for(let x=Math.floor(x0/tile);x<=Math.floor((x0+W)/tile);x++)for(let y=Math.floor(y0/tile);y<=Math.floor((y0+H)/tile);y++){
  const im=make('img','map-tile');im.src='https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png';im.alt='';im.loading='lazy';im.decoding='async';im.style.left=((x*tile-x0)/W*100)+'%';im.style.top=((y*tile-y0)/H*100)+'%';im.style.width=(tile/W*100+.15)+'%';im.style.height=(tile/H*100+.15)+'%';im.addEventListener('error',()=>im.remove(),{once:true});container.append(im);
 }
 const vector=svgEl('svg',{viewBox:'0 0 '+W+' '+H,'aria-hidden':'true',class:'map-route-layer'});
 const path=projected.map(([x,y],i)=>(i?'L':'M')+(x-x0).toFixed(1)+' '+(y-y0).toFixed(1)).join(' ');
 vector.append(svgEl('path',{d:path,fill:'none',stroke:'#fff','stroke-width':7,'stroke-linejoin':'round','stroke-linecap':'round'}),svgEl('path',{d:path,fill:'none',stroke:'#9c4527','stroke-width':4,'stroke-linejoin':'round','stroke-linecap':'round'}));
 route.points.slice(0,-1).forEach((p,i)=>{const [x,y]=mercator([p.lon,p.lat],z).map((n,k)=>n-(k?y0:x0));const pin=svgEl('g',{});pin.append(svgEl('circle',{cx:x,cy:y,r:13,fill:i?'#435731':'#9c4527',stroke:'#fff','stroke-width':2}));const n=svgEl('text',{x,y:y+4,'text-anchor':'middle',fill:'#fff','font-size':13,'font-weight':700,'font-family':'Arial, sans-serif'});n.textContent=i+1;pin.append(n);vector.append(pin)});
 container.append(vector);figure.append(container);
 const credit=make('figcaption','map-attribution');const a=make('a');a.href='https://www.openstreetmap.org/copyright';a.textContent='© OpenStreetMap contributors';a.target='_blank';a.rel='noopener';credit.append(a,' · ',words.route,' (Mapbox)');figure.append(credit);
 const stops=make('ol','map-stops map-stops-detailed');stops.setAttribute('aria-label',words.waypoints);
 route.points.slice(0,-1).forEach((p,i)=>{
  const li=make('li'),body=make('div'),name=make('strong');name.textContent=p.name+(i===0?' · '+words.start:'');body.append(name);
  if(i>0&&notes[i-1]){const detail=make('span');detail.textContent=notes[i-1];body.append(detail);}
  li.append(body);stops.append(li);
 });figure.append(stops);return figure;
}

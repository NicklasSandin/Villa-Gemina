const get=id=>document.getElementById(id);
get('print').onclick=()=>window.print();
const pages=[...document.querySelectorAll('main section')];
if(pages.length){
 let current=0;
 function show(n){
  current=Math.max(0,Math.min(pages.length-1,n));
  pages.forEach((page,i)=>page.hidden=i!==current);
  get('prev').disabled=current===0;
  get('next').disabled=current===pages.length-1;
  window.scrollTo(0,0);
 }
 get('prev').onclick=()=>show(current-1);
 get('next').onclick=()=>show(current+1);
 get('full').hidden=!document.fullscreenEnabled;
 get('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 document.addEventListener('keydown',e=>{
  if(['ArrowLeft','PageUp','ArrowRight','PageDown'].includes(e.key)){
   e.preventDefault();show(current+(['ArrowLeft','PageUp'].includes(e.key)?-1:1));
  }
 });
 show(0);
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

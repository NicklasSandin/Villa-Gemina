(()=>{
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl||navigator.webdriver)return;
 const url=new URL(location.href);
 const page=url.pathname.split('/').pop().split('.')[0].split('-')[0]||'index';
 const group=page==='pan'?'journal':['index','shop','product','catalog','journal','preview'].includes(page)?page:'other';
 const params=url.searchParams;
 let host='';
 try{host=new URL(document.referrer).hostname}catch{}
 const social=['facebook','instagram','youtube','pinterest','google','newsletter'];
 const source=params.get('utm_source')?.toLowerCase();
 const channel=(source==='direct'&&params.get('utm_campaign')==='pan_01')||social.includes(source)?source:social.find(s=>host.split('.').includes(s))||
   (host===location.hostname?'internal':host?'other':'direct');
 const tag=params.get('utm_campaign')||(page==='pan'?'pan_01':'');
 const campaign=/^[a-z][a-z0-9_]{0,35}$/.test(tag)?tag:'-';
 if(group==='shop'&&campaign!=='-')window.vgAttribution=Object.freeze({channel,campaign});
 function send(event){
  const check=params.get('vgcheck')==='1'&&campaign==='qa_pan';
  function show(message){
   if(!check)return;
   const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Villa Gemina · '+message;document.body.prepend(status);
  }
  fetch('/api/gemina?action=traffic',{method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true,
   headers:{'Content-Type':'application/json'},body:JSON.stringify({channel,campaign,event})}).then(async r=>{if(check)show(r.ok&&(await r.json()).ok?'Test OK · '+channel+' / '+event:'Test failed · '+r.status)}).catch(()=>show('Test failed'));
 }
 if(document.prerendering)document.addEventListener('prerenderingchange',()=>send(group),{once:true});else send(group);
 for(const event of ['cart','request'])window.addEventListener('vg-'+event,()=>send(event));
 if(!social.includes(channel)&&page!=='pan')return;
 function decorate(e){
  const link=e.target.closest?.('a[href]');if(!link)return;
  const u=new URL(link.href);
  if(u.origin!==location.origin||u.searchParams.has('utm_source')||!/^\/(?:index\.html|shop\.html|(?:catalog|product|journal|preview)-[\w-]+\.html)?$/.test(u.pathname)||link.getAttribute('href').startsWith('#'))return;
  u.searchParams.set('utm_source',channel);
  if(campaign!=='-')u.searchParams.set('utm_campaign',campaign);
  if(campaign==='qa_pan'&&params.get('vgcheck')==='1')u.searchParams.set('vgcheck','1');
  link.href=u.href;
 }
 for(const kind of ['click','auxclick'])document.addEventListener(kind,decorate,true);
})();
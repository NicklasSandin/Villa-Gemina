import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import handler from '../api/gemina.js';
const root=resolve(new URL('../public/',import.meta.url).pathname);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.json':'application/json'};
createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://'+req.headers.host);
 if(url.pathname==='/api/gemina'){let body; if(req.method!=='GET'&&req.method!=='HEAD'){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>20000)return res.writeHead(413).end();chunks.push(chunk);}body=Buffer.concat(chunks);}
 const result=await handler.fetch(new Request(url,{method:req.method,headers:req.headers,body}));res.writeHead(result.status,Object.fromEntries(result.headers));return res.end(Buffer.from(await result.arrayBuffer()));}
 const pathname=decodeURIComponent(url.pathname);const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!file.startsWith(root+sep)||file.split(sep).some(s=>s.startsWith('.')&&s.length>1))return res.writeHead(403).end('Forbidden');if(!(await stat(file)).isFile())throw Error('Not a file');res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','x-content-type-options':'nosniff'});res.end(await readFile(file));
}catch{res.writeHead(404).end('Not found')}}).listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('Villa Gemina: http://127.0.0.1:'+(process.env.PORT||4173)));

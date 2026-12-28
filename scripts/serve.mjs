import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
const root=resolve(new URL('..',import.meta.url).pathname);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.json':'application/json'};
createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!file.startsWith(root+sep)||file.split(sep).some(s=>s.startsWith('.')&&s.length>1))return res.writeHead(403).end('Forbidden');if(!(await stat(file)).isFile())throw Error('Not a file');res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','x-content-type-options':'nosniff'});res.end(await readFile(file));}catch{res.writeHead(404).end('Not found')}}).listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('Villa Gemina: http://127.0.0.1:'+(process.env.PORT||4173)));

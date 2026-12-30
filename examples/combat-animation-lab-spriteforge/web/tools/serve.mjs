/** Loopback-only, framework-free distribution server for the compiled web demo. */
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const dir=resolve(process.argv[2]??'dist');
const port=Number(process.argv[3]??4173);
if(!Number.isSafeInteger(port)||port<1||port>65535)throw Error('Invalid port');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.avif':'image/avif'};
createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method??'')){res.writeHead(405).end();return}
  try{
    const u=new URL(req.url,'http://localhost');
    const p=decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname);
    if(p.includes('\\')||p.includes('\u0000'))throw Error('Invalid path');
    const file=resolve(dir,'.'+p);
    if(!file.startsWith(dir+sep))throw Error('Outside demo');
    const st=await stat(file);
    const type=types[extname(file).toLowerCase()];
    if(!st.isFile()||!type)throw Error('Unknown file');
    res.writeHead(200,{'Content-Type':type,'Content-Length':st.size,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
    if(req.method==='HEAD'){res.end();return;}
    res.end(await readFile(file));
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
}).listen(port,'127.0.0.1',()=>console.log('Combat Lab 瀏覽網址: http://127.0.0.1:'+port+'/'));

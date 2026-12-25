/* THINISSA EXPERIENCE – serveur Node, pour un hébergeur classique ou un essai chez soi. Mêmes règles que Netlify : api.mjs. */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {makeApi,fresh} from './api.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),PUB=path.join(HERE,'dist'),{PORT=3000,DATA_DIR=path.join(HERE,'data'),TRUST_PROXY}=process.env;
if((process.env.ADMIN_PASSWORD||'').length<10){console.error('Définissez ADMIN_PASSWORD (10 caractères au moins).');process.exit(1)}
if(!fs.existsSync(PUB)){console.error('Lancez d’abord : npm run build');process.exit(1)}
const FILES=path.join(DATA_DIR,'files'),DB=path.join(DATA_DIR,'etat.json');fs.mkdirSync(FILES,{recursive:true});
let state=fs.existsSync(DB)?JSON.parse(fs.readFileSync(DB,'utf8')):fresh();
const keep=s=>{fs.writeFileSync(DB+'.tmp',JSON.stringify(s));fs.renameSync(DB+'.tmp',DB);state=s};keep(state);
const store={load:async()=>state,change:async fn=>{const s=structuredClone(state),r=fn(s);s.v++;keep(s);return r},
  putFile:async(f,b)=>fs.writeFileSync(path.join(FILES,f),b),getFile:async f=>fs.existsSync(path.join(FILES,f))?fs.readFileSync(path.join(FILES,f)):null,delFile:async f=>fs.rmSync(path.join(FILES,f),{force:true})};
const api=makeApi(store,process.env);
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{try{
  const u=new URL(req.url,'http://'+(req.headers.host||'localhost'));
  if(/^\/(api|files)\//.test(u.pathname)){const b=[];let n=0;for await(const d of req){n+=d.length;if(n>5e6){res.writeHead(413);return res.end()}b.push(d)}
    const ip=TRUST_PROXY&&String(req.headers['x-forwarded-for']||'').split(',').pop().trim()||req.socket.remoteAddress;
    const r=await api(new Request(u,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(b)}),ip);
    res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(Buffer.from(await r.arrayBuffer()))}
  const f=path.resolve(PUB,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
  if(!f.startsWith(PUB+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end('Page introuvable.')}
  res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'SAMEORIGIN'});fs.createReadStream(f).pipe(res)
}catch(e){console.error(e);if(!res.headersSent)res.writeHead(500);res.end()}}).listen(PORT,()=>console.log('THINISSA EXPERIENCE : http://localhost:'+PORT));

/* THINISSA EXPERIENCE – serveur de la maison. Node 22.13 ou plus ; npm install ne sert qu'aux polices.
   Variables : ADMIN_PASSWORD (obligatoire), PORT, DATA_DIR, HTTPS=1 et TRUST_PROXY=1 derrière un proxy https,
   HA_URL et HA_TOKEN pour relier l'éclairage par Home Assistant,
   NOTIFY_URL pour prévenir Rhouma à chaque demande (adresse https qui accepte un texte en POST, par exemple un sujet ntfy). */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),PUB=path.join(HERE,'public');
const {ADMIN_PASSWORD,PORT=3000,DATA_DIR=path.join(HERE,'data'),HTTPS,TRUST_PROXY,HA_URL,HA_TOKEN,PUBLIC_URL,NOTIFY_URL}=process.env;
if(!ADMIN_PASSWORD||ADMIN_PASSWORD.length<10){console.error('Définissez ADMIN_PASSWORD (10 caractères au moins).');process.exit(1)}
/* Les polices viennent des paquets Fontsource (npm install) et sont copiées dans public/font au premier démarrage. */
for(const[n,f]of Object.entries({'bodoni.woff2':'bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2','bodoni-i.woff2':'bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2','jost.woff2':'jost/files/jost-latin-wght-normal.woff2'})){
  const o=path.join(PUB,'font',n),i=path.join(HERE,'node_modules/@fontsource-variable',f);if(!fs.existsSync(o)&&fs.existsSync(i)){fs.mkdirSync(path.dirname(o),{recursive:true});fs.copyFileSync(i,o)}}
const FILES=path.join(DATA_DIR,'files');fs.mkdirSync(FILES,{recursive:true});
const db=new DatabaseSync(path.join(DATA_DIR,'thinissa.db'));
db.exec(`PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS docs(path TEXT PRIMARY KEY,data TEXT NOT NULL);CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,role TEXT,code TEXT,until INTEGER);CREATE TABLE IF NOT EXISTS guest_uploads(file TEXT PRIMARY KEY,code TEXT NOT NULL)`);
const q={all:db.prepare('SELECT path,data FROM docs'),get:db.prepare('SELECT data FROM docs WHERE path=?'),set:db.prepare('INSERT INTO docs VALUES(?,?) ON CONFLICT(path) DO UPDATE SET data=excluded.data'),del:db.prepare('DELETE FROM docs WHERE path=?'),count:db.prepare("SELECT count(*) n FROM docs WHERE path LIKE ?"),
  sGet:db.prepare('SELECT * FROM sessions WHERE token=?'),sSet:db.prepare('INSERT INTO sessions VALUES(?,?,?,?)'),sDel:db.prepare('DELETE FROM sessions WHERE token=?'),sClear:db.prepare("DELETE FROM sessions WHERE role='guest' OR until<?")};
const read=p=>{const r=q.get.get(p);return r?JSON.parse(r.data):null};
const hash=s=>crypto.createHash('sha256').update(String(s)).digest();
const same=(a,b)=>crypto.timingSafeEqual(hash(a),hash(b));
const OPEN=/^(cards|config|partners|requests|photos|live|players|scores|votes|frames)\/[\w-]{1,80}$/,ANY=/^(cards|config|partners|requests|photos|live|players|scores|votes|frames|reviews)\/[\w-]{1,80}$/;
const visible=(p,role)=>role==='admin'?ANY.test(p):OPEN.test(p);
const clients=new Set();
const send=(p,data)=>{for(const c of clients)if(visible(p,c.role))c.res.write(`data: ${JSON.stringify({path:p,data})}\n\n`)};
setInterval(()=>{for(const c of clients)c.res.write(': ok\n\n')},25000).unref();
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.mp4':'video/mp4'};
const HEAD={'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'SAMEORIGIN','Content-Security-Policy':"default-src 'self';script-src 'self';style-src 'self' 'unsafe-inline';font-src 'self';img-src 'self' blob: data:;media-src 'self' blob:;frame-src https://www.youtube-nocookie.com;connect-src 'self'"};
const json=(res,code,o,h={})=>{res.writeHead(code,{...HEAD,'Content-Type':'application/json','Cache-Control':'no-store',...h});res.end(JSON.stringify(o))};
class Err extends Error{constructor(c,m){super(m);this.code=c}}
const body=(req,max)=>new Promise((ok,no)=>{const b=[];let n=0;req.on('data',d=>{n+=d.length;if(n>max){no(new Err(413,'Envoi trop volumineux.'));req.destroy()}else b.push(d)});req.on('end',()=>ok(Buffer.concat(b)));req.on('error',no)});
const session=req=>{const t=(req.headers.cookie||'').match(/(?:^|; )sid=([\w-]+)/)?.[1];const s=t&&q.sGet.get(t);return s&&s.until>Date.now()?s:null};
const grant=(role,code,days)=>{const t=crypto.randomBytes(32).toString('base64url');q.sSet.run(t,role,code,Date.now()+days*864e5);return`sid=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${days*86400}${HTTPS?'; Secure':''}`};
const tries=new Map(),ipOf=req=>(TRUST_PROXY&&String(req.headers['x-forwarded-for']||'').split(',').pop().trim())||req.socket.remoteAddress;
const slow=req=>{const k=ipOf(req),n=Date.now(),l=(tries.get(k)||[]).filter(t=>n-t<6e5);if(l.length>=15)throw new Err(429,'Trop d’essais. Attendez dix minutes.');l.push(n);tries.set(k,l)};
const str=(v,n)=>String(v??'').slice(0,n),num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||a));
/* Ce qu'un voyageur a le droit d'écrire, champ par champ. */
function guestWrite(p,d,del,s){
  if(del)throw new Err(403,'Action réservée à l’équipe.');const [col]=p.split('/'),old=read(p),guest=read('config/stay')?.guest||'';
  if(!old&&q.count.get(col+'/%').n>3000)throw new Err(429,'Trop d’envois pour ce séjour.');
  if(col==='requests'){if(old){if(old.status==='nouveau'&&d.status==='annule')return{...old,status:'annule'};throw new Err(403,'Cette demande est déjà prise en charge.')}
    return{status:'nouveau',at:Date.now(),guest,title:str(d.title,120),card:str(d.card,80),kind:str(d.kind,20),qty:num(d.qty,1,99),when:str(d.when,60),note:str(d.note,800),local:!!d.local}}
  if(col==='reviews'&&!old)return{stars:d.stars?num(d.stars,1,5):0,kind:str(d.kind,20),text:str(d.text,600),by:str(d.by,24),ok:!!d.ok,card:/^[\w-]{0,80}$/.test(d.card||'')?d.card||'':'',guest,at:Date.now()};
  if(col==='photos'&&!old&&/^[\w-]+\.(jpg|png|webp)$/.test(d.file||'')&&fs.existsSync(path.join(FILES,d.file))&&db.prepare('SELECT code FROM guest_uploads WHERE file=?').get(d.file)?.code===s.code)return{file:d.file,url:'files/'+d.file,at:Date.now(),by:str(d.by,24),who:str(d.who,40),mission:str(d.mission,20)};
  if(p==='live/screen')return{card:str(d.card,80),title:str(d.title,140),line:str(d.line,240),img:str(d.img,80),at:+d.at||Date.now()};
  if(col==='players')return{name:str(d.name,24)};
  if(p==='live/groupe'){const dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:'';return{name:str(d.name,40),from:dt(d.from),to:dt(d.to),who:str(d.who,20),kids:!!d.kids,pace:str(d.pace,20),eat:(Array.isArray(d.eat)?d.eat:[]).slice(0,4).map(x=>str(x,20)),help:!!d.help,skip:!!d.skip,at:Date.now()}}
  if(col==='scores')return{on:!!d.on,at:Date.now()};
  if(p==='live/ack')return{at:+d.at||0};
  throw new Err(403,'Action réservée à l’équipe.')}
const save=(p,d)=>{q.set.run(p,JSON.stringify(d));send(p,d)};
/* Prévenir Rhouma : on ne le dit au voyageur que si l'envoi a vraiment abouti. */
async function notify(d){if(!NOTIFY_URL)return false;try{const r=await fetch(NOTIFY_URL,{method:'POST',headers:{'Content-Type':'text/plain; charset=utf-8'},signal:AbortSignal.timeout(5000),body:[d.guest,d.title+(d.qty>1?' ('+d.qty+' pers.)':''),d.when,d.note].filter(Boolean).join('\n')});return r.ok}catch(e){console.error('Alerte non envoyée :',e.message);return false}}
const API={
  async join(req,b){slow(req);const a=read('secret/access');if(!a?.code||!same(a.code,str(b.code,20).toUpperCase()))throw new Err(403,'Ce code n’est pas valable. Vérifiez-le auprès de la maison.');return[{ok:1},{'Set-Cookie':grant('guest',a.code,45)}]},
  async login(req,b){slow(req);if(!same(ADMIN_PASSWORD,b.pin))throw new Err(403,'Mot de passe incorrect.');return[{ok:1},{'Set-Cookie':grant('admin','',30)}]},
  async logout(req,b,s){if(s)q.sDel.run(s.token);return[{ok:1},{'Set-Cookie':'sid=; Path=/; Max-Age=0'}]},
  async write(req,b,s){need(s);const p=str(b.path,200);if(!ANY.test(p))throw new Err(400,'Adresse inconnue.');
    if(s.role!=='admin'){const neu=p.startsWith('requests/')&&!read(p),d=guestWrite(p,b.data||{},b.del,s);save(p,d);if(neu&&await notify(d)){const c=read(p);if(c)save(p,{...c,notified:true})}}
    else if(b.del){q.del.run(p);send(p,null)}else{if(!b.data||typeof b.data!=='object'||Array.isArray(b.data))throw new Err(400,'Contenu invalide.');save(p,b.data)}
    return[{ok:1,data:read(p)}]},
  async phone(req,b,s){
    need(s);const a=read('secret/access');if(!a?.code)throw new Err(409,'Aucun séjour ouvert. Demandez à l’équipe.');
    const origin=PUBLIC_URL||((HTTPS?'https':'http')+'://'+req.headers.host);
    let u;try{u=new URL(origin);if(!['http:','https:'].includes(u.protocol))throw Error();u.search='';u.hash='';u.searchParams.set('s',a.code)}catch{throw new Err(500,'Adresse publique du serveur à configurer.')}
    return[{url:u.href,code:a.code}];
  },
  async access(req,b,s){admin(s);return[read('secret/access')||{}]},
  async open(req,b,s){admin(s);const code=Array.from(crypto.randomBytes(8),x=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x%31]).join('');q.set.run('secret/access',JSON.stringify({code}));kick();return[{code}]},
  async close(req,b,s){admin(s);
    // Invalider les accès avant toute suppression pour empêcher de nouveaux envois.
    q.del.run('secret/access');kick();
    const rows=q.all.all();const files=new Set(db.prepare('SELECT file FROM guest_uploads').all().map(r=>r.file));
    for(const r of rows){const d=JSON.parse(r.data);if(r.path.startsWith('photos/')&&/^[\w-]+\.(jpg|png|webp)$/.test(d.file||''))files.add(d.file)}
    for(const f of files)fs.rmSync(path.join(FILES,f),{force:true});
    db.prepare('DELETE FROM guest_uploads').run();
    for(const r of rows){if(/^(photos|requests|live|players|scores|votes)\//.test(r.path)){q.del.run(r.path);send(r.path,null)}
      else if(r.path.startsWith('reviews/')){const d=JSON.parse(r.data);if(d.guest||d.by&&!d.ok)save(r.path,{...d,guest:'',by:d.ok?d.by:''})}}
    save('config/stay',{closed:true,closedAt:Date.now()});return[{ok:1}]},
  async unfile(req,b,s){admin(s);const f=path.basename(str(b.id,100));if(/^[\w-]+\.\w+$/.test(f))fs.rmSync(path.join(FILES,f),{force:true});return[{ok:1}]},
  async light(req,b,s){need(s);const c=read('cards/'+str(b.card,80));if(!HA_URL||!HA_TOKEN)throw new Err(503,'L’éclairage n’est pas configuré.');if(!/^scene\.\w+$/.test(c?.scene||''))throw new Err(400,'Aucune scène n’est reliée à cette ambiance.');
    const r=await fetch(new URL('/api/services/scene/turn_on',HA_URL),{method:'POST',headers:{Authorization:'Bearer '+HA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({entity_id:c.scene}),signal:AbortSignal.timeout(6000)}).catch(()=>null);
    if(!r?.ok)throw new Err(502,'L’éclairage ne répond pas.');return[{ok:1}]}
};
function need(s){if(!s)throw new Err(401,'Entrez le code du séjour.')}
function admin(s){need(s);if(s.role!=='admin')throw new Err(403,'Action réservée à l’équipe.')}
function kick(){q.sClear.run(Date.now());for(const c of clients)if(c.role!=='admin'){c.res.write('data: {"reload":1}\n\n');c.res.end();clients.delete(c)}}
http.createServer(async(req,res)=>{try{
  const u=new URL(req.url,'http://x'),p=decodeURIComponent(u.pathname),s=session(req);
  if(p.startsWith('/api/')){
    const n=p.slice(5);
    if(req.method==='GET'&&n==='state'){if(!s)return json(res,401,{needCode:1});
      return json(res,200,{admin:s.role==='admin',integrations:{lights:!!(HA_URL&&HA_TOKEN),notify:!!NOTIFY_URL},docs:Object.fromEntries(q.all.all().filter(r=>visible(r.path,s.role)).map(r=>[r.path,JSON.parse(r.data)]))})}
    if(req.method==='GET'&&n==='events'){need(s);res.writeHead(200,{...HEAD,'Content-Type':'text/event-stream','Cache-Control':'no-store','X-Accel-Buffering':'no'});res.write(': ok\n\n');const c={res,role:s.role};clients.add(c);req.on('close',()=>clients.delete(c));return}
    if(req.method!=='POST')throw new Err(405,'Méthode refusée.');
    if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)throw new Err(403,'Origine refusée.');
    if(n==='upload'){need(s);const b=await body(req,s.role==='admin'?4e7:8e6);need(session(req));const ext=b[0]===0xff&&b[1]===0xd8?'jpg':b.subarray(1,4).toString()==='PNG'?'png':b.subarray(8,12).toString()==='WEBP'?'webp':s.role==='admin'&&b.subarray(4,8).toString()==='ftyp'?'mp4':null;if(!ext)throw new Err(415,'Envoyez une image JPEG, PNG ou WebP.');
      if(s.role!=='admin'&&fs.readdirSync(FILES).length>2000)throw new Err(429,'L’album est plein.');
      const f=crypto.randomBytes(18).toString('base64url')+'.'+ext;fs.writeFileSync(path.join(FILES,f),b);if(s.role==='guest')db.prepare('INSERT INTO guest_uploads VALUES(?,?)').run(f,s.code);return json(res,200,{id:f,url:'files/'+f})}
    if(!Object.hasOwn(API,n))throw new Err(404,'Introuvable.');
    if(!(req.headers['content-type']||'').startsWith('application/json'))throw new Err(415,'Format refusé.');
    const payload=JSON.parse((await body(req,3e5)).toString()||'{}');const [o,h]=await API[n](req,payload,session(req));return json(res,200,o,h)}
  if(req.method!=='GET'&&req.method!=='HEAD')throw new Err(405,'Méthode refusée.');
  if(p==='/'&&u.searchParams.get('s')){slow(req);const a=read('secret/access'),ok=a?.code&&same(a.code,u.searchParams.get('s').toUpperCase());if(ok)tries.delete(ipOf(req));
    res.writeHead(302,{Location:'/',...(ok&&s?.role!=='admin'?{'Set-Cookie':grant('guest',a.code,45)}:{})});return res.end()}
  let base=PUB,rel=p==='/'?'index.html':p.slice(1);
  if(rel.startsWith('files/')){need(s);base=FILES;rel=rel.slice(6)}
  const f=path.resolve(base,rel);if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())throw new Err(404,'Page introuvable.');
  const size=fs.statSync(f).size,rg=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  if(rg&&(rg[1]||rg[2])){const a=rg[1]?+rg[1]:Math.max(0,size-+rg[2]),z=rg[1]&&rg[2]?Math.min(+rg[2],size-1):size-1;if(a>z){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
    res.writeHead(206,{...HEAD,'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${size}`,'Accept-Ranges':'bytes','Content-Length':z-a+1});return fs.createReadStream(f,{start:a,end:z}).pipe(res)}
  res.writeHead(200,{...HEAD,'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':base===FILES?'private, no-store':/\.(webp|jpg|png)$/.test(f)?'private, max-age=604800':'no-cache'});fs.createReadStream(f).pipe(res)
}catch(e){if(!(e instanceof Err))console.error(e);if(!res.headersSent)json(res,e instanceof Err?e.code:e instanceof SyntaxError||e instanceof URIError?400:500,{error:e instanceof Err?e.message:'Une erreur est survenue.'});else res.end()}
}).listen(PORT,()=>console.log('THINISSA EXPERIENCE : http://localhost:'+PORT));

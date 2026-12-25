/* THINISSA EXPERIENCE – les règles de la maison, communes à Netlify et au serveur Node.
   store fournit : load() -> état, change(fn) -> modification sans perte, putFile, getFile, delFile. */
import crypto from 'node:crypto';
import * as webpush from 'web-push';
import {turnOn} from './lights.mjs';
class Err extends Error{constructor(c,m){super(m);this.code=c}}
export const fresh=()=>({v:1,docs:{},secret:{key:crypto.randomBytes(32).toString('hex'),staff:rnd(12),subs:[],uploads:{},tries:{}}});
const rnd=n=>Array.from(crypto.randomBytes(n),x=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x%31]).join('');
const hash=s=>crypto.createHash('sha256').update(String(s)).digest();
const same=(a,b)=>crypto.timingSafeEqual(hash(a),hash(b));
const str=(v,n)=>String(v??'').slice(0,n),num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||a));
const COLS='cards|config|partners|requests|photos|live|players|scores|votes|frames',PATH=c=>new RegExp('^('+c+')/[\\w-]{1,80}$');
const SEE={admin:PATH(COLS+'|reviews'),guest:PATH(COLS),staff:PATH('requests|config|cards|live')};
/* Session : un jeton signé. Changer le code du séjour ou le lien de Rhouma suffit à couper les accès. */
const sign=(s,t)=>crypto.createHmac('sha256',s.secret.key).update(t).digest('base64url');
const tie=(s,role)=>role==='guest'?s.secret.code||'':role==='staff'?s.secret.staff:'admin';
function session(req,s){const m=(req.headers.get('cookie')||'').match(/(?:^|; )sid=([\w-]+)\.(\d+)\.([\w-]+)/);if(!m||+m[2]<Date.now()||!SEE[m[1]])return null;
  const k=tie(s,m[1]);return k&&same(m[3],sign(s,m[1]+'.'+m[2]+'.'+k))?{role:m[1],code:k}:null}
function grant(s,role,days,https){const u=Date.now()+days*864e5;return`sid=${role}.${u}.${sign(s,role+'.'+u+'.'+tie(s,role))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${days*86400}${https?'; Secure':''}`}
const need=s=>{if(!s)throw new Err(401,'Entrez le code du séjour.')},admin=s=>{need(s);if(s.role!=='admin')throw new Err(403,'Action réservée à l’équipe.')};
const no=()=>{throw new Err(403,'Action réservée à l’équipe.')};
/* Ce que chacun a le droit d'écrire, champ par champ. */
function guestWrite(p,d,del,s,code){
  if(del)no();const col=p.split('/')[0],old=s.docs[p],guest=s.docs['config/stay']?.guest||'';
  if(!old&&Object.keys(s.docs).filter(k=>k.startsWith(col+'/')).length>400)throw new Err(429,'Trop d’envois pour ce séjour.');
  if(col==='requests'){if(old){if(old.status==='nouveau'&&d.status==='annule')return{...old,status:'annule'};throw new Err(403,'Cette demande est déjà prise en charge.')}
    return{status:'nouveau',at:Date.now(),guest:str(d.guest,40)||guest,title:str(d.title,120),card:str(d.card,80),kind:str(d.kind,20),qty:num(d.qty,1,99),when:str(d.when,60),note:str(d.note,800),sign:str(d.sign,40)}}
  if(col==='reviews'&&!old)return{stars:d.stars?num(d.stars,1,5):0,kind:str(d.kind,20),text:str(d.text,600),by:str(d.by,24),ok:!!d.ok,card:/^[\w-]{0,80}$/.test(d.card||'')?d.card||'':'',guest,at:Date.now()};
  if(col==='photos'&&!old&&s.secret.uploads[d.file]===code)return{file:d.file,url:'files/'+d.file,at:Date.now()};
  if(p==='live/screen')return{card:str(d.card,80),title:str(d.title,140),line:str(d.line,240),at:+d.at||Date.now()};
  if(p==='live/ack')return{at:+d.at||0};
  if(col==='players')return{name:str(d.name,24)};
  if(col==='scores')return{on:!!d.on,at:Date.now()};
  if(p==='live/groupe'){const dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:'';return{name:str(d.name,40),from:dt(d.from),to:dt(d.to),who:str(d.who,20),kids:!!d.kids,pace:str(d.pace,20),eat:(Array.isArray(d.eat)?d.eat:[]).slice(0,4).map(x=>str(x,20)),help:!!d.help,skip:!!d.skip,at:Date.now()}}
  no()}
function staffWrite(p,d,del,s){const old=s.docs[p];if(del||!old||!p.startsWith('requests/')||!['nouveau','en_cours','fait','refuse'].includes(d.status))no();return{...old,status:d.status,eta:+d.eta||0,slot:str(d.slot,12),seen:old.seen||Date.now()}}

export function makeApi(store,env){
  const https=u=>u.protocol==='https:'||!!env.HTTPS;
  const json=(code,o,h={})=>new Response(JSON.stringify(o),{status:code,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
  /* Prévenir Rhouma sur son téléphone. On ne l'annonce au voyageur que si l'envoi a abouti. */
  async function notify(r,url){const s=await store.load(),body=JSON.stringify({id:r.id,title:(r.off?'❌ ':'')+(r.sign||r.title),body:[r.title,r.when,r.note].filter(Boolean).join(' · ').slice(0,180)});let ok=false;
    if(s.secret.subs.length){webpush.setVapidDetails(url.origin.startsWith('https:')?url.origin:'https://thinissa.invalid',s.secret.vapid.publicKey,s.secret.vapid.privateKey);const dead=[];
      await Promise.all(s.secret.subs.map(x=>webpush.sendNotification(x,body,{TTL:3600,urgency:'high',timeout:6000}).then(()=>{ok=true},e=>{[404,410].includes(e.statusCode)?dead.push(x.endpoint):console.error('Alerte refusée :',e.statusCode||e.message)})));
      if(dead.length)await store.change(t=>{t.secret.subs=t.secret.subs.filter(x=>!dead.includes(x.endpoint))})}
    if(env.NOTIFY_URL)try{const q=await fetch(env.NOTIFY_URL,{method:'POST',body:[r.sign,r.title,r.when,r.note,r.guest].filter(Boolean).join('\n'),signal:AbortSignal.timeout(5000)});ok=ok||q.ok}catch(e){console.error('Alerte non envoyée :',e.message)}
    return ok}
  const attempt=async(ip,good)=>{const k=hash(ip).toString('hex').slice(0,16),n=Date.now();const wait=await store.change(s=>{const l=(s.secret.tries[k]||[]).filter(t=>n-t<6e5);if(l.length>=15)return true;if(!good(s))l.push(n);s.secret.tries={...Object.fromEntries(Object.entries(s.secret.tries).filter(([,v])=>v.some(t=>n-t<6e5)).slice(-200)),[k]:l};return false});if(wait)throw new Err(429,'Trop d’essais. Attendez dix minutes.')};
  const API={
    async join(c,b){const v=str(b.code,20).toUpperCase(),good=s=>!!s.secret.code&&same(s.secret.code,v);await attempt(c.ip,good);const s=await store.load();if(!good(s))throw new Err(403,'Ce code n’est pas valable. Vérifiez-le auprès de la maison.');return[{ok:1},{'Set-Cookie':grant(s,'guest',45,https(c.url))}]},
    async rhouma(c,b){const v=str(b.key,20).toUpperCase(),good=s=>same(s.secret.staff,v);await attempt(c.ip,good);const s=await store.load();if(!good(s))throw new Err(403,'Ce lien n’est plus valable. Demandez le nouveau à Taher.');return[{ok:1},{'Set-Cookie':grant(s,'staff',365,https(c.url))}]},
    async login(c,b){const good=()=>same(env.ADMIN_PASSWORD,str(b.pin,200));await attempt(c.ip,good);if(!good())throw new Err(403,'Mot de passe incorrect.');return[{ok:1},{'Set-Cookie':grant(await store.load(),'admin',30,https(c.url))}]},
    async logout(){return[{ok:1},{'Set-Cookie':'sid=; Path=/; Max-Age=0'}]},
    async write(c,b){need(c.who);const p=str(b.path,200),d=b.data;if(!SEE.admin.test(p))throw new Err(400,'Adresse inconnue.');if(!b.del&&(!d||typeof d!=='object'||Array.isArray(d)))throw new Err(400,'Contenu invalide.');
      let neu=false,off=false;const out=await store.change(s=>{const old=s.docs[p];neu=p.startsWith('requests/')&&!old;const x=c.who.role==='admin'?d:c.who.role==='staff'?staffWrite(p,d||{},b.del,s):guestWrite(p,d||{},b.del,s,c.who.code);off=c.who.role==='guest'&&x.status==='annule';if(b.del)delete s.docs[p];else s.docs[p]=x;return x});
      if((neu||off)&&await notify({...out,id:p.slice(9),off},c.url)&&neu)return[{ok:1,data:await store.change(s=>s.docs[p]&&(s.docs[p]={...s.docs[p],notified:true}))}];return[{ok:1,data:b.del?null:out}]},
    async phone(c){need(c.who);if(!c.s.secret.code||c.who.role==='staff')throw new Err(409,'Aucun séjour ouvert. Demandez à l’équipe.');return[{url:(env.PUBLIC_URL||c.url.origin)+'/?s='+c.s.secret.code,code:c.s.secret.code}]},
    async access(c){admin(c.who);return[{code:c.s.secret.code||'',staff:c.s.secret.staff,phones:c.s.secret.subs.length}]},
    async open(c){admin(c.who);const code=rnd(8);await store.change(s=>{s.secret.code=code;s.secret.uploads={}});return[{code}]},
    async relink(c){admin(c.who);const staff=rnd(12);await store.change(s=>{s.secret.staff=staff;s.secret.subs=[]});return[{staff}]},
    async trial(c){admin(c.who);return[{ok:await notify({id:'essai',title:'Essai',sign:'👋 Rhouma',when:'',note:''},c.url)}]},
    async close(c){admin(c.who);const kill=await store.change(s=>{const l=[...Object.keys(s.secret.uploads),...Object.entries(s.docs).filter(([k])=>k.startsWith('photos/')).map(([,d])=>d.file)];delete s.secret.code;s.secret.uploads={};
        for(const[k,d]of Object.entries(s.docs)){if(/^(photos|requests|live|players|scores|votes)\//.test(k))delete s.docs[k];else if(k.startsWith('reviews/')&&(d.guest||d.by&&!d.ok))s.docs[k]={...d,guest:'',by:d.ok?d.by:''}}
        s.docs['config/stay']={closed:true,closedAt:Date.now()};return l});for(const f of new Set(kill.filter(Boolean)))await store.delFile(f);return[{ok:1}]},
    async unfile(c,b){admin(c.who);const f=str(b.id,100).split('/').pop();if(/^[\w-]+\.\w+$/.test(f))await store.delFile(f);return[{ok:1}]},
    async light(c,b){need(c.who);const x=c.s.docs['cards/'+str(b.card,80)];if(!env.HA_URL||!env.HA_TOKEN)throw new Err(503,'L’éclairage n’est pas configuré.');if(!/^scene\.\w+$/.test(x?.scene||''))throw new Err(400,'Aucune scène n’est reliée à cette ambiance.');if(!await turnOn(env,x.scene))throw new Err(502,'L’éclairage ne répond pas.');return[{ok:1}]},
    async pushkey(c){need(c.who);if(c.who.role==='guest')no();return[{key:await store.change(s=>(s.secret.vapid??=webpush.generateVAPIDKeys()).publicKey)}]},
    async subscribe(c,b){need(c.who);if(c.who.role==='guest')no();const x=b.sub||{};let u;try{u=new URL(x.endpoint)}catch{}if(u?.protocol!=='https:'||!x.keys?.p256dh||!x.keys?.auth)throw new Err(400,'Alerte refusée par ce téléphone.');
      await store.change(s=>{s.secret.subs=[...s.secret.subs.filter(y=>y.endpoint!==x.endpoint),{endpoint:str(x.endpoint,800),keys:{p256dh:str(x.keys.p256dh,200),auth:str(x.keys.auth,80)}}].slice(-6)});return[{ok:1}]}
  };
  const TYPE={jpg:'image/jpeg',png:'image/png',webp:'image/webp'};
  return async(req,ip='')=>{try{
    const url=new URL(req.url);if(env.TRUST_PROXY||env.HTTPS)url.protocol='https:';const p=url.pathname;
    if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<10)return json(200,{setup:1});
    const s=await store.load(),who=session(req,s),c={url,ip,s,who};
    if(p.startsWith('/files/')){need(who);const f=p.slice(7);if(!/^[\w-]+\.(jpg|png|webp)$/.test(f))throw new Err(404,'Introuvable.');const b=await store.getFile(f);if(!b)throw new Err(404,'Introuvable.');return new Response(b,{headers:{'Content-Type':TYPE[f.split('.').pop()],'Cache-Control':'private, max-age=86400','X-Content-Type-Options':'nosniff'}})}
    const n=p.replace(/^\/api\//,'');
    if(req.method==='GET'&&n==='state'){if(!who)return json(401,{needCode:1});if(+url.searchParams.get('v')===s.v)return json(200,{same:1});
      return json(200,{v:s.v,role:who.role,admin:who.role==='admin',integrations:{lights:!!(env.HA_URL&&env.HA_TOKEN),notify:!!(s.secret.subs.length||env.NOTIFY_URL)},docs:Object.fromEntries(Object.entries(s.docs).filter(([k])=>SEE[who.role].test(k)))})}
    if(req.method==='GET'&&n==='manifest'){const k=str(url.searchParams.get('r'),20);return json(200,{name:'Rhouma',short_name:'Rhouma',start_url:'/'+(/^\w{12}$/.test(k)?'?r='+k:'')+'#rhouma',display:'standalone',background_color:'#ffffff',theme_color:'#e0246f',icons:[{src:'/rhouma.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},{'Content-Type':'application/manifest+json'})}
    if(req.method!=='POST')throw new Err(405,'Méthode refusée.');
    const o=req.headers.get('origin');if(o&&new URL(o).host!==(req.headers.get('host')||url.host))throw new Err(403,'Origine refusée.');
    if(n==='upload'){need(who);if(who.role==='staff')no();const b=Buffer.from(await req.arrayBuffer());if(b.length>4.2e6)throw new Err(413,'Photo trop lourde.');
      const ext=b[0]===0xff&&b[1]===0xd8?'jpg':b.subarray(1,4).toString()==='PNG'?'png':b.subarray(8,12).toString()==='WEBP'?'webp':null;if(!ext)throw new Err(415,'Envoyez une image JPEG, PNG ou WebP.');
      const f=crypto.randomBytes(18).toString('base64url')+'.'+ext;if(who.role==='guest')await store.change(t=>{if(Object.keys(t.secret.uploads).length>300)throw new Err(429,'L’album est plein.');t.secret.uploads[f]=who.code});await store.putFile(f,b);return json(200,{id:f,url:'files/'+f})}
    if(!Object.hasOwn(API,n))throw new Err(404,'Introuvable.');if(!(req.headers.get('content-type')||'').startsWith('application/json'))throw new Err(415,'Format refusé.');
    const t=await req.text();if(t.length>4e5)throw new Err(413,'Envoi trop volumineux.');const[r,h]=await API[n](c,JSON.parse(t||'{}'));return json(200,r,h)
  }catch(e){if(!(e instanceof Err))console.error(e);return json(e instanceof Err?e.code:e instanceof SyntaxError?400:500,{error:e instanceof Err?e.message:'Une erreur est survenue.'})}}}

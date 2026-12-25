/* Espace voyageurs : la borne et le téléphone partagent le même écran. */
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h=(s,...v)=>({__h:s.reduce((a,x,i)=>a+x+(i<v.length?out(v[i]):''),'')});
const out=v=>v==null||v===false?'':Array.isArray(v)?v.map(out).join(''):v.__h!==undefined?v.__h:esc(v);
const put=(el,t)=>{el.innerHTML=out(t)};
const safeUrl=u=>/^https:\/\//i.test(u||'')?u:'';
const own=n=>/^\/_blob\/|^files\/|^data:(image|video)\//.test(n||'');
const small=n=>own(n)?n:'';
const img=small;
let tt;const toast=m=>{const t=$('#toast');if($('#sheet').open)$('#sheet').append(t);else document.body.append(t);t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),4200)};
const errMsg=e=>({quota_exceeded:'La base est pleine. Clôturez un ancien séjour.',invalid_argument:'Vous n’avez pas le droit de modifier ceci.',revoked:'La connexion a été coupée. Rouvrez la page.'}[e?.code]||e?.message||'Enregistrement impossible. Réessayez.');
const attempt=async(f,ok)=>{try{await f();if(ok)toast(Store.mode==='preview'?'Mode aperçu : rien n’est transmis ni conservé.':ok);return true}catch(e){console.error(e);toast(errMsg(e));return false}};
const publicLink=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.searchParams.has('s')&&!['#tv','#equipe'].includes(x.hash)&&!(x.origin===location.origin&&x.pathname===location.pathname)?x.href:''}catch{return''}};
const STEPS={nouveau:0,en_cours:1,fait:2};
const when=ts=>new Date(ts).toLocaleString('fr-FR',{weekday:'short',hour:'2-digit',minute:'2-digit'});
const confetti=()=>{const d=document.createElement('div');d.className='confetti';d.innerHTML=Array.from({length:44},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#ffc93c','#fff','#e0246f','#0f47c9'][i%4]};--x:${Math.random()*160-80}px;animation-delay:${Math.random()*.7}s"></i>`).join('');([$('#stage'),$('#studio'),$('#sheet')].find(x=>x.open)||document.body).append(d);setTimeout(()=>d.remove(),3600)};
const root=document.documentElement;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
const isTv=()=>root.classList.contains('tv'),isKiosk=()=>root.classList.contains('kiosk');

const allCards=()=>{
  const base=new Map(DEFAULT_CARDS.map((c,i)=>[c.id,{...c,order:i}]));
  Store.col('cards').forEach(d=>base.set(d._id,{...base.get(d._id),...d,id:d._id}));
  return[...base.values()].filter(c=>!c.deleted).sort((a,b)=>(a.order??999)-(b.order??999))};
const card=id=>allCards().find(c=>c.id===id);
const inCat=k=>allCards().filter(c=>c.cat===k);
const house=()=>Store.get('config/house')||{};
const stay=()=>Store.get('config/stay')||{guest:'',demo:true};
const group=()=>{const g=Store.get('live/groupe');return g&&g.at&&!g.off?g:null};
const guestName=()=>{const n=group()?.name;if(n)return n;const s=stay();return s.closed||s.demo?'':s.guest||''};
const tips=()=>(Store.get('config/tips')?.list||[]).filter(t=>t.text);
const players=()=>Store.col('players').filter(p=>p.name);
const IG='https://www.instagram.com/thinissa.capzbib/';
const gallery=()=>(Store.get('config/gallery')?.list||[]).filter(own);
const socialLinks=()=>({instagram:publicLink(house().instagram)||IG,website:publicLink(house().publicUrl),review:publicLink(house().reviewUrl)});
const shareText=()=>{const l=socialLinks();return'On est à la Villa Thinissa, à Cap Zebib en Tunisie. Vous devriez venir ☀️'+(l.website||l.instagram?'\n'+(l.website||l.instagram):'')};
const waNum=c=>((c&&c.wa)||card('rhouma')?.wa||house().whatsapp||'').replace(/\D/g,'');
const waUrl=(c,t)=>'https://wa.me/'+waNum(c)+'?text='+encodeURIComponent(t);

/* Icônes au trait */
const ICO={fire:'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 .5 2 1.500 2.500 2.500 2.500C10 9 10 6 12 3z',ice:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',water:'M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z',bread:'M5 18.500C2 15 15 2 18.700 5.300S8 21.500 5 18.500zM8.500 11l3 3M12 7.800l3 3',shoe:'M3 16.500V9l4 2.500 4-3 3 4 5 1.500c1.500.5 2 1.300 2 2.500zM3 16.500V19h18v-2.500',ball:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3c4 5 4 13 0 18M3.500 9.500c5 3 12 3 17 0',bolt:'M13 2.500L5 13.500h6l-1 8 8-11h-6z',pool:'M3 17c2 0 2 1.500 4.500 1.500S10 17 12 17s2 1.500 4.500 1.500S19 17 21 17M8 14V6a2 2 0 0 1 4 0M16 14V6a2 2 0 0 1 4 0M8 10h8',wifi:'M2.500 9.500a14 14 0 0 1 19 0M6 13a9 9 0 0 1 12 0M9.300 16.300a4 4 0 0 1 5.400 0M12 19.500h.01',sos:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6',chat:'M4 20l1.300-4A8 8 0 1 1 8 18.800z',search:'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L21 21',back:'M14.500 5l-7 7 7 7',sun:'M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5',heart:'M12 20S3.500 15 3.500 8.800A4.600 4.600 0 0 1 12 6.500a4.600 4.600 0 0 1 8.500 2.300C20.500 15 12 20 12 20z',cam:'M3 8h4l2-3h6l2 3h4v11H3zM12 9.400a3.600 3.600 0 1 0 0 7.200 3.600 3.600 0 0 0 0-7.200z',more:'M5 12h14M12 5v14',plate:'M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3zM17 11v10',bag:'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',wave:'M2 9c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2M2 15c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2',mic:'M12 15a4 4 0 0 0 4-4V7a4 4 0 0 0-8 0v4a4 4 0 0 0 4 4zM5 11a7 7 0 0 0 14 0M12 18v3',moon:'M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z',buoy:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5.600 5.600l3.600 3.600M14.800 14.800l3.600 3.600M18.400 5.600l-3.600 3.600M9.200 14.800l-3.600 3.600',fish:'M3 12c3-5 9-6 13-3l4-3v12l-4-3c-4 3-10 2-13-3zM8 11.500h.01',pizza:'M12 3l9 17H3zM9.500 14h.01M13.500 16.500h.01M12 10.500h.01',pot:'M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 11h20M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4',basket:'M3 10h18l-2 10H5zM8 10l4-6 4 6M9 14v2M12 14v2M15 14v2',home:'M4 11l8-7 8 7v9H4zM10 20v-5h4v5',shell:'M4 18c0-8 4-13 8-13s8 5 8 13zM12 5v13M8 7.500L10 18M16 7.500L14 18',sail:'M3 16h18l-3 4H6zM12 4v12M12 5l6 8h-6',dice:'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01',smile:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.500 14.500a4.500 4.500 0 0 0 7 0M9 9.500h.01M15 9.500h.01',film:'M4 5h16v14H4zM4 9h16M4 15h16M8 5v4M16 5v4M8 15v4M16 15v4',music:'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z',check:'M5 12.500l4.500 4.500L19 7.500',bulb:'M9 17h6M10 20h4M12 3a6 6 0 0 0-3.500 10.900c.5.400.5 1 .5 1.600h6c0-.6 0-1.200.5-1.600A6 6 0 0 0 12 3z'};
const ico=k=>h`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]||ICO.chat}"/></svg>`;
const TONES=['blue','sand','pink','sun','ink'],tone=c=>c.tone||TONES[(c.order||0)%5];
/* Une photo de la maison si la carte en a une, sinon un dessin aux couleurs de Thinissa. Jamais de photo d’ailleurs. */
const vis=c=>own(c.img)?h`<span class="ph"><img src="${c.img}" alt="" loading="lazy"></span>`:h`<span class="ph art t-${tone(c)}">${ico(c.icon)}</span>`;
const pic=c=>own(c.video)&&!isKiosk()?h`<video src="${c.video}" poster="${img(c.img)}" muted loop autoplay playsinline></video>`:h`<img src="${c.img}" alt="">`;

/* QR code dessiné sur place, sans service extérieur */
function qr(t){try{const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+3} ${y+3}h1v1h-1z`;return{__h:`<svg class="qr" viewBox="0 0 ${n+6} ${n+6}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path d="${d}"/></svg>`}}catch{return h`<p class="note">Lien trop long pour un QR code.</p>`}}
/* Sur la borne, un lien se scanne ; sur un téléphone, il s’ouvre. */
const linkOut=(u,l,cls='alt')=>isKiosk()?h`<button class="btn ${cls}" data-act="qr" data-u="${u}" data-l="${l}">${l}</button>`:h`<a class="btn ${cls}" target="_blank" rel="noopener" href="${u}">${l}</a>`;

/* L’heure à Cap Zebib et le coucher du soleil */
const LAT=37.27,LON=10.07;
const hm=d=>d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Tunis'});
function sunset(now=new Date()){const r=Math.PI/180,J=Math.floor(now/864e5)+2440587.5+.5,n=Math.round(J-2451545+.0008),s=n-LON/360,M=(357.5291+.98560028*s)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r),l=(M+C+282.9372)%360,T=2451545+s+.0053*Math.sin(M*r)-.0069*Math.sin(2*l*r),dl=Math.asin(Math.sin(l*r)*Math.sin(23.44*r)),w=Math.acos((Math.sin(-.833*r)-Math.sin(LAT*r)*Math.sin(dl))/(Math.cos(LAT*r)*Math.cos(dl)))/r;return new Date((T+w/360-2440587.5)*864e5)}
/* Un seul conseil, celui du moment. Le conseil écrit par la maison passe devant. */
function advice(now=new Date()){
  const d=stay().daily;if(d&&!stay().closed)return{t:d,go:null,ic:'bulb'};
  const s=sunset(now),left=(s-now)/6e4,hr=+now.toLocaleString('en-GB',{hour:'2-digit',hour12:false,timeZone:'Africa/Tunis'});
  if(left>0&&left<150)return{t:h`Le soleil se couche à <b>${hm(s)}</b>. ${left>60?'Partez marcher vers '+hm(new Date(s-36e5))+'.':'Juste le temps d’y aller.'}`,go:'marche',ic:'sun'};
  if(hr>=6&&hr<11)return{t:'Le poisson se choisit le matin. Barbecue ce soir ?',go:'poisson',ic:'fire'};
  if(hr>=11&&hr<15)return{t:'Pas envie de cuisiner ? La kémia vient à vous.',go:'kemia',ic:'bulb'};
  if(left>=150)return{t:'La mer est juste en bas. Pensez aux chaussures de plage.',go:'plage',ic:'water'};
  return hr>=22||hr<6?{t:'Deux micros, une tablette. Qui commence ?',go:'karaoke',ic:'bulb'}:{t:'Pas d’idée pour le dîner ? On en a quatre, prêtes.',go:'#soir',ic:'bulb'}}

/* ---------- le programme du séjour : des règles simples, lues dans PROG ---------- */
const DAY=864e5,d0=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)},isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const nightsOf=g=>Math.max(1,Math.min(30,Math.round((d0(g.to)-d0(g.from))/DAY)||1));
const isDone=id=>!!Store.get('scores/'+id)?.on;
const TOUCHE={id:'touche',title:'Votre touche',line:'Une astuce pour les suivants',icon:'heart',tone:'pink',go:'#touche'};
function programme(){const g=group();if(!g||g.skip||!g.from||!g.to)return[];
  const N=Math.min(nightsOf(g)+1,8),ok=id=>{const c=card(id);return c&&c.available!==false&&!(g.kids&&PROG.noKids.includes(id))},uniq=l=>[...new Set(l)].filter(ok);
  const eat=g.eat?.length?g.eat:['livre'],first=eat.includes('livre')?'livre':eat.includes('sort')?'sort':'cuisine',order=[first,...eat.filter(x=>x!==first)];
  const pools=order.map(k=>uniq([...(k==='cuisine'&&g.help?['panier']:[]),...PROG.eat[k]])),E=[];for(let r=0;r<4;r++)pools.forEach(p=>p[r]&&E.push(p[r]));
  const D=uniq([...(PROG.day[g.pace]||PROG.day.proche),...PROG.day.proche,...PROG.day.maison,...PROG.day.loin]),Nn=uniq([...(g.kids?PROG.kids:[]),...(PROG.night[g.who]||PROG.night.famille)]),used=new Set();
  const take=l=>{const id=l.find(x=>!used.has(x))||l[0];if(id)used.add(id);return id},days=[],start=d0(g.from);
  for(let i=0;i<N;i++){const it=[],add=(slot,id)=>{const c=id==='touche'?TOUCHE:card(id);if(c&&!it.some(x=>x.c.id===c.id))it.push({slot,c})};
    if(i===0){add('Pour commencer','wifi');if(ok('marche')){add('Avant la nuit','marche');used.add('marche')}add('Ce soir',take(E));if(N===2)add('Et après',take(Nn))}
    else if(i===N-1){add('Avant de partir','photo');add('Un dernier mot','touche')}
    else{add('En journée',take(D));if(g.pace==='loin'||N<=3)add('L’après-midi',take(D));add('Ce soir',take(E));if(i%2||g.who==='amis')add('Et après',take(Nn))}
    days.push({i,date:new Date(start.getTime()+i*DAY+432e5),label:i===0?'Arrivée':i===N-1?'Départ':'Jour '+(i+1),items:it})}
  return days}
const todayI=d=>{const g=group();return Math.max(0,Math.min(d.length-1,Math.floor((new Date().setHours(12,0,0,0)-d0(g.from).getTime())/DAY)))};
const allItems=()=>programme().flatMap(d=>d.items);
let daySel=null;
const itemHtml=it=>{const c=it.c,d=isDone(c.id);return h`<article class="pk ${d?'on':''}"><button class="tile" data-go="${c.go||c.id}">${vis(c)}<small>${it.slot}</small><b>${c.title}</b><span class="ln">${c.line}</span></button><button class="chk" data-done="${c.id}" aria-pressed="${d}">${d?h`${ico('check')}Vécu`:'C’est fait'}</button></article>`};
async function toggleDone(id){const on=!isDone(id);if(!await attempt(()=>Store.set('scores/'+id,{on,at:Date.now()})))return;if(!on)return;const l=allItems(),n=l.filter(x=>isDone(x.c.id)).length;if($('#sheet').open)$('#sheet').close();openSheet('bravo',{id,n,all:l.length&&n>=l.length});confetti()}

/* ---------- pages ---------- */
const nm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[’']/g,' ');
const go=t=>t[0]==='#'?goPage(t.slice(1)):openCard(t);
const basket={};let other='';
const tile=c=>h`<button class="tile ${c.available===false?'off':''}" data-go="${c.id}">${vis(c)}${c.available===false&&h`<em>Indisponible</em>`}<b>${c.title}</b><span class="ln">${c.line}</span></button>`;
const catTile=c=>h`<button class="tile" data-go="#${c.id}">${vis({...c,img:inCat(c.id).find(x=>own(x.img))?.img})}<b>${c.title}</b><span class="ln">${c.line}</span></button>`;
const line=c=>h`<button class="rowb" data-go="${c.id}"><i>${ico(c.icon||'chat')}</i><span><b>${c.title}</b><span class="ln">${c.line}</span></span></button>`;
const head=(t,s)=>h`<header class="hd"><button class="back" data-go="#home" aria-label="Retour à l’accueil">${ico('back')}</button><div><h1>${t}</h1>${s&&h`<p>${s}</p>`}</div></header>`;
const when3=()=>pick('when',['Dès que possible','Ce soir','Demain']);
const PAGES={
  home(){const a=advice(),g=guestName(),P=programme();
    const top=h`<div class="top"><button class="brand" data-act="veille" aria-label="Thinissa, voir l’écran de veille">Thinissa</button><p class="clk"><span id="now">${hm(new Date())}</span><span>${ico('sun')}${hm(sunset())}</span></p></div>`;
    const find=h`<button class="find" data-act="find">${ico('search')}<span>Glaçons, plage, karaoké…</span></button>`;
    const bubs=h`<div class="bubs">${QUICK.map(([l,i,t])=>h`<button data-go="${t}"><i>${ico(i)}</i>${l}</button>`)}</div>`;
    const six=h`<div class="six">${CATS.map(catTile)}</div>`;
    const live=Store.col('requests').filter(r=>['nouveau','en_cours'].includes(r.status)||r.status==='fait'&&Date.now()-r.at<36e5).sort((a,b)=>b.at-a.at).slice(0,3);
    const track=live.length?h`<div class="track">${live.map(r=>h`<button data-act="rhouma"><i>${(r.sign||signOf(r)).split(' ')[0].replace(/\d+$/,'')}</i><span><b>${r.title}</b><span class="ln">${r.status==='fait'?'C’est fait':r.status==='en_cours'?'Rhouma s’en occupe'+(etaTxt(r)?', '+etaTxt(r):''):r.notified?'Rhouma est prévenu':'Demande envoyée'}</span></span><em class="s-${r.status}"></em></button>`)}</div>`:'';
    const serv=h`<div class="serv">${[['bag','Il me manque','#manque'],['basket','Être livré','#manger'],['home','Réserver','resa'],['buoy','Un souci','#souci']].map(([i,l,t])=>h`<button ${t==='resa'?h`data-act="resa"`:h`data-go="${t}"`}><i>${ico(i)}</i>${l}</button>`)}</div>`;
    const adv=h`<button class="adv" ${a.go?h`data-go="${a.go}"`:'disabled'}><i>${ico(a.ic)}</i><span>${a.t}</span></button>`;
    if(!P.length)return h`<div class="home"><div class="hi">${top}<p class="gd">Bonjour${g?' '+g:''}</p><h1>${'Qu’est-ce qu’il vous faut\u00a0?'}</h1>${find}${bubs}${track}</div>${six}${adv}</div>`;
    const t=todayI(P),k=Math.min(daySel??t,P.length-1),d=P[k],all=P.flatMap(x=>x.items),n=all.filter(x=>isDone(x.c.id)).length,pace=group().pace;
    const title=k!==t?d.label:k===0?'Aujourd’hui, on se pose':k===P.length-1?'Dernier jour, on savoure':{maison:'Aujourd’hui, on ne bouge pas',proche:'Aujourd’hui, cap sur la mer',loin:'Aujourd’hui, on explore'}[pace]||'Aujourd’hui';
    return h`<div class="home mine"><div class="hi">${top}<p class="gd">${g?g+', votre':'Votre'} programme</p><h1>${title}</h1></div>${track}${serv}
      <section class="prog"><div class="days" role="tablist">${P.map(x=>h`<button role="tab" data-day="${x.i}" aria-selected="${x.i===k}" class="${x.i===t?'now':''} ${x.items.every(y=>isDone(y.c.id))?'ok':''}"><b>${x.label}</b><span>${x.date.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})}</span></button>`)}</div>
        <div class="pks">${d.items.map(itemHtml)}</div>
        <div class="score"><div class="bar"><i style="width:${n/all.length*100}%"></i></div><span>${n>=all.length?'Tout vécu, bravo':n+' sur '+all.length+' vécus'}</span></div></section>
      ${adv}<section><h2>Toute la maison</h2>${find}${six}</section></div>`},
  cat(k){const c=CATS.find(x=>x.id===k);if(k==='manque')return PAGES.manque(c);const l=inCat(k),gs=[...new Set(l.map(x=>x.grp||''))];
    return h`${head(c.title,c.line)}<div class="body">${k==='souci'?h`<div class="list">${l.map(line)}</div>`:gs.map(g=>h`${g&&h`<h2>${g}</h2>`}<div class="grid">${l.filter(x=>(x.grp||'')===g).map(tile)}</div>`)}${k==='soir'?h`<button class="rowb solo" data-go="#jouer"><i>${ico('ball')}</i><span><b>Et après ?</b><span class="ln">Karaoké, mime, jeux de société</span></span></button>`:''}</div>`},
  manque(c){return h`${head('Il vous manque quoi\u00a0?','Touchez, on apporte.')}<form class="body bk" id="reqForm" data-id="manque"><div class="list">${BASKET.map(([id,n,i])=>h`<div class="bkr ${basket[id]?'on':''}" data-b="${id}"><i>${ico(i)}</i><b>${n}</b><button type="button" data-minus="${id}" aria-label="Retirer ${n}">−</button><output>${basket[id]||0}</output><button type="button" data-plus="${id}" aria-label="Ajouter ${n}">+</button></div>`)}</div>
    <label for="other">Autre chose<input id="other" maxlength="140" placeholder="Du lait, des piles, un tire-bouchon…" value="${other}"></label><div class="lab">Quand ?${when3()}</div>
    <p class="note">Jusqu’à 5 articles, Rhouma s’en charge. Pour de vraies courses, le supermarché est à moins de 5 minutes en voiture.</p>${sendBtn()}</form>`},
  touche(){const t=tips(),l=socialLinks(),p=Store.col('photos').sort((a,b)=>b.at-a.at),r=house().refer;return h`${head('Votre touche','Cette maison s’améliore grâce à ceux qui y dorment.')}<div class="body tch">
    <section><h2>Comment ça se passe ?</h2><div class="mood"><button data-mood="5">Un bonheur</button><button data-mood="4">Très bien</button><button data-mood="2">Peut mieux faire</button></div></section>
    <section><h2>Laissez quelque chose</h2><p>Une astuce, un coin secret, une idée : le prochain vous dira merci.</p>${tipForm()}</section>
    ${t.length?h`<section><h2>Ils sont passés par ici</h2><div class="quotes">${t.map(quote)}</div></section>`:''}
    <section class="pinkb"><h2>Vos amis aimeraient ?</h2><p>${r||'Envoyez-leur la maison. Vous connaissez déjà le meilleur coin du canapé.'}</p><div class="btns">${linkOut('https://wa.me/?text='+encodeURIComponent(shareText()),'Envoyer à un ami','w')}${linkOut(waUrl(null,'Bonjour Rhouma ! Nous aimerions revenir à la villa. Quelles dates sont libres ?'),'Revenir','w')}</div>
      ${l.instagram||l.review?h`<div class="btns">${l.instagram&&linkOut(l.instagram,'Notre Instagram','line')}${l.review&&linkOut(l.review,'Donner un avis public','line')}</div>`:''}</section>
    <section><h2>L’album du séjour</h2>${p.length?h`<div class="gram">${p.map(x=>h`<button data-act="photo" data-id="${x._id}"><img src="${img(x.url)}" alt="Photo du séjour" loading="lazy"></button>`)}</div>`:''}<button class="btn" data-act="studio">Prendre une photo</button><p class="note">Visible par votre groupe seulement, effacé à la fin du séjour.</p></section></div>`}
};
const quote=t=>h`<blockquote><p>${t.text}</p><cite>${t.by||'Un voyageur'}</cite></blockquote>`;
const KINDS=['Une astuce','Une idée','À améliorer'];
const tipForm=c=>h`<form class="tipF" data-card="${c||''}">${pick('kind',KINDS)}<textarea name="t" maxlength="400" required aria-label="Votre message" placeholder="${c?'Votre astuce…':'Prenez la table du fond, le vent n’y passe pas…'}"></textarea><label>Votre prénom (facultatif)<input name="by" maxlength="24" autocomplete="off"></label><label class="sw"><input type="checkbox" name="ok">La maison peut l’afficher ici et le citer</label><button class="btn p">Envoyer</button></form>`;

let page='home';
const PAGE_IDS=()=>['home','touche',...CATS.map(c=>c.id)];
function renderPage(){if(!$('#page'))return;const a=document.activeElement;if(a&&a.matches('input,textarea')&&a.closest('#page'))return;
  if(Store.needCode){put($('#page'),h`<div class="gate2"><p class="brand">Thinissa</p><form id="joinForm"><h1>Entrez</h1><label for="code">Code du séjour<input id="code" required maxlength="20" autocapitalize="characters" autocomplete="off"></label><button class="btn p">Ouvrir la maison</button><p class="note">Il est dans votre message d’arrivée. Sinon, demandez à Douaa.</p></form></div>`);$('#bar').hidden=true;return}
  $('#bar').hidden=false;put($('#page'),PAGES[page]&&page!=='manque'?PAGES[page]():PAGES.cat(page));$('#page').className='p-'+page;$$('#bar [data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go==='#'+page));syncSend()}
function setPage(p){p=PAGE_IDS().includes(p)?p:'home';if(p!==page||!$('#page').firstChild){page=p;document.activeElement?.blur?.();renderPage();scrollTo(0,0)}}
const goPage=p=>{if($('#sheet').open)$('#sheet').close();if(p==='album')p='touche';location.hash=p==='home'?'':p;setPage(p)};

/* ---------- fenêtres ---------- */
let sheet=null,opener=null;
function openSheet(view,arg){if(!$('#sheet').open)opener=document.activeElement;sheet={view,arg};put($('#sheetIn'),VIEWS[view](arg));if(!$('#sheet').open)$('#sheet').showModal();$('#sheet').scrollTop=0;syncSend()}
$('#sheet').addEventListener('close',()=>{if($('#sheet').open)return;sheet=null;if(opener?.isConnected)opener.focus({preventScroll:true})});
for(const d of $$('dialog'))d.addEventListener('close',()=>{if(d.contains($('#toast')))document.body.append($('#toast'))});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('#sheet').close()});
const X=h`<button class="x" data-act="close" aria-label="Fermer">×</button>`;
const pick=(name,opts)=>h`<div class="pick">${opts.map((o,i)=>h`<label><input type="radio" name="${name}" value="${o}" ${i===0?'checked':''}><span>${o}</span></label>`)}</div>`;
const media=c=>{const q=encodeURIComponent(c.query||c.title);return h`<div class="btns">${linkOut(safeUrl(c.spotify)||'https://open.spotify.com/search/'+q,'Spotify')}${linkOut(safeUrl(c.youtube)||'https://www.youtube.com/results?search_query='+q,'YouTube')}${Store.mode==='server'?h`<button class="btn alt" data-act="cast" data-id="${c.id}">Sur la TV</button>`:''}${Store.integrations.lights&&c.scene?h`<button class="btn alt" data-act="light" data-id="${c.id}">Régler la lumière</button>`:''}</div>`};
const waHere=()=>!isKiosk()||ls('wa')==='1';
const sendBtn=(l='Demander à Rhouma')=>!waHere()||Store.integrations.notify?h`<button type="button" class="btn p" id="waGo">${l}</button>`:h`<a class="btn p" id="waGo" target="_blank" rel="noopener" href="#">${l}</a>`;
const copyRow=(l,v)=>h`<div class="fact"><span class="ln">${l}</span><b class="big">${v}</b><button class="link" data-act="copy" data-v="${v}">Copier</button></div>`;
const etaTxt=r=>r.eta?r.slot==='soir'?'ce soir':r.slot==='demain'?'demain':'vers '+hm(new Date(r.eta)):'';
const signOf=r=>{const g=id=>SIGNS[id]?.[0]||'🛎️';if(r.kind==='courses')return r.note.split(', ').map(x=>{const m=x.match(/^(\d+) × (.+)$/),b=m&&BASKET.find(b=>b[1]===m[2]);return b?g(b[0])+m[1]:'💬'}).join(' ');return g(r.card)+(['order','book','dinner'].includes(r.kind)?' 👥'+r.qty:'')};
const reqHtml=(r,team)=>h`<article class="req" data-req="${r._id}"><header><span>${r.title}${r.qty>1&&['order','book','dinner'].includes(r.kind)?', '+r.qty+' personnes':''}</span><time>${when(r.at)}</time></header>${(r.when||r.note)&&h`<p class="note">${[r.when,r.note].filter(Boolean).join('. ')}</p>`}
  ${r.status in STEPS?h`<div class="steps">${['Envoyée','Bien reçu','C’est fait'].map((t,i)=>h`<div class="${i<=STEPS[r.status]?'on':''}"><i></i>${t}</div>`)}</div>`:h`<p><b>${r.status==='annule'?'Annulée':'Non disponible'}</b></p>`}
  ${r.status==='en_cours'&&h`<p class="reply">Rhouma s’en occupe${etaTxt(r)?h`. Prévu <b>${etaTxt(r)}</b>`:''}.</p>`}${r.reply&&h`<p class="reply">${r.reply}</p>`}${team?TeamReq(r):r.status==='nouveau'&&h`<button class="link" data-act="cancel" data-id="${r._id}">Annuler</button>`}</article>`;
const reqText=r=>{const g=guestName();return['Bonjour Rhouma !',r.kind==='courses'?'Il nous manque :\n'+r.note.split(', ').map(x=>'- '+x).join('\n'):r.kind==='message'?r.note:`${r.kind==='book'?'Nous aimerions réserver':'Nous aimerions'} : ${r.title}`,['order','book','dinner'].includes(r.kind)&&`Nous sommes ${r.qty}.`,r.when&&`Quand : ${r.when.toLowerCase()}`,r.kind!=='courses'&&r.kind!=='message'&&r.note,g&&`Séjour : ${g}`].filter(Boolean).join('\n')};
/* La demande en cours, lue dans le formulaire affiché */
const cf=()=>$('#sheet').open?$('#sheet #reqForm'):$('#page #reqForm');
function current(){const f=cf();if(!f)return null;const id=f.dataset.id,base={status:'nouveau',at:Date.now(),guest:guestName(),qty:1,when:f.when?.value||''};
  if(id==='manque'){const l=BASKET.filter(b=>basket[b[0]]).map(b=>basket[b[0]]+' × '+b[1]);if(other.trim())l.push(other.trim());return{...base,title:'Il nous manque',card:'manque',kind:'courses',note:l.join(', '),empty:!l.length}}
  if(id==='msg'){const t=$('#msg').value.trim();return{...base,title:'Message',card:'autre',kind:'message',note:t,empty:!t}}
  const c=card(id),n=[...$$('[name=opt]:checked',f).map(x=>x.value),$('#rnote')?.value.trim()].filter(Boolean).join(', ');if(f.dataset.ask)return{...base,title:c.title,card:id,kind:'message',note:c.ask};
  return{...base,title:c.title,card:id,kind:c.type,qty:+($('#qty')?.value||1),note:n}}
function syncSend(){const a=cf()?.querySelector('#waGo'),r=current();if(!a||!r)return;if(a.tagName==='A')a.href=waUrl(card(r.card),reqText(r));a.classList.toggle('dim',!!r.empty)}
async function send(e){const r=current();if(!r)return;if(r.empty){e.preventDefault();$('#msg')?.focus();return toast(r.kind==='courses'?'Touchez + à côté de ce qu’il vous faut.':'Écrivez d’abord votre message.')}
  delete r.empty;r.sign=signOf(r);const id=Store.newId();if(await attempt(()=>Store.set('requests/'+id,r))){if(r.kind==='courses'){for(const k in basket)delete basket[k];other='';document.activeElement?.blur?.();renderPage()}setTimeout(()=>openSheet('sent',id),e.currentTarget?0:250)}}
const VIEWS={
  card(id){const c=card(id);if(!c)return h`${X}<div class="bodyy"><h2>Cette page n’est plus disponible</h2></div>`;const T=c.type,off=c.available===false,mine=tips().filter(t=>t.card===id);let act='';
    if(off)act=h`<p class="good">Indisponible pour le moment.</p>`;
    else if(['order','book','dinner','courses'].includes(T))act=h`<form id="reqForm" data-id="${id}"><div class="two2"><div class="lab">Vous êtes<div class="qty"><button type="button" data-q="-1" aria-label="Moins">−</button><output id="qty">2</output><button type="button" data-q="1" aria-label="Plus">+</button></div></div>${c.opts?.length?h`<div class="lab">Cochez ce qui vous tente<div class="pick multi">${c.opts.map(o=>h`<label><input type="checkbox" name="opt" value="${o}"><span>${o}</span></label>`)}</div></div>`:''}<div class="lab">Quand ?${pick('when',T==='book'?['Aujourd’hui','Demain','Plus tard']:['Ce soir','Ce midi','Demain'])}</div></div><input id="rnote" maxlength="300" aria-label="Une précision" placeholder="Une précision ? Allergie, heure, envie…">${sendBtn(c.cta||(T==='dinner'?'Rhouma, prépare tout':T==='book'?'Demander à réserver':'Demander à Rhouma'))}</form>`;
    else if(T==='game')act=h`<button class="btn p" data-act="${/^\w+$/.test(c.game||'')?c.game:'karaoke'}">${c.game==='studio'?'Ouvrir l’appareil photo':'On joue'}</button>`;
    else if(T==='ambiance')act=media(c);
    else if(T==='message')act=h`<form id="reqForm" data-id="msg"><textarea id="msg" maxlength="600" aria-label="Votre message" placeholder="Dites-nous tout."></textarea>${sendBtn('Envoyer à Rhouma')}</form>`;
    else if(T==='wifi'){const w=house();act=w.wifiName?h`${isKiosk()&&w.wifiPass?h`<div class="qrb">${qr('WIFI:T:WPA;S:'+w.wifiName.replace(/([\\;,:"])/g,'\\$1')+';P:'+w.wifiPass.replace(/([\\;,:"])/g,'\\$1')+';;')}<p>Scannez, vous êtes connecté.</p></div>`:''}${copyRow('Réseau',w.wifiName)}${w.wifiPass&&copyRow('Mot de passe',w.wifiPass)}`:h`<p>Demandez le code à Douaa.</p>`}
    const L=(c.links||[]).filter(l=>safeUrl(l[1]));
    return h`${own(c.img)?h`<div class="pic">${pic(c)}${X}</div>`:X}<div class="bodyy">${!own(c.img)&&h`<i class="bigi t-${tone(c)}">${ico(c.icon)}</i>`}<div><h2>${c.title}</h2>${c.line&&h`<p class="ln">${[c.line,c.price].filter(Boolean).join('. ')}</p>`}</div>
      ${T==='dinner'?h`<dl><dt>Où</dt><dd>${c.where}</dd><dt>Au menu</dt><dd>${c.menu}</dd></dl>`:''}${c.text&&h`<p>${c.text}</p>`}${c.place&&h`<p class="good">${c.place}</p>`}${c.steps?.length?h`<ol>${c.steps.map(s=>h`<li>${s}</li>`)}</ol>`:''}${mine.map(quote)}
      ${act}${T==='dinner'?h`<div class="lab">La musique qui va avec${media(c)}</div>`:''}${c.ask&&T==='info'?h`<form id="reqForm" data-id="${id}" data-ask="1">${sendBtn(c.cta)}</form>`:''}${L.length?h`<div class="btns">${L.map(l=>linkOut(l[1],l[0]))}</div>`:''}${c.how&&h`<p class="note">${c.how}</p>`}
      ${!['souci','hote'].includes(c.cat)&&h`<div class="btns"><button class="btn alt" data-done="${id}" aria-pressed="${isDone(id)}">${isDone(id)?'Fait, annuler':'C’est fait'}</button><button class="btn alt" data-act="tip" data-id="${id}">Une astuce ?</button></div>`}</div>`},
  find(){return h`${X}<div class="bodyy fnd"><h2>Dites-nous</h2><input id="fq" type="search" autocomplete="off" aria-label="Chercher" placeholder="Glaçons, wifi, poisson…"><div id="fr">${found('')}</div></div>`},
  resa(){return h`${X}<div class="bodyy"><h2>Réserver</h2><div class="list">${allCards().filter(c=>c.type==='book'&&c.available!==false).map(line)}</div></div>`},
  rhouma(){const o=house(),c=card('rhouma')||{},n=(o.phone||'').replace(/[^\d+]/g,''),l=Store.col('requests').sort((a,b)=>b.at-a.at);return h`${X}<div class="bodyy"><div class="host">${c.img&&own(c.img)?h`<img class="face" src="${img(c.img)}" alt="Rhouma">`:h`<span class="face">R</span>`}<div><h2>Rhouma</h2><p class="ln">Il a sa voiture, et réponse à presque tout.</p></div></div>
    <div class="qk"><button data-go="#manger">${ico('plate')}Être livré</button><button data-go="#manque">${ico('bag')}Il me manque…</button><button data-act="resa">${ico('home')}Réserver</button><button data-go="#souci">${ico('buoy')}Un souci</button></div>
    <form id="reqForm" data-id="msg"><textarea id="msg" maxlength="600" aria-label="Votre message" placeholder="Ou écrivez-lui ce que vous voulez…"></textarea>${sendBtn('Envoyer à Rhouma')}</form>${n&&!isKiosk()?h`<a class="btn alt" href="tel:${n}">Appeler</a>`:n?h`<p class="note">Ou appelez le ${o.phone}</p>`:''}
    <p class="note">Dans la maison, demandez Douaa.</p>${l.length?h`<h3>Vos demandes</h3><div id="live">${l.map(r=>reqHtml(r))}</div>`:''}<div class="lk"><button class="link" data-act="hello">Refaire l’accueil</button><button class="link" data-act="team">Espace équipe</button></div></div>`},
  sent(id){const r=Store.get('requests/'+id);if(!r)return h`${X}<div class="bodyy"><h2>Demande effacée</h2></div>`;const k=!waHere(),n=waNum(card(r.card));
    return h`${X}<div class="bodyy ctr"><h2>${r.notified?'Rhouma est prévenu':k?'Presque fini':'C’est noté'}</h2>${r.notified?h`<p>Son téléphone a sonné. Dès qu’il répond, vous le voyez ici.</p>`:k?n?h`<div class="qrb">${qr(waUrl(card(r.card),reqText(r)))}</div><p class="big">Scannez, puis appuyez sur envoyer.</p><p class="note">Le message est déjà écrit pour Rhouma.</p>`:h`<p>Demande enregistrée. Prévenez aussi Rhouma ou Douaa de vive voix.</p>`:Store.integrations.notify?h`<p>Il reste à prévenir Rhouma.</p><a class="btn p" target="_blank" rel="noopener" href="${waUrl(card(r.card),reqText(r))}">Lui écrire sur WhatsApp</a>`:h`<p>Appuyez sur envoyer dans WhatsApp, et Rhouma s’en occupe.</p>`}
      <div id="live1">${reqHtml({...r,_id:id})}</div><button class="btn alt" data-act="close">Terminé</button></div>`},
  qr(a){return h`${X}<div class="bodyy ctr"><h2>${a.l}</h2><div class="qrb">${qr(a.u)}</div><p>Scannez avec votre téléphone.</p></div>`},
  tip(id){return h`${X}<div class="bodyy"><h2>Votre astuce</h2><p>Pour : ${card(id)?.title}</p>${tipForm(id)}</div>`},
  bravo(a){const pz=house().prize;return h`${X}<div class="bodyy ctr"><h2>${a.all?'Programme bouclé':a.n>1?'Et de '+a.n+' !':'Premier tampon'}</h2><p>${a.all?pz?h`Vous avez gagné : <b>${pz}</b>. Montrez cet écran à Rhouma ou Douaa.`:'Vous avez tout fait. La maison est officiellement à vous.':(a.id==='touche'?'Merci pour les suivants':card(a.id)?.title)+', c’est dans la boîte.'}</p><button class="btn p" data-act="studio">Garder une photo</button>${a.id!=='touche'&&h`<button class="btn alt" data-act="tip" data-id="${a.id}">Laisser une astuce au prochain</button>`}</div>`},
  merci(a){const l=socialLinks();return h`${X}<div class="bodyy ctr"><h2>${a.low?'Merci de nous le dire':'Merci'}</h2><p>${a.low?'Dites à Rhouma ce qui coince, on peut encore l’arranger pendant votre séjour.':a.tip?'C’est transmis à la maison. Si elle le garde, il s’affichera ici.':'Le message est passé à toute l’équipe.'}</p>${a.low&&h`<button class="btn p" data-act="rhouma">Écrire à Rhouma</button>`}${l.review&&linkOut(l.review,'Donner un avis public')}<button class="btn ${a.low?'alt':'p'}" data-act="${a.low?'close':'share'}">${a.low?'Fermer':'Montrer la maison à un ami'}</button></div>`},
  photo(id){const p=Store.get('photos/'+id);return p?h`${X}<div class="pic"><img class="full" src="${img(p.url)}" alt="Photo du séjour"></div><div class="bodyy">${isKiosk()?'':h`<button class="btn p" data-act="dl" data-u="${img(p.url)}">Enregistrer</button>`}<p class="note">Avant de publier, demandez l’accord des personnes.</p></div>`:h`${X}<div class="bodyy"><h2>Photo supprimée</h2></div>`}
};
const openCard=id=>openSheet('card',id);
const SYN={manque:'glacons glace charbon eau pain chaussures ballon lait courses supermarche epicerie sel huile piles',kemia:'apero tapas kamia aperitif',bbq:'charbon viande grillades',poisson:'peche barbecue poissonnier dorade',plage:'mer sable baignade descendre',criques:'calanque baignade',marche:'randonnee balade promenade coucher soleil',petanque:'boules',spikeball:'ballon beach',karaoke:'chanter micro musique fete',coupure:'electricite courant batterie lumiere noir panne',piscine:'nettoyer propre epuisette feuilles',wifi:'internet code mot de passe reseau',urgence:'medecin docteur police pompier hopital blesse',pizza:'livraison livrer','manara-livre':'livraison couscous traditionnel',manara:'restaurant',demna:'restaurant vin','domaine-cap-zebib':'restaurant chic','diner-film':'cinema film netflix',jeux:'cartes societe scrabble',photo:'instagram cadre selfie',autre:'probleme aide casse'};
function found(q){const w=nm(q).split(/\s+/).filter(x=>x.length>1);if(!w.length)return h`<div class="pick">${QUICK.map(([l,,t])=>h`<button data-go="${t}"><span>${l}</span></button>`)}</div>`;
  const pool=[{id:'#manque',t:'Il me manque',line:'Charbon, glaçons, eau, pain',x:SYN.manque},...allCards().filter(c=>c.cat!=='hote').map(c=>({id:c.id,t:c.title,line:c.line,x:SYN[c.id]||'',b:c.text}))];
  const l=pool.map(c=>{const a=nm(c.t+' '+c.x),b=nm((c.line||'')+' '+(c.b||''));return{c,s:w.reduce((s,k)=>{const r=k.length>4?k.replace(/s$/,''):k;return s+(a.includes(r)?3:b.includes(r)?1:0)},0)}}).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,6);
  return h`<div class="list">${l.map(({c})=>h`<button class="rowb" data-go="${c.id}"><span><b>${c.t}</b><span class="ln">${c.line}</span></span></button>`)}<button class="rowb" data-act="askq"><i>${ico('chat')}</i><span><b>Demander à Rhouma</b><span class="ln">${q}</span></span></button></div>`}
async function copyText(value){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);toast('Copié');return}}catch{}const el=document.createElement('textarea');el.value=value;el.style.position='fixed';el.style.opacity='0';($('#sheet').open?$('#sheet'):document.body).append(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();toast(ok?'Copié':'Copie indisponible sur cet appareil.')}
async function decodePhoto(file){if(typeof createImageBitmap==='function'){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}}
  const u=URL.createObjectURL(file),im=new Image();try{await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(Error('Image illisible'));im.src=u});return im}finally{URL.revokeObjectURL(u)}}
async function saveBlob(blob,name){
  if(window.claude?.use){const d=await claude.use('downloads');if(!d)return toast('Appuyez longuement sur la photo pour l’enregistrer.');try{await d.save({filename:name,data:blob})}catch{toast('La photo n’a pas été enregistrée.')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
async function shrink(file,max=1600){const b=await decodePhoto(file);const k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close?.();return new Promise(r=>c.toBlob(r,'image/jpeg',.84))}
const ytId=u=>(String(u||'').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)||[])[1];

/* ---------- écran de veille ---------- */
let vt=null,vi=0,vOn=false;
const scenes=()=>{const G=gallery(),ph=(g,k)=>own(card(g)?.img)?card(g).img:G.length?G[k%G.length]:'',s=SCENES.map(([t,tn,g],k)=>({t,tn,g,p:ph(g,k)}));if(guestName())s.unshift({t:guestName()+', on fait quoi\u00a0?',tn:'pink',g:'#home',p:ph('',3)});tips().slice(0,8).forEach((x,k)=>s.splice(2+k*2,0,{t:x.text,by:x.by||'Un voyageur',tn:['ink','blue'][k%2],p:ph(x.card,k+1),g:x.card||'#touche'}));const l=house().veille;return l?l.split('\n').filter(Boolean).map((t,k)=>({t:t.trim(),tn:TONES[k%5==1?0:2],p:ph('',k),g:'#home'})).concat(s):s};
function nextScene(){const l=scenes(),s=l[vi++%l.length],box=$('#vs'),e=document.createElement('div');e.className='vs';put(e,h`${s.p?h`<img src="${s.p}" alt="">`:h`<div class="vc t-${s.tn||'blue'}"></div>`}<div class="vt"><p class="${s.t.length>60?'lg':''}">${s.by?'« '+s.t+' »':s.t}</p>${s.by?h`<cite>${s.by}, voyageur</cite>`:''}<button class="btn w" data-vgo="${s.g}">${s.by?'Voir':'Oui'}</button></div>`);
  const im=e.firstElementChild,show=()=>{if(!vOn)return;box.append(e);requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('on')));setTimeout(()=>{while(box.children.length>1)box.firstElementChild.remove()},2600)};im.decode?im.decode().then(show,show):show()}
function veille(on){if(on===vOn)return;vOn=on;const v=$('#veille');clearInterval(vt);if(!on){v.classList.add('bye');setTimeout(()=>{if(!vOn){v.hidden=true;put($('#vs'),'')}},420);return}
  $('#hello').hidden=true;[$('#sheet'),$('#stage'),$('#studio')].forEach(d=>d.open&&d.close());for(const k in basket)delete basket[k];other='';document.activeElement?.blur?.();location.hash.length>1&&!['#tv'].includes(location.hash)&&history.replaceState(null,'',location.pathname+location.search);page='';setPage('home');
  v.classList.remove('bye');v.hidden=false;v.classList.add('first');setTimeout(()=>v.classList.remove('first'),3100);tick();nextScene();vt=setInterval(nextScene,7500)}
$('#veille').addEventListener('click',e=>{if(isTv())return;const g=e.target.closest('[data-vgo]')?.dataset.vgo;veille(false);e.stopPropagation();if(Store.needCode||maybeHello())return;if(g)go(g)});
const tick=()=>{const t=hm(new Date());for(const e of[$('#now'),$('#vnow')])if(e&&e.textContent!==t)e.textContent=t;const s=$('#vsun');if(s)s.textContent=hm(sunset())};
let last=Date.now();for(const n of['pointerdown','keydown','input','touchstart','wheel'])addEventListener(n,()=>window.lastTouch=last=Date.now(),{passive:true,capture:true});
setInterval(()=>{tick();if(!isKiosk()||vOn||!$('#team').hidden||!$('#rh').hidden)return;const lim=$('#stage').open||$('#studio').open?300:Math.max(20,+house().idle||75);if(Date.now()-last>lim*1000)veille(true)},2000);
setInterval(()=>{if(!vOn&&page==='home'&&!Store.needCode)renderPage()},6e5);
let lock=null;const awake=async()=>{if((isKiosk()||isTv())&&!document.hidden&&navigator.wakeLock)try{lock=await navigator.wakeLock.request('screen')}catch{}};document.addEventListener('visibilitychange',awake);
function setKiosk(on){root.classList.toggle('kiosk',on);ls('kiosk',on?1:0);awake();last=Date.now()}

/* ---------- la première rencontre : le mot de Rym et Taher, quelques questions, puis le programme ---------- */
let hi=null,ht=[];
const hstop=()=>{ht.forEach(clearTimeout);ht=[]};
function maybeHello(){if(isTv()||Store.needCode||Store.mode==='loading'||group()||!$('#team').hidden||!$('#rh').hidden)return false;hello();return true}
function hello(){const g=group(),s=stay(),live=!s.closed&&!s.demo;hi={k:0,name:g?.name||(live&&s.guest)||'',from:g?.from||(live&&s.from)||isoD(new Date()),to:g?.to||(live&&s.to)||isoD(new Date(Date.now()+3*DAY)),who:g?.who||'',kids:g?.kids??null,pace:g?.pace||'',eat:g?.eat||[],help:g?.help??null};if($('#sheet').open)$('#sheet').close();$('#hello').hidden=false;helloStep()}
const hsteps=()=>['hi','name','dates','who','pace','eat',...(hi.eat.includes('cuisine')?['help']:[]),'build'];
const opt=(a,v,ic,t,sub,on)=>h`<button data-h="${a}" data-v="${v}" aria-pressed="${!!on}"><i>${ico(ic)}</i><b>${t}</b>${sub&&h`<span>${sub}</span>`}</button>`;
const nightsTxt=()=>{const n=nightsOf(hi);return(n===1?'Une nuit':n+' nuits')+(n===1?' : on va à l’essentiel.':n<4?' : de quoi goûter à tout.':n<7?' : le temps de prendre des habitudes.':' : vous allez connaître tout le village.')};
function helloStep(){hstop();const S=hsteps(),k=S[hi.k],E=$('#hello'),G=gallery();E.className='h-'+k;E.scrollTop=0;
  const m=stay().message&&!stay().closed?stay().message.split('\n').filter(Boolean):WELCOME,qs=S.length-2;
  const nav=h`<div class="hnav"><button class="back" data-h="back" aria-label="Question précédente">${ico('back')}</button><p class="dots" aria-label="Question ${hi.k} sur ${qs}">${Array.from({length:qs},(_,i)=>h`<i class="${i<hi.k?'on':''}"></i>`)}</p><button class="link" data-h="skip">Passer</button></div>`;
  const Q=(t,sub,body)=>h`<div class="hq">${nav}<h1>${t}</h1>${sub&&h`<p class="hs">${sub}</p>`}${body}</div>`;
  put(E,k==='hi'?h`<div class="harch">${G[0]?h`<img src="${G[0]}" alt="">`:h`<b>Thinissa</b>`}</div><div class="hb">${m.map((x,i)=>i?h`<p style="--i:${i}">${x}</p>`:h`<h1>${x}</h1>`)}<p class="sig" style="--i:${m.length}">${house().contactName||'Rym et Taher'}</p><button class="btn p" data-h="next" style="--i:${m.length+1}">Commencer l’expérience</button><button class="link" data-h="skip">Passer</button></div>`
    :k==='name'?Q('On vous appelle comment ?','Quelques questions, et on vous prépare un programme avec ce que nos voyageurs ont préféré ces dernières années.',h`<form id="hName"><input id="hn1" maxlength="40" autocomplete="off" aria-label="Votre prénom ou celui du groupe" placeholder="Leïla, les Martin, la bande…" value="${hi.name}"><button class="btn p">C’est parti</button></form>`)
    :k==='dates'?Q((hi.name?hi.name+', vous':'Vous')+' restez jusqu’à quand ?','',h`<form id="hDates"><div class="two2d"><label for="hd1">Arrivée<input id="hd1" type="date" required value="${hi.from}"></label><label for="hd2">Départ<input id="hd2" type="date" required value="${hi.to}"></label></div><p class="hn" id="hnights">${nightsTxt()}</p><button class="btn p">Continuer</button></form>`)
    :k==='who'?Q('C’est qui, la bande ?','',h`<div class="hop c3">${opt('who','famille','home','La famille','',hi.who==='famille')}${opt('who','amis','smile','Les amis','',hi.who==='amis')}${opt('who','duo','heart','En duo','',hi.who==='duo')}</div><div class="hk" ${hi.who&&hi.who!=='duo'?'':'hidden'}><h2>Des enfants dans l’équipe ?</h2><div class="hop c2 sm">${opt('kids','1','ball','Oui','',hi.kids===true)}${opt('kids','0','moon','Non','',hi.kids===false)}</div></div>`)
    :k==='pace'?Q('Votre séjour rêvé ?','',h`<div class="hop c3">${opt('pace','maison','pool','On ne bouge pas','La piscine, le cadre, le calme',hi.pace==='maison')}${opt('pace','proche','wave','Juste à côté','La plage, une marche, des choses simples',hi.pace==='proche')}${opt('pace','loin','sail','On explore','Bateau, criques, bonnes adresses',hi.pace==='loin')}</div>`)
    :k==='eat'?Q('Et pour manger ?','Touchez tout ce qui vous ressemble.',h`<div class="hop c2">${opt('eat','cuisine','fish','On cuisine','Poisson du jour, barbecue',hi.eat.includes('cuisine'))}${opt('eat','livre','basket','On se fait livrer','Kémia, pizzas, plats du coin',hi.eat.includes('livre'))}${opt('eat','sort','plate','On sort','Deux ou trois tables à connaître',hi.eat.includes('sort'))}${opt('eat','tout','heart','Un peu de tout','',hi.eat.length===3)}</div><button class="btn p" data-h="next" ${hi.eat.length?'':'disabled'}>Continuer</button>`)
    :k==='help'?Q('On vous simplifie la cuisine ?','Rhouma peut vous apporter tastira, salade méchouia, salade verte et les frites de Cap Zebib.',h`<div class="hop c2">${opt('help','1','basket','Oui, avec plaisir','',hi.help===true)}${opt('help','0','fire','Non merci, on gère','',hi.help===false)}</div>`)
    :h`<div class="hset"><div class="orb"><i></i><i></i><i></i><b>${ico('sun')}</b></div><h1 id="hT">Personnalisation en cours</h1><ul id="hL"></ul></div>`);
  if(k==='build'){const n=nightsOf(hi),l=[(n===1?'Une nuit':n+' nuits')+' à Cap Zebib',{famille:'Une famille',amis:'Une bande d’amis',duo:'Un duo'}[hi.who]+(hi.kids?', avec enfants':''),{maison:'Un séjour au calme, à la maison',proche:'Des sorties simples, juste à côté',loin:'L’envie de tout explorer'}[hi.pace],'Les coups de cœur de nos voyageurs','Votre programme, jour par jour'];
    l.forEach((t,i)=>ht.push(setTimeout(()=>{$('#hL')?.insertAdjacentHTML('beforeend',out(h`<li>${ico('check')}${t}</li>`))},500+i*820)));ht.push(setTimeout(()=>{const e=$('#hT');if(e){e.textContent='C’est prêt'+(hi.name?', '+hi.name:'');E.classList.add('ready')}},500+l.length*820))}}
const saveGroup=x=>attempt(()=>Store.set('live/groupe',{name:hi.name,from:hi.from,to:hi.to,who:hi.who,kids:!!hi.kids,pace:hi.pace,eat:hi.eat,help:!!hi.help,skip:!!x,at:Date.now()}));
const helloEnd=()=>{hstop();$('#hello').hidden=true;put($('#hello'),'');daySel=null;page='home';renderPage();scrollTo(0,0)};
const hnext=(wait=320)=>{hstop();ht.push(setTimeout(async()=>{hi.k++;if(hsteps()[hi.k]==='build'){if(!await saveGroup()){hi.k--;return helloStep()}helloStep();ht.push(setTimeout(()=>{helloEnd();$('.home')?.classList.add('fresh');confetti()},5900))}else helloStep()},wait))};
$('#hello').addEventListener('click',async e=>{const b=e.target.closest('[data-h]');if(!b)return;const d=b.dataset,press=on=>b.setAttribute('aria-pressed',on),only=()=>$$('[data-h='+d.h+']').forEach(x=>x.setAttribute('aria-pressed',x===b));
  if(d.h==='skip'){b.disabled=true;await saveGroup(true);helloEnd()}
  else if(d.h==='back'){hi.k=Math.max(0,hi.k-1);helloStep()}
  else if(d.h==='next')hnext(0);
  else if(d.h==='who'){hi.who=d.v;only();if(d.v==='duo'){hi.kids=false;hnext()}else{hi.kids=null;$$('[data-h=kids]').forEach(x=>x.setAttribute('aria-pressed',false));$('.hk').hidden=false;$('.hk').scrollIntoView({behavior:'smooth',block:'nearest'})}}
  else if(d.h==='kids'){hi.kids=d.v==='1';only();hnext()}
  else if(d.h==='pace'){hi.pace=d.v;only();hnext()}
  else if(d.h==='help'){hi.help=d.v==='1';only();hnext()}
  else if(d.h==='eat'){const A=['cuisine','livre','sort'];hi.eat=d.v==='tout'?(hi.eat.length===3?[]:A):hi.eat.includes(d.v)?hi.eat.filter(x=>x!==d.v):A.filter(x=>x===d.v||hi.eat.includes(x));$$('[data-h=eat]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v==='tout'?hi.eat.length===3:hi.eat.includes(x.dataset.v)));$('#hello .btn[data-h=next]').disabled=!hi.eat.length}});
$('#hello').addEventListener('input',e=>{if(e.target.type!=='date')return;const a=$('#hd1').value,b=$('#hd2').value;if(a&&b&&d0(b)>d0(a)){hi.from=a;hi.to=b;$('#hnights').textContent=nightsTxt()}else $('#hnights').textContent='Le départ vient après l’arrivée.'});


/* ---------- les petits rappels de la journée ---------- */
let snd=null;const chime=()=>{try{snd??=new AudioContext();[[880,0],[1320,.16]].forEach(([f,t])=>{const o=snd.createOscillator(),g=snd.createGain(),n=snd.currentTime+t;o.frequency.value=f;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.12,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+.9);o.connect(g).connect(snd.destination);o.start(n);o.stop(n+1)})}catch{}};
const mins=d=>{const[a,b]=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Tunis'}).split(':');return a*60+ +b};
function nudgeFor(slot){const P=programme(),g=group(),ok=id=>!isDone(id)&&card(id)&&card(id).available!==false&&!(g?.kids&&PROG.noKids.includes(id)),mine=P.length?P[todayI(P)].items.map(x=>x.c.id).filter(x=>x!=='touche'&&ok(x)):[];
  return card(slot[4].find(id=>mine.includes(id))||(slot[0]==='soir'||slot[0]==='midi'?null:mine[0])||slot[4].find(ok))}
function showNudge(slot){const c=nudgeFor(slot),e=$('#nudge');if(!c)return false;put(e,h`${vis(c)}<div><p class="ln">${guestName()?guestName()+'. ':''}${slot[3]}</p><b>${c.title}</b></div><button class="x" data-n="x" aria-label="Fermer">×</button><div class="btns"><button class="btn p" data-n="go" data-id="${c.id}">On y va</button><button class="btn alt" data-n="done" data-id="${c.id}">C’est fait</button></div>`);e.hidden=false;chime();clearTimeout(showNudge.t);showNudge.t=setTimeout(()=>e.hidden=true,12e5);return true}
function checkNudge(now=new Date()){if(isTv()||house().noNudge||!group()||!$('#nudge').hidden||!$('#hello').hidden||!$('#team').hidden||!$('#rh').hidden||[$('#sheet'),$('#stage'),$('#studio')].some(d=>d.open))return;
  const m=mins(now),s=mins(sunset(now)),sl=NUDGES.find(([,a,b])=>a<0?m>=s+a&&m<=s+b:m>=a&&m<=b);if(!sl)return;const key=now.toDateString()+sl[0]+group().at,l=(ls('nudges')||'').split('|');if(l.includes(key))return;ls('nudges',[...l,key].slice(-12).join('|'));return showNudge(sl)}
$('#nudge').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;e.stopPropagation();$('#nudge').hidden=true;if(b.dataset.n==='x')return;if(vOn)veille(false);b.dataset.n==='go'?openCard(b.dataset.id):toggleDone(b.dataset.id)});
setInterval(()=>checkNudge(),2e4);

/* ---------- la réponse de Rhouma s'affiche d'elle-même, même en veille ---------- */
let before=null;
function watchReqs(){const now=Object.fromEntries(Store.col('requests').map(r=>[r._id,[r.status,r.eta||0]]));if(before&&!isTv()&&$('#team').hidden&&$('#rh').hidden)for(const r of Store.col('requests')){const o=before[r._id];if(!o||String(o)===String(now[r._id])||!['en_cours','fait','refuse'].includes(r.status))continue;
    if(sheet?.view==='sent'&&sheet.arg===r._id){chime();continue}const e=$('#nudge');put(e,h`<span class="ph art t-pink emo">${(r.sign||'🛎️').split(' ')[0].replace(/\d+$/,'')}</span><div><p class="ln">Rhouma vous répond</p><b>${r.status==='fait'?'C’est fait':r.status==='refuse'?'Pas possible cette fois':etaTxt(r)?'Prévu '+etaTxt(r):'Bien reçu'}</b><p>${r.title}</p></div><button class="x" data-n="x" aria-label="Fermer">×</button>`);e.hidden=false;chime();clearTimeout(showNudge.t);showNudge.t=setTimeout(()=>e.hidden=true,45e3)}before=now}

/* ---------- télévision : la veille tourne, et ce qu’on envoie passe devant ---------- */
let shown=null;
function renderScreen(){const s=Store.get('live/screen'),el=$('#screen'),live=s&&(s.card||s.title);
  if(!isTv()||!live){el.hidden=true;put(el,'');shown=null;return}if(shown===s.at)return;const c=s.card?card(s.card):{title:s.title,line:s.line,img:s.img};if(!c)return;shown=s.at;const y=Store.mode==='server'&&ytId(c.youtube);
  put(el,h`${y?h`<iframe allow="autoplay;fullscreen" src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1"></iframe>`:h`${own(c.img)?h`<img src="${c.img}" alt="">`:''}<div class="t"><h2>${c.title}</h2><p>${c.line}</p></div>`}`);el.hidden=false;if(Store.canWrite)Store.set('live/ack',{at:s.at}).catch(()=>{})}
const cast=async d=>{if(await attempt(()=>Store.set('live/screen',{...d,at:Date.now()})))toast(Store.mode==='server'?'Envoyé à la télévision':'La télévision demande la version serveur.')};
function setTv(on){root.classList.toggle('tv',on);if(on){vOn=false;veille(true);renderScreen();awake()}}

/* ---------- actions ---------- */
const ACT={
  close:()=>$('#sheet').close(),team:()=>{location.hash='equipe'},find:()=>{openSheet('find');$('#fq').focus()},rhouma:()=>openSheet('rhouma'),resa:()=>openSheet('resa'),veille:()=>veille(true),hello:()=>hello(),
  askq:()=>{const q=$('#fq').value.trim();openSheet('rhouma');$('#msg').value=q;syncSend()},qr:b=>openSheet('qr',{u:b.dataset.u,l:b.dataset.l}),tip:b=>openSheet('tip',b.dataset.id),
  share:async()=>{if(isKiosk())return openSheet('qr',{u:socialLinks().website||socialLinks().instagram||'https://wa.me/?text='+encodeURIComponent(shareText()),l:'Montrer la maison'});if(navigator.share)try{return await navigator.share({text:shareText()})}catch(e){if(e.name==='AbortError')return}copyText(shareText())},
  cancel:b=>attempt(()=>Store.merge('requests/'+b.dataset.id,{status:'annule'}),'Annulé. Prévenez aussi Rhouma.'),
  copy:b=>copyText(b.dataset.v),cast:b=>cast({card:b.dataset.id}),light:b=>attempt(()=>Store.call('light',{card:b.dataset.id}),'Lumière réglée'),photo:b=>openSheet('photo',b.dataset.id),
  dl:async b=>{const r=await fetch(b.dataset.u).catch(()=>null);r?.ok?saveBlob(await r.blob(),'thinissa.jpg'):toast('Appuyez longuement sur la photo pour l’enregistrer.')}
};
document.addEventListener('click',e=>{
  const ext=isKiosk()&&e.target.closest('a[target=_blank]');if(ext&&!(waHere()&&ext.href.startsWith('https://wa.me/'))){e.preventDefault();return openSheet('qr',{u:ext.href,l:ext.querySelector('b')?.textContent||ext.textContent.trim()})}
  if(e.target.closest('#waGo')){syncSend();return void send(e)}
  const b=e.target.closest('button');if(!b||b.closest('#team')&&!b.dataset.act||b.closest('#veille,#hello,#nudge,#rh'))return;const d=b.dataset;
  if(d.go)go(d.go);
  else if(d.act&&ACT[d.act])ACT[d.act](b);
  else if(d.done)toggleDone(d.done);
  else if(d.day){daySel=+d.day;renderPage()}
  else if(d.plus||d.minus){const k=d.plus||d.minus;basket[k]=Math.max(0,Math.min(20,(basket[k]||0)+(d.plus?1:-1)));const r=b.closest('.bkr');r.classList.toggle('on',!!basket[k]);r.querySelector('output').textContent=basket[k];syncSend()}
  else if(d.q){const o=$('#qty');o.value=Math.max(1,Math.min(40,+o.value+ +d.q));syncSend()}
  else if(d.mood)attempt(()=>Store.set('reviews/'+Store.newId(),{kind:'humeur',stars:+d.mood,text:'',by:'',ok:false,card:'',guest:guestName(),at:Date.now()})).then(k=>k&&openSheet('merci',{low:+d.mood<3}))
});
document.addEventListener('input',e=>{if(e.target.id==='fq')return put($('#fr'),found(e.target.value));if(e.target.id==='other')other=e.target.value;if(e.target.closest('#reqForm'))syncSend()});
document.addEventListener('submit',async e=>{const f=e.target;if(f.closest('#team'))return;e.preventDefault();const b=f.querySelector('.btn');
  if(f.id==='hName'){hi.name=$('#hn1').value.trim();$('#hn1').blur();return hnext(0)}
  if(f.id==='hDates'){const a=$('#hd1').value,b=$('#hd2').value;if(!(d0(b)>d0(a)))return toast('Le départ vient après l’arrivée.');hi.from=a;hi.to=b;return hnext(0)}
  if(f.id==='joinForm')return attempt(()=>Store.join($('#code').value.trim()));
  if(f.id==='reqForm')return $$('#waGo',f)[0]?.click();
  if(f.classList.contains('tipF')){b.disabled=true;const imp=f.kind.value===KINDS[2],ok=await attempt(()=>Store.set('reviews/'+Store.newId(),{kind:f.kind.value,stars:0,text:f.t.value.trim(),by:f.by.value.trim(),ok:f.ok.checked,card:f.dataset.card,guest:guestName(),at:Date.now()}));b.disabled=false;if(ok){document.activeElement?.blur?.();f.reset();openSheet('merci',{tip:1,low:imp});if(!imp)confetti()}return}
  window.playSubmit?.(f)});

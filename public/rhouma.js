/* L'écran de Rhouma : une demande à la fois, de grandes images, une voix, trois gestes. */
const AR={'Dès que possible':'في أقرب وقت','Ce soir':'الليلة','Demain':'غدا','Ce midi':'اليوم في الغداء','Aujourd’hui':'اليوم','Plus tard':'فيما بعد'};
const RT={fr:{ok:'Bien reçu',when:'Quand ?',done:'C’est fait',no:'Pas possible',none:'Rien à faire',start:'Commencer',m15:'15 min',m30:'30 min',h1:'1 heure',soir:'Ce soir',demain:'Demain',undo:'Annuler',call:'Appeler',listen:'Écouter'},ar:{ok:'وصلني',when:'وقتاش؟',done:'تمّ',no:'ما ينجمش',none:'ما فمّا شي',start:'ابدا',m15:'15 دقيقة',m30:'30 دقيقة',h1:'ساعة',soir:'الليلة',demain:'غدا',undo:'رجوع',call:'كلّم',listen:'اسمع'}};
let rl=ls('rh_lang')||'ar',rOn=!!(window.Notification&&Notification.permission==='granted'&&ls('rh_on')),rUndo=null,rSeen=new Set(),rLast=0;
const rT=k=>RT[rl][k];
const rParts=r=>{if(r.kind==='courses')return r.note.split(', ').map(x=>{const m=x.match(/^(\d+) × (.+)$/),b=m&&BASKET.find(b=>b[1]===m[2]);return b?{e:SIGNS[b[0]][0],n:+m[1],fr:m[2],ar:SIGNS[b[0]][1]}:{e:'💬',txt:x}});
  const s=SIGNS[r.card]||SIGNS.autre,l=[{e:s[0],fr:r.title,ar:s[1]}];if(['order','book','dinner'].includes(r.kind))l.push({e:'👥',n:r.qty,fr:'personnes',ar:'أشخاص'});if(r.note&&(r.kind!=='message'||r.card==='autre'))l.push({e:'💬',txt:r.note});return l};
const WHENS={'Dès que possible':'⏱️','Ce soir':'🌙','Demain':'🌅','Ce midi':'☀️','Aujourd’hui':'☀️','Plus tard':'📅'};
/* La voix du téléphone lit la demande. Ce que le voyageur a écrit lui-même est lu en français. */
function say(r){if(!window.speechSynthesis)return;speechSynthesis.cancel();const has=speechSynthesis.getVoices().some(v=>v.lang.startsWith('ar')),ar=rl==='ar'&&(has||!speechSynthesis.getVoices().length),out=[[ar?'طلب جديد':'Nouvelle demande',ar]];
  for(const p of rParts(r))out.push(p.txt?[p.txt,false]:[(p.n?p.n+' ':'')+(ar?p.ar:p.fr),ar]);if(r.when)out.push([ar?AR[r.when]||r.when:r.when,ar&&!!AR[r.when]]);
  for(const[t,a]of out){const u=new SpeechSynthesisUtterance(t);u.lang=a?'ar':'fr-FR';u.rate=.88;speechSynthesis.speak(u)}}
const rList=()=>Store.col('requests').filter(r=>['nouveau','en_cours'].includes(r.status)).sort((a,b)=>(a.status==='nouveau'?0:1)-(b.status==='nouveau'?0:1)||a.at-b.at);
const rBtn=(k,cls,e,t,id)=>h`<button class="rb ${cls}" data-r="${k}" data-id="${id||''}"><i>${e}</i>${t}</button>`;
const rCard=r=>h`<article class="rc ${r.status}"><header><span>${r.guest||''}</span><time>${hm(new Date(r.at))}</time><button class="spk" data-r="say" data-id="${r._id}" aria-label="${rT('listen')}">🔊</button></header>
  <div class="rp">${rParts(r).map(p=>p.txt?h`<p class="rtx">💬 ${p.txt}</p>`:h`<div><i>${p.e}</i>${p.n?h`<b>${p.n}</b>`:''}<span>${rl==='ar'?p.ar:p.fr}</span></div>`)}</div>${r.when&&h`<p class="rw"><i>${WHENS[r.when]||'📅'}</i>${rl==='ar'?AR[r.when]||r.when:r.when}</p>`}
  ${r.status==='nouveau'?h`<div class="rg">${rBtn('ok','big go','👍',rT('ok'),r._id)}${rBtn('no','sm','✋',rT('no'),r._id)}</div>`
    :!r.eta?h`<h2>${rT('when')}</h2><div class="rg t3">${[['m15','🏃'],['m30','🚗'],['h1','🕐'],['soir','🌙'],['demain','🌅']].map(([k,e])=>rBtn(k,'t',e,rT(k),r._id))}</div>`
    :h`<p class="reta"><i>🚗</i>${['soir','demain'].includes(r.slot)?rT(r.slot):hm(new Date(r.eta))}</p><div class="rg">${rBtn('done','big done','✅',rT('done'),r._id)}</div>`}</article>`;
function renderRh(full){const E=$('#rh'),l=rList(),gate=Store.mode==='server'&&!Store.role;
  if(Store.mode==='loading')return put(E,h`<div class="r0"><b>…</b></div>`);
  if(gate)return put(E,h`<div class="r0"><i>🔒</i><p>${Store.linkError||'Demandez son lien à Taher.'}</p></div>`);
  document.title=(l.filter(r=>r.status==='nouveau').length?'🔴 ':'')+'Rhouma';E.dir='ltr';
  if(!rOn)return put(E,h`<div class="r0"><span class="brand">Thinissa</span><button class="rb big go" data-r="start"><i>🔔</i>${rT('start')}</button><button class="rlang" data-r="lang">${rl==='ar'?'Français':'العربية'}</button></div>`);
  const news=l.filter(r=>r.status==='nouveau'&&!rSeen.has(r._id)),tel=(house().phone||'').replace(/[^\d+]/g,'');
  put(E,h`<div class="rtop"><span class="brand">Rhouma</span><button class="rlang" data-r="lang">${rl==='ar'?'Français':'العربية'}</button></div>${l.length?l.map(rCard):h`<div class="r0 in"><i>☀️</i><p>${rT('none')}</p></div>`}${rUndo?h`<button class="rundo" data-r="undo">↩️ ${rT('undo')}</button>`:tel?h`<a class="rcall" href="tel:${tel}">📞 ${rT('call')}</a>`:''}`);
  if(news.length){news.forEach(r=>rSeen.add(r._id));rLast=Date.now();chime();navigator.vibrate?.([300,120,300]);setTimeout(()=>say(news[0]),700)}}
/* Tant que « bien reçu » n'est pas touché, l'écran insiste doucement. */
setInterval(()=>{if($('#rh').hidden||!rOn||document.hidden||Date.now()-rLast<3e4)return;const r=rList().find(r=>r.status==='nouveau');if(r){rLast=Date.now();chime();navigator.vibrate?.(300)}},5e3);
async function rPush(){if(Store.mode!=='server'||!('serviceWorker'in navigator)||!window.PushManager||!window.Notification)return;
  try{if(await Notification.requestPermission()!=='granted')return toast('Autorisez les notifications pour que le téléphone sonne.');const g=await navigator.serviceWorker.ready,{key}=await Store.call('pushkey'),k=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const sub=await g.pushManager.getSubscription()||await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});await Store.call('subscribe',{sub:sub.toJSON()});if(Store.role==='staff')toast('👍 🔔')}catch(e){console.error(e);toast('Les notifications n’ont pas pu être activées sur ce téléphone.')}}
if(location.hash==='#rhouma'&&'serviceWorker'in navigator&&location.protocol.startsWith('http')&&!window.claude){navigator.serviceWorker.register('sw.js').catch(()=>{});const m=document.createElement('link');m.rel='manifest';m.href='api/manifest?r='+encodeURIComponent(new URLSearchParams(location.search).get('r')||'');document.head.append(m)}
const rEta={m15:()=>Date.now()+9e5,m30:()=>Date.now()+18e5,h1:()=>Date.now()+36e5,soir:()=>Date.now()+1,demain:()=>Date.now()+864e5};
$('#rh').addEventListener('click',async e=>{const b=e.target.closest('[data-r]');if(!b)return;const k=b.dataset.r,id=b.dataset.id,old=id&&Store.get('requests/'+id);
  if(k==='start'){rOn=true;ls('rh_on',1);chime();renderRh();awake();return rPush()}
  if(k==='lang'){rl=rl==='ar'?'fr':'ar';ls('rh_lang',rl);return renderRh()}
  if(k==='say')return say(old);
  if(k==='undo'){const u=rUndo;rUndo=null;return void await attempt(()=>Store.set('requests/'+u.id,u.old))}
  if(!old)return;const n={ok:{status:'en_cours'},no:{status:'refuse'},done:{status:'fait'}}[k]||{status:'en_cours',eta:rEta[k](),slot:k};
  $$('#rh .rb').forEach(x=>x.disabled=true);navigator.vibrate?.(60);speechSynthesis?.cancel();const u=rUndo={id,old:{...old}};setTimeout(()=>{if(rUndo===u){rUndo=null;if(!$('#rh').hidden)renderRh()}},9e3);if(!await attempt(()=>Store.set('requests/'+id,{...old,...n}))){rUndo=null;renderRh()}});

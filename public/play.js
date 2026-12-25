/* Les jeux : karaoké, mime, qui de nous, la roue. Aucun point, aucun compte : des prénoms et on y va. */
const lines=k=>(Store.get('config/games')?.[k]||'').split('\n').map(x=>x.trim()).filter(Boolean);
const G=k=>{const l=lines(k);if(!l.length)return GAMES[k];
  if(k==='songs'){const m=new Map();l.forEach(x=>{const [t,s]=x.split('|').map(y=>y.trim());if(s)m.set(t,[...(m.get(t)||[]),s])});return m.size?[...m]:GAMES.songs}
  return l};
const seen={};const draw=(k,l)=>{const s=seen[k]??=new Set();if(s.size>=l.length)s.clear();let i;do i=Math.floor(Math.random()*l.length);while(s.has(i));s.add(i);return l[i]};
const kUrl=s=>'https://www.youtube.com/results?search_query='+encodeURIComponent(s.replace(/,/g,' ')+' karaoké');
let g=null,timer=null;
const stage=(cls,t)=>{const s=$('#stage');s.className=cls;put(s,h`<button class="x" data-act="quit" aria-label="Quitter le jeu">×</button>${t}`);if(!s.open)s.showModal();s.scrollTop=0};
const stop=()=>{clearInterval(timer);timer=null};
$('#stage').addEventListener('close',()=>{if($('#stage').open)return;stop();g=null});
const who=(name)=>h`<div class="lab">${name}<div class="pick">${players().map((p,i)=>h`<label><input type="radio" name="singer" value="${p._id}" ${(g.singer?g.singer===p._id:i===0)?'checked':''}><span>${p.name}</span></label>`)}</div><form id="addP" style="display:grid;grid-template-columns:1fr auto;gap:8px"><input id="addN" maxlength="24" aria-label="Ajouter un prénom" placeholder="${players().length?'Ajouter quelqu’un':'Un prénom pour commencer'}"><button class="btn w">Ajouter</button></form></div>`;
const singer=()=>Store.get('players/'+g.singer)||{name:'Notre star'};
const count=(sec,end)=>{stop();let t=sec;const e=$('#clock');e.textContent=t;timer=setInterval(()=>{t--;if($('#clock'))$('#clock').textContent=t;if(t<=0){stop();navigator.vibrate?.(200);end()}},1000)};
const K={
  lobby(){stage('k',h`<div class="sc"><h2>Karaoké pour les nuls</h2><p class="lead">Prenez les deux micros et la tablette. Ici, chanter juste ne rapporte rien.</p>${who('Qui passe ?')}<div class="lab">Quel répertoire ?<div class="pick">${G('songs').map((s,i)=>h`<label><input type="radio" name="theme" value="${i}" ${(g.theme||0)===i?'checked':''}><span>${s[0]}</span></label>`)}</div></div><div class="end"><button class="btn w" data-k="deal">Tirer ma chanson</button><button class="btn alt" data-k="list">Toute la liste karaoké</button></div></div>`)},
  deal(){g.song=draw('s'+g.theme,G('songs')[g.theme]?.[1]||G('songs')[0][1]);g.twist=draw('t',G('twists'));g.joker=false;K.card()},
  card(){const [t,...a]=g.song.split(',');stage('k',h`<div class="sc"><p class="lead"><b>${singer().name}</b>, voici votre destin.</p><div class="song"><b>${t}</b><span>${a.join(',')}</span></div><p class="rule">${g.twist}</p><div class="end"><button class="btn y" data-k="go">Je me lance</button>${!g.joker&&h`<button class="btn w" data-k="joker">Je ne sais pas chanter</button>`}<div class="btns"><button class="btn alt" data-k="deal" style="flex:1">Autre chanson</button><button class="btn alt" data-k="tv" style="flex:1">Sur la TV</button></div></div></div>`)},
  joker(){g.twist=draw('j',G('jokers'));g.joker=true;K.card()},
  go(){const [t]=g.song.split(',');stage('k',h`<div class="sc"><p class="lead">${g.twist}</p><p class="clock" id="clock">45</p><div class="end"><a class="btn w" target="_blank" rel="noopener" href="${kUrl(g.song)}">Ouvrir « ${t} » en karaoké</a><button class="btn y" data-k="start">Lancer les 45 secondes</button><button class="btn alt" data-k="clap">C’est fini, applaudissez</button></div></div>`)},
  start(){count(45,K.clap)},
  clap(){stop();g.n=0;stage('k',h`<div class="sc"><h2>Applaudimètre</h2><p class="lead">Tout le monde tape sur le bouton. Vous avez 8 secondes.</p><div class="gauge"><i id="gg"></i></div><button class="clap" data-clap>Bravo !</button><p class="clock" id="clock" style="font-size:80px">8</p></div>`)},
  end(){const lv=g.n>=70?3:g.n>=45?2:g.n>=20?1:0,v=GAMES.verdicts[lv],s=singer();stage('k',h`<div class="sc"><p class="lead">${s.name}, le jury a parlé.</p><h2>${v[0]}</h2><p class="rule">${v[1]}</p><div class="end"><button class="btn y" data-act="studio" data-frame="tag">La photo de la star</button><button class="btn w" data-k="lobby">Au suivant</button><button class="btn alt" data-k="list">Toute la liste karaoké</button></div></div>`);if(lv>1)confetti()},
  list(){stop();stage('k',h`<div class="sc"><h2>La liste</h2><input id="kq" aria-label="Chercher un titre ou un artiste" placeholder="Un titre, un artiste…"><a class="btn w" id="kgo" hidden target="_blank" rel="noopener" href="#">Chercher en karaoké</a><div id="klist">${klist('')}</div><div class="end"><button class="btn y" data-k="lobby">Tirer un défi</button></div></div>`)},
  tv(){const [t]=g.song.split(',');cast({title:singer().name+' chante «\u00a0'+t+'\u00a0»',line:g.twist,img:'karaoke'})}
};
const klist=q=>G('songs').map(([t,l])=>{const m=l.filter(s=>(s+t).toLowerCase().includes(q.toLowerCase()));return m.length?h`<h3 style="font-size:30px;margin:18px 0 8px">${t}</h3><div class="slist">${m.map(s=>{const [a,...b]=s.split(',');return h`<a target="_blank" rel="noopener" href="${kUrl(s)}"><b>${a}</b><span>${b.join(',')}</span></a>`})}</div>`:''});
const M={
  lobby(){stage('m',h`<div class="sc"><h2>Mime express</h2><p class="lead">Une personne mime, son équipe devine. 60 secondes.</p>${who('Qui mime ?')}<div class="end"><button class="btn p" data-m="start">Je suis prêt</button></div></div>`)},
  start(){g.ok=0;M.word();count(60,M.end)},
  word(){g.w=draw('m',G('mime'));stage('m',h`<div class="sc"><p class="lead">${singer().name} mime. Trouvés : ${g.ok}</p><p class="rule" style="font-size:clamp(38px,10vw,70px)">${g.w}</p><p class="clock" id="clock" style="font-size:90px">${g.left||60}</p><div class="end"><button class="btn y" data-m="ok">Trouvé</button><button class="btn alt" data-m="word">Passer</button></div></div>`)},
  ok(){g.ok++;M.word()},
  end(){stage('m',h`<div class="sc"><h2>${g.ok} trouvé${g.ok>1?'s':''}</h2><p class="rule">${g.ok>5?'Le mime Marceau transpire.':g.ok>2?'On a compris l’intention.':'On a surtout vu quelqu’un avoir une crampe.'}</p><div class="end"><button class="btn p" data-m="lobby">Au suivant</button></div></div>`);if(g.ok>4)confetti()}
};
const W={
  ask(){stage('m',h`<div class="sc"><p class="lead">Comptez jusqu’à trois, puis pointez tous quelqu’un du doigt.</p><p class="rule" style="font-size:clamp(38px,10vw,72px)">${draw('w',G('who'))}</p><div class="end"><button class="btn p" data-w="1">Question suivante</button><button class="btn alt" data-act="wheel">Le désigné tourne la roue</button></div></div>`)}
};
const R={
  lobby(){stage('s',h`<div class="sc"><h2>La roue</h2><p class="rule" id="spin">${players().length?'Elle est juste, mais pas tendre.':'Ajoutez des prénoms, elle choisira.'}</p><form id="addP" style="display:grid;grid-template-columns:1fr auto;gap:8px"><input id="addN" maxlength="24" aria-label="Ajouter un prénom" placeholder="Ajouter un prénom"><button class="btn">Ajouter</button></form><p class="lead">${players().map(p=>p.name).join(', ')}</p><div class="end"><button class="btn p" data-act="spin" ${players().length?'':'disabled'}>Tourner</button></div></div>`)},
  spin(b){b.disabled=true;let n=0;const ps=players(),c=G('chores');stop();const w=()=>ps[Math.floor(Math.random()*ps.length)].name+' '+c[Math.floor(Math.random()*c.length)]+'.';timer=setInterval(()=>{const e=$('#spin');if(!e)return stop();e.textContent=w();if(++n>22){stop();b.disabled=false;confetti();navigator.vibrate?.(150)}},90)}
};
const open1=(f)=>()=>{stop();$('#sheet').open&&$('#sheet').close();g={theme:0};f()};
Object.assign(ACT,{karaoke:open1(()=>K.lobby()),mime:open1(()=>M.lobby()),who:open1(()=>W.ask()),wheel:open1(()=>R.lobby()),spin:b=>R.spin(b),quit:()=>$('#stage').close()});
$('#stage').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!g)return;const d=b.dataset,r=n=>$(`#stage [name=${n}]:checked`)?.value;if(r('singer'))g.singer=r('singer');if(r('theme')!==undefined)g.theme=+r('theme');
  if(d.k==='deal'&&!g.singer||d.m==='start'&&!g.singer){$('#addN')?.focus();return toast('Ajoutez d’abord un prénom.')}
  if(d.k)K[d.k]();else if(d.m){if(d.m==='word'||d.m==='ok')g.left=$('#clock')?.textContent;M[d.m]()}else if(d.w)W.ask();
  else if(d.clap!==undefined){if(!timer&&!g.n)count(8,K.end);if(timer){g.n++;$('#gg').style.width=Math.min(100,g.n/70*100)+'%';navigator.vibrate?.(8)}}});
$('#stage').addEventListener('input',e=>{if(e.target.id==='kq'){const v=e.target.value.trim();put($('#klist'),klist(v));$('#kgo').hidden=!v;$('#kgo').href=kUrl(v)}});
window.playSubmit=async f=>{if(f.id!=='addP')return;const n=$('#addN').value.trim();if(!n)return;const id=Store.newId();if(await attempt(()=>Store.set('players/'+id,{name:n}))&&g){const cl=$('#stage').className;g.singer=id;cl==='k'?K.lobby():cl==='m'?M.lobby():R.lobby();$('#addN')?.focus()}};

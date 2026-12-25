/* Couche de données. Une seule interface, trois supports :
   - "server"  : le serveur de la maison (server.mjs) – base SQLite, accès par code de séjour ;
   - "claude"  : la page publiée sur claude.ai – base partagée de la page ;
   - "local"   : site sans serveur (Netlify) – tout reste dans la mémoire de l'appareil ;
   - "preview" : aucun support disponible, rien n'est conservé. */
window.Store = (() => {
  const COLS=['cards','config','partners','requests','reviews','photos','live','players','scores','votes','frames'];
  const docs=new Map(), subs=[];
  const S={mode:'loading', admin:false, canWrite:false, canUpload:false, integrations:{}, needCode:false, stale:false, docs};
  const emit=c=>subs.forEach(f=>f(c));
  S.on=f=>subs.push(f);
  S.get=p=>docs.get(p);
  S.col=c=>[...docs].filter(([k])=>k.startsWith(c+'/')).map(([k,d])=>({...d,_id:k.slice(c.length+1)}));
  S.newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  let w={set:async()=>{},del:async()=>{},upload:async()=>{throw Error('Envoi de photos indisponible')},removeFile:async()=>{},login:null};
  S.set=async(p,d)=>{const x=JSON.parse(JSON.stringify(d));delete x._id;const r=await w.set(p,x);docs.set(p,r?.data||x);emit(p.split('/')[0])};
  S.merge=(p,d)=>S.set(p,{...(docs.get(p)||{}),...d});
  S.del=async p=>{await w.del(p);docs.delete(p);emit(p.split('/')[0])};
  S.upload=b=>w.upload(b);
  S.removeFile=id=>w.removeFile(id);
  S.call=async(path,body)=>{
    const r=await fetch('api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw Error(j.error||'Le serveur ne répond pas. Réessayez.');
    return j};

  async function claudeMode(){
    const [db,user,assets]=await Promise.all(['db','user','assets'].map(n=>claude.use(n).catch(()=>null)));
    if(!db)return false;
    S.mode='claude';
    S.admin=!!(await user?.canEdit().catch(()=>false));
    S.canWrite=(await user?.can('data.write').catch(()=>null))!==false;
    S.canUpload=!!assets;
    w={set:(p,d)=>db.doc(p).set(d),del:p=>db.doc(p).delete(),
      upload:async b=>{const a=await assets.upload(b);return{id:a.id,url:'/_blob/'+a.id}},
      removeFile:id=>assets?assets.delete(id):null};
    const timer=setTimeout(()=>{S.stale=true;emit('status')},10000);
    COLS.forEach(c=>db.collection(c).onSnapshot(q=>{
      if(!q.metadata.fromCache){clearTimeout(timer);S.stale=false}
      const seen=new Set(q.docs.map(d=>c+'/'+d.id));
      for(const k of [...docs.keys()])if(k.startsWith(c+'/')&&!seen.has(k))docs.delete(k);
      q.docs.forEach(d=>docs.set(c+'/'+d.id,d.data()));
      emit(c);
    },()=>{clearTimeout(timer);S.stale=true;emit('status')}));
    return true}

  async function serverMode(){
    const r=await fetch('api/state').catch(()=>null);
    if(!r||!(r.headers.get('content-type')||'').includes('json'))return false;
    S.mode='server';
    const load=async res=>{const j=await res.json();S.needCode=res.status===401;S.admin=!!j.admin;S.integrations=j.integrations||{};S.canWrite=S.canUpload=!S.needCode;
      docs.clear();Object.entries(j.docs||{}).forEach(([k,v])=>docs.set(k,v));emit('all')};
    w={set:(path,data)=>S.call('write',{path,data}),del:path=>S.call('write',{path,del:true}),
      upload:async b=>{const r=await fetch('api/upload',{method:'POST',headers:{'Content-Type':b.type},body:b});const j=await r.json();if(!r.ok)throw Error(j.error);return j},
      removeFile:id=>S.call('unfile',{id})};
    S.login=async pin=>{await S.call('login',{pin});location.reload()};
    S.join=async code=>{await S.call('join',{code});location.reload()};
    S.logout=async()=>{await S.call('logout');location.reload()};
    await load(r);
    if(!S.needCode){const es=new EventSource('api/events');let first=true;
      es.onopen=()=>{S.stale=false;if(!first)fetch('api/state').then(load);first=false};
      es.onerror=()=>{S.stale=true;emit('status')};
      es.onmessage=e=>{const m=JSON.parse(e.data);if(m.reload)return location.reload();m.data?docs.set(m.path,m.data):docs.delete(m.path);emit(m.path.split('/')[0])}}
    return true}

  /* Sans serveur : une petite base dans le navigateur (IndexedDB), propre à chaque appareil. */
  async function localMode(){
    const d=await new Promise((ok,no)=>{const r=indexedDB.open('thinissa',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
    const run=(m,f)=>new Promise((ok,no)=>{const t=d.transaction('docs',m),r=f(t.objectStore('docs'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(Error('La mémoire de cet appareil est pleine. Retirez des photos.'))});
    const ks=await run('readonly',s=>s.getAllKeys()),vs=await run('readonly',s=>s.getAll());ks.forEach((k,i)=>docs.set(k,vs[i]));
    S.mode='local';S.admin=S.canWrite=S.canUpload=true;navigator.storage?.persist?.().catch(()=>{});
    w={set:async(p,x)=>{await run('readwrite',s=>s.put(x,p))},del:async p=>{await run('readwrite',s=>s.delete(p))},removeFile:async()=>{},
      upload:async b=>{if(!/^image\//.test(b.type))throw Error('Les vidéos demandent la version serveur.');return{id:'',url:await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})}}};
    return true}

  S.start=async()=>{
    let ok=false;
    try{ok=document.querySelector('meta[name=thinissa-local]')?await localMode():window.claude?.use?await claudeMode():await serverMode()}catch(e){console.error(e)}
    if(!ok){S.mode='preview';S.admin=true;S.canWrite=true}
    emit('all')};
  return S})();

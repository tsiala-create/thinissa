/* Démarrage : une fois tous les modules chargés. */
const badge=()=>{const n=Store.col('requests').filter(r=>r.status==='en_cours'||r.reply&&r.status==='nouveau').length,b=$('#cBadge');b.hidden=!n;b.textContent=n};
function route(){if(Store.role==='staff'&&location.hash!=='#rhouma')history.replaceState(null,'',location.pathname+location.search+'#rhouma');const rh=location.hash==='#rhouma';$('#rh').hidden=!rh;if(rh){$('#team').hidden=true;$('#guest').hidden=true;if(vOn)veille(false);return renderRh(true)}const t=location.hash==='#equipe';$('#team').hidden=!t;$('#guest').hidden=t;
  if(t){for(const d of $$('dialog'))if(d.open)d.close();if(vOn)veille(false);window.renderTeam?.(true);scrollTo(0,0)}else setPage(location.hash.slice(1)||'home')}
Store.on(c=>{
  if(c==='status')return void(Store.stale&&toast('Connexion perdue. Les informations peuvent dater.'));
  const all=c==='all',is=(...l)=>all||l.includes(c);
  if(is('cards','config')||page==='home'&&is('scores')||c==='live'&&page==='home'&&$('#hello').hidden||page==='touche'&&is('photos'))renderPage();
  if(is('requests')){badge();watchReqs();if(page==='home'&&$('#hello').hidden&&!all)renderPage();
    if(sheet?.view==='rhouma'&&$('#live'))put($('#live'),Store.col('requests').sort((a,b)=>b.at-a.at).map(r=>reqHtml(r)));
    if(sheet?.view==='sent'){const r=Store.get('requests/'+sheet.arg);if(r&&$('#live1'))put($('#live1'),reqHtml({...r,_id:sheet.arg}))}}
  if(!$('#rh').hidden)renderRh();
  if(is('live','cards'))renderScreen();
  if(all)route();else if(!$('#team').hidden)window.renderTeam?.(false,c);
  if(all&&Store.needCode)veille(false);else if(all&&vOn){put($('#vs'),'');vi=0;nextScene()}});
addEventListener('hashchange',()=>{if(location.hash==='#tv')setTv(true);if(location.hash==='#borne'){setKiosk(true);history.replaceState(null,'',location.pathname+location.search)}route()});
$('#veille').addEventListener('keydown',e=>{if(!isTv())veille(false)});
{const H=location.hash;if(H==='#borne'||H!=='#telephone'&&ls('kiosk')==='1')setKiosk(true);else if(H==='#telephone')setKiosk(false);
 if(H==='#tv')setTv(true);else if(H!=='#equipe'&&H!=='#rhouma'){if(H.length<2||H==='#borne')veille(true);else setPage(H.slice(1))}
 $('#guest').hidden=H==='#equipe'||H==='#rhouma';Store.start()}

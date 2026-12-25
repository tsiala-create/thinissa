/* Éclairage de la maison par Home Assistant, si HA_URL et HA_TOKEN sont définis. */
export const turnOn=(env,scene)=>fetch(new URL('/api/services/scene/turn_on',env.HA_URL),{method:'POST',headers:{Authorization:'Bearer '+env.HA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({entity_id:scene}),signal:AbortSignal.timeout(6000)}).then(r=>r.ok,()=>false);

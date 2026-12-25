/* Fait sonner le téléphone de Rhouma, même application fermée. */
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.title||'🛎️',{body:d.body||'',tag:d.id||'demande',renotify:true,requireInteraction:true,vibrate:[300,120,300,120,500],icon:'/rhouma.png',badge:'/rhouma.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>c.url.includes('#rhouma'))||l[0];return w?w.focus():clients.openWindow('/#rhouma')}))});

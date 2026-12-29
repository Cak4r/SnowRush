/* Optional offline support on HTTPS installations. */
const VERSION='snow-rush-v2.0.0';
const PRELOAD=['./','index.html','icon.png','icon192.png','logo.svg','ice.css','app.webmanifest','vendor/three.min.js','sim.js','forms.js','rides.js','rocks.js','props.js','alpine.js','menu.js','effects.js','view.js','icons.js','sound.js','game.js'];
PRELOAD.push('cast.js','enamel.js','guests.js','portraits.js','compat_art.js','compat.js','display.js');
PRELOAD.push('almanac.js','season.css','season.js','powder.mp3','caravan.js','glacier.js','vista.js','piste.js','partners.js');
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(PRELOAD)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('snow-rush-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    return hit||fetch(e.request);
  }));
});

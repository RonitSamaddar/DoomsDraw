// Whole game is stored on install, so it opens with no connection.
const V='doomsdraw-1.0.0';
const FILES=['./','index.html','style.css','manifest.webmanifest','js/app.js','js/data.js','js/rules.js','js/engine.js','js/store.js','js/art.js','js/scene.js','fonts/anton.woff2','fonts/barlow-500.woff2','fonts/barlow-700.woff2','fonts/barlow-c-700.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('doomsdraw-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Online: always the newest pushed files. Offline or slow (3 s): the stored copy.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(V),old=()=>c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request.url.split('?')[0],r.clone());return r});
    e.waitUntil(net.catch(()=>{}));
    const slow=new Promise(r=>setTimeout(r,3000)).then(old);
    try{return await Promise.race([net,slow.then(r=>r||net)])}catch{return(await old())||Response.error()}})())});

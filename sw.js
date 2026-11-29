const CACHE='escaner-v10', CVCACHE='escaner-opencv-4.10';
const FILES=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE&&n!==CVCACHE).map(n=>caches.delete(n)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // OpenCV (versión fija, ~10 MB): caché propia que sobrevive a los cambios de versión
  if(e.request.url.startsWith('https://cdn.jsdelivr.net/')){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();caches.open(CVCACHE).then(x=>x.put(e.request,c))}return n})));
    return;
  }
  // archivos propios: siempre preguntar al servidor (GitHub Pages guarda copias 10 min y no llegaban las actualizaciones)
  const same=new URL(e.request.url).origin===self.location.origin;
  e.respondWith(fetch(same?new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'}):e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});

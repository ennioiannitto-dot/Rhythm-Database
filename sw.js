const CACHE_NAME = 'rhythm-database-v11';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (e)=>{
  // cache:'reload' salta la cache HTTP del browser: si scaricano sempre i file freschi
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache=>
      cache.addAll(ASSETS.map(u => new Request(u, {cache:'reload'})))
    )
  );
  // niente skipWaiting: l'utente conferma dal banner in app
});

self.addEventListener('message', (e)=>{
  if(e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e)=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

// Network-first: online prende sempre la versione più recente, offline usa la cache
self.addEventListener('fetch', (e)=>{
  if(e.request.method !== 'GET') return;
  if(new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, {cache:'no-cache'}).then(resp=>{
      if(resp && resp.ok){
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(cache=>cache.put(e.request, clone));
      }
      return resp;
    }).catch(()=>caches.match(e.request).then(c=>c || caches.match('./index.html')))
  );
});

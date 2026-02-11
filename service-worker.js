const cacheName = 'dea2omas-stock-v3';
const assets = ['index.html','style.css','script.js','data.json'];

self.addEventListener('install', e=>{
  e.waitUntil(
    caches.open(cacheName).then(cache=> cache.addAll(assets))
  );
});

self.addEventListener('fetch', e=>{
  e.respondWith(
    caches.match(e.request).then(response=> response || fetch(e.request))
  );
});
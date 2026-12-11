/* Caché exclusiva del aula de Técnicas Básicas de Enfermería. */
const PREFIX = 'ceper-tcae-tbe-';
const CACHE = PREFIX + '20261211-v1';
const HOME = new URL('./index.html', self.location).href;
const ASSETS = [HOME, new URL('./', self.location).href];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(HOME, copy))); }
      return response;
    }).catch(() => caches.match(HOME)));
  } else {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});

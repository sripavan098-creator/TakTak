const CACHE = 'taktak-shell-v15';
const FILES = ['./', './index.html', './core.js', './usage.js', './accuracy.js', './i18n.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(async keys => {
    const old = keys.filter(k => k !== CACHE && k.indexOf('taktak-shell-') === 0);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
    if (old.length) {
      const clients = await self.clients.matchAll({ type: 'window' });
      await Promise.all(clients.map(c => c.navigate(c.url).catch(() => {})));
    }
  }));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(event.request,copy)); return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html'))));
});

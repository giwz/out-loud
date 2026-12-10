// Abre sem internet: página pela rede primeiro, arquivos com hash pelo cache primeiro.
const CACHE = 'out-loud-v1';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest', './icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const save = (res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request.mode === 'navigate' ? './' : e.request, copy))); } return res; };
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).then(save).catch(() => caches.match('./'))
    : caches.match(e.request).then((hit) => hit || fetch(e.request).then(save)));
});

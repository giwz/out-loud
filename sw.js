// Abre sem internet: página sempre conferida na rede primeiro, arquivos com hash pelo cache primeiro.
// O GitHub Pages manda guardar a página por 10 minutos. Por isso a busca dela ignora o cache do navegador.
const CACHE = 'out-loud-v2';
const FILES = ['./', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k !== CACHE);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
    // Quem estava na versão que não se atualizava sozinha é recarregado uma vez.
    if (old.includes('out-loud-v1')) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
  })());
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || e.request.cache === 'no-store') return;
  const page = e.request.mode === 'navigate';
  const save = (res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(page ? './' : e.request, copy))); } return res; };
  e.respondWith(page
    ? fetch(e.request.url, { cache: 'no-cache' }).then(save).catch(() => caches.match('./'))
    : caches.match(e.request).then((hit) => hit || fetch(e.request).then(save)));
});

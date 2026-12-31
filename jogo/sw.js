// Sete Coroas 3D — offline/PWA. Cache versionado; vídeo fica fora do precache.
const CACHE = 'sete-coroas-v3.2.5-retratos-r2';
const SHELL = ['./','index.html','config.js','assets/unicornio.js','assets/unicornio.css','assets/pvp.js','assets/pvp.css',
  'assets/icones.js','assets/icones.css','assets/index-BBzyJVmJ.js','assets/index-aB7jdpe0.css',
  'assets/model-view-BFVa4sNv.js','manifest.webmanifest','crest.png','art/cover.webp',
  'assets/retratos.js','assets/remodelar.js','assets/remodelar.css','assets/beta.js','assets/cronicas.js','assets/cronicas.css','art/glacier.webp','art/horizon.webp','art/ashes.webp','art/forest.webp','portraits/helena.webp','portraits/bruna.webp','portraits/orlando.webp','portraits/ari.webp','portraits/ines.webp','sprites/manifest.json','privacidade.html','termos.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('sete-coroas-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/health') return;
  if (url.pathname.endsWith('.mp4') || url.pathname.endsWith('version.json')) return; // streaming/atualização sempre da rede
  e.respondWith(
    caches.match(e.request, {ignoreSearch:true}).then(hit => {
      const net = fetch(e.request).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return r;
      }).catch(() => hit || caches.match('index.html'));
      return hit || net;
    })
  );
});

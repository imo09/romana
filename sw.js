// romana - lavora anche senza rete
const CACHE = 'romana-0.10.0';
const FILE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('romana-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'salta') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  // testo condiviso verso l'app: si passa dopo il "#", così un link con le sue chiavi non arriva mai a chi ospita le pagine
  if (e.request.method === 'POST' && new URL(e.request.url).origin === location.origin) return e.respondWith(e.request.formData().then((f) => Response.redirect('./#?' + new URLSearchParams([...f].filter(([, v]) => typeof v === 'string')), 303)).catch(() => Response.redirect('./', 303)));
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).catch(() => caches.match('./index.html'))));
});

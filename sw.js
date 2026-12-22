// Guarda la app para usarla sin conexión. Al publicar cambios, sube el número de VERSION.
const PREFIJO = 'euskera-b1-';
const VERSION = PREFIJO + 'v2';
const FILES = ['./', 'styles.css', 'app.js', 'data.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// En github.io todas las apps del usuario comparten cachés: borrar solo las de esta.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Red primero (3 s como máximo) y, si falla, la copia guardada.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const guardada = () => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true }));
  const red = fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(req, copia)); }
    return res;
  });
  const limite = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3000));
  e.respondWith(Promise.race([red, limite]).catch(() => guardada().then(hit => hit || red)));
});

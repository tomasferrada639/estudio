// Guarda la aplicación completa en el dispositivo y la abre desde ahí. Si hay red, busca una versión nueva para la próxima vez
const V = 'programacion-avanzada-894a9211c4', B = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'py/arnes.py', 'py/obrero.js', 'py/pyodide-lock.json', 'py/pyodide.asm.js', 'py/pyodide.asm.wasm', 'py/pyodide.js', 'py/simulador.py', 'py/stdlib.json'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(B.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== V && k.startsWith('programacion-avanzada-')).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const k = r.mode === 'navigate' ? './' : r; e.respondWith(caches.open(V).then(c => c.match(k, { ignoreSearch: true })).then(x => x || fetch(r)));
});

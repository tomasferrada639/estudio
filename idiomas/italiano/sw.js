// Guarda la aplicación en el dispositivo y el audio de cada estación después de escucharlo una vez
const V = 'italiano-4a874e17a6', AU = 'italiano-audio', B = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'], VIG = ["m01.5956cc30.mp3","p01.30783b9e.mp3","m02.270afd74.mp3","p02.e90f29e4.mp3","m03.64f137de.mp3","p03.419a3f46.mp3","m04.3f33a22c.mp3","p04.d5fe401c.mp3","m05.15efbfba.mp3","p05.c5e6352d.mp3","m06.6d58812c.mp3","p06.646ef532.mp3","m07.a4936d73.mp3","p07.2e27e9f3.mp3","m08.2d92771b.mp3","p08.22308a53.mp3","mA1.60722b8c.mp3","m09.75373415.mp3"];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(B.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== V && k !== AU && k.startsWith('italiano-')).map(k => caches.delete(k)))).then(() => caches.open(AU)).then(async c => { for (const r of await c.keys()) if (!VIG.includes(r.url.split('/').pop())) await c.delete(r); }).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/audio/')) return e.respondWith(caches.open(AU).then(c => c.match(u.href).then(x => x || fetch(u.href).then(y => { if (y.status === 200) c.put(u.href, y.clone()); return y; }))));
  const k = r.mode === 'navigate' ? './' : r; e.respondWith(caches.open(V).then(c => c.match(k, { ignoreSearch: true })).then(x => x || fetch(r)));
});

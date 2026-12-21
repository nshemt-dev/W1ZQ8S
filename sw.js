// Subtext Lite offline worker: cache the app files, answer from cache, refresh in the background.
const CACHE = 'subtext-lite-v0.51.25';
const V = CACHE.replace('subtext-lite-v', '');
const FILES = ['./', './index.html', './m-dup.js?v=' + V, './m-shpic.js?v=' + V, './m-qr.js?v=' + V, './m-smart.js?v=' + V, './m-smartnn.js?v=' + V, './m-howto.js?v=' + V, './m-clean.js?v=' + V, './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^subtext-lite-/.test(k) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\/sw\.js|[?&]c=/.test(r.url)) return;
  if (/\/compare\//.test(r.url)) return;
  if (/smart-en|\/smart\//.test(r.url)) { e.respondWith(caches.open('subtext-smart').then((c) => c.match(r, { ignoreSearch: true })).then((hit) => hit || fetch(r))); return; }
  if (/\/m-[a-z0-9]+\.js/.test(r.url)) { e.respondWith(caches.open(CACHE).then((c) => c.match(r).then((hit) => hit || fetch(r).then((res) => { if (res && res.ok) c.put(r, res.clone()); return res; })))); return; }
  if (/(starter|themes)\.json$/.test(r.url)) { e.respondWith(fetch(r).then((res) => { if (res && res.ok) caches.open(CACHE).then((c) => c.put(r, res.clone())); return res; }).catch(() => caches.match(r))); return; }
  if (r.mode === 'navigate' || /index\.html$/.test(r.url)) { e.respondWith(caches.open(CACHE).then((c) => new Promise((ok) => { let d = false; const hit = () => c.match('./index.html').then((h) => { if (!d && h) { d = true; ok(h); } }); const t = setTimeout(hit, 3000); fetch(r).then((res) => { clearTimeout(t); if (res && res.ok) { c.put('./index.html', res.clone()); if (!d) { d = true; ok(res); } } else hit(); }).catch(() => { clearTimeout(t); hit(); }); }))); return; }
  e.respondWith(caches.open(CACHE).then((c) => c.match(r, { ignoreSearch: true }).then((hit) => {
    const net = fetch(r).then((res) => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => hit || (r.mode === 'navigate' ? c.match('./index.html') : undefined));
    return hit || net;
  })));
});

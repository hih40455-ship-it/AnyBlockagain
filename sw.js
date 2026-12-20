// Service worker do AnyBlock: deixa o app instalável e abre a vitrine mesmo sem internet.
const V = 'anyblock-v1';
const SHELL = ['/anyblock', '/icons/icon-192.png', '/icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/auth/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((x) => {
      if (u.pathname === '/anyblock') { const c = x.clone(); caches.open(V).then((k) => k.put('/anyblock', c)); }
      return x;
    }).catch(() => (u.pathname === '/anyblock' ? caches.match('/anyblock') : Response.error())));
    return;
  }
  e.respondWith(caches.match(r).then((h) => h || fetch(r)));
});

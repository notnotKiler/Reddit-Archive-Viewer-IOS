/* Archive Viewer: keeps the app itself and the pictures you have looked at, so it opens without a connection */
const APP = 'rav-app-v61', IMG = 'rav-img-v1', MAXIMG = 900;
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(['./', './index.html']).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== IMG).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const trim = c => c.keys().then(ks => { if (ks.length > MAXIMG) ks.slice(0, ks.length - MAXIMG).forEach(k => c.delete(k)); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin === location.origin) {   // the app: newest copy when online, the saved copy when not
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(APP).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html') || caches.match('./'))));
    return;
  }
  if (r.destination === 'image') {   // pictures: saved the first time they load
    e.respondWith(caches.open(IMG).then(async c => {
      const m = await c.match(r); if (m) return m;
      try { const res = await fetch(r); if (res.ok || res.type === 'opaque') { c.put(r, res.clone()).then(() => trim(c)); } return res; } catch (err) { return Response.error(); }
    }));
  }
});

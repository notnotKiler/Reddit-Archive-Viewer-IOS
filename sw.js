/* Archive Viewer: the app itself always opens without a connection; pictures are only saved when the setting is on */
const APP = 'rav-app-v69', IMG = 'rav-img-v1', CFG = 'rav-cfg', MAXIMG = 900;
let imgOn = null, puts = 0;
const cfg = () => caches.open(CFG);
cfg().then(c => c.match('img')).then(m => m ? m.text() : '0').then(t => { imgOn = t === '1'; }).catch(() => { imgOn = false; });
self.addEventListener('message', e => {
  const d = e.data; if (!d || typeof d.img !== 'boolean') return; imgOn = d.img;
  e.waitUntil(cfg().then(c => c.put('img', new Response(d.img ? '1' : '0'))).then(() => { if (!d.img) return caches.delete(IMG); }));
});
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(['./', './index.html']).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== IMG && k !== CFG).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const trim = c => c.keys().then(ks => { if (ks.length > MAXIMG) ks.slice(0, ks.length - MAXIMG).forEach(k => c.delete(k)); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin === location.origin) {   // the app: newest copy when online, the saved copy when not
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(APP).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html') || caches.match('./'))));
    return;
  }
  if (r.destination === 'image' && imgOn) {   // pictures (only when switched on): saved the first time they load
    e.respondWith(caches.open(IMG).then(async c => {
      const m = await c.match(r); if (m) return m;
      try { const res = await fetch(r); if (res.ok || res.type === 'opaque') { c.put(r, res.clone()).then(() => { if (++puts % 25 === 0) trim(c); }); } return res; } catch (err) { return Response.error(); }
    }));
  }
});

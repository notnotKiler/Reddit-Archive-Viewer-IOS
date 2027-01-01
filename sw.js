/* Archive Viewer: the phone view always opens without a connection; pictures are only saved when the setting is on */
const APP = 'av2-app-36.0-10.0', IMG = 'av2-img', CFG = 'av2-cfg', MAXIMG = 900;
const FILES = ['./', 'index.html', 'mobile.html', 'mobile.css?v=33.0-9.0', 'common.js?v=33.0-9.0', 'media.js?v=33.0-9.0', 'format.js?v=33.0-9.0', 'mobile.js?v=36.0-10.0'];
let imgOn = null, puts = 0;
const cfg = () => caches.open(CFG);
cfg().then(c => c.match('img')).then(m => m ? m.text() : '0').then(t => { imgOn = t === '1'; }).catch(() => { imgOn = false; });
self.addEventListener('message', e => {
  const d = e.data; if (!d || typeof d.img !== 'boolean') return; imgOn = d.img;
  e.waitUntil(cfg().then(c => c.put('img', new Response(d.img ? '1' : '0'))).then(() => { if (!d.img) return caches.delete(IMG); }));
});
// a release is stored as one complete set: if any file fails, the previous release stays in charge
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// only this app's own old releases are removed (other sites on the same address are left alone)
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('av2-app-') && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const trim = c => c.keys().then(ks => { if (ks.length > MAXIMG) ks.slice(0, ks.length - MAXIMG).forEach(k => c.delete(k)); });
const offline = async r => {
  const c = await caches.open(APP);
  if (r.mode !== 'navigate') return (await c.match(r)) || Response.error();   // exact version only, so releases never mix
  return (await c.match(r, { ignoreSearch: true })) || (await c.match('mobile.html')) || Response.error();
};
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin === location.origin) {   // the app: newest copy when online, the saved release when not
    e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => res.ok ? res : offline(r).then(m => m.type === 'error' ? res : m)).catch(() => offline(r)));
    return;
  }
  if (r.destination === 'image' && imgOn) {   // pictures (only when switched on): saved the first time they load
    e.respondWith(caches.open(IMG).then(async c => {
      const m = await c.match(r); if (m) return m;
      try { const res = await fetch(r); if (res.ok || res.type === 'opaque') { c.put(r, res.clone()).then(() => { if (++puts % 25 === 0) trim(c); }); } return res; } catch (err) { return Response.error(); }
    }));
  }
});

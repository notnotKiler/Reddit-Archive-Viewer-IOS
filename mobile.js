'use strict';
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage({ img: localStorage.getItem('imgc') === '1' })).catch(() => {}));
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const getJ = (k, d) => { try { return JSON.parse(lsGet(k, 'null')) || d; } catch (e) { return d; } };
const ci = (a, b) => String(a).toLowerCase().localeCompare(String(b).toLowerCase());
const num = n => n == null ? '?' : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + 'k' : Math.abs(n) >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
function ago(u) { if (!u) return ''; const s = Math.max(0, Date.now() / 1000 - u); if (s < 60) return 'now'; if (s < 3600) return Math.floor(s / 60) + 'm'; if (s < 86400) return Math.floor(s / 3600) + 'h'; if (s < 2592000) return Math.floor(s / 86400) + 'd'; if (s < 31536000) return Math.floor(s / 2592000) + 'mo'; return Math.floor(s / 31536000) + 'y'; }
function toast(t, ms = 2600) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, ms); }

/* ---------- icons ---------- */
const VER = '10.0', PUB = '1 Jan 2027';
const IC = {
  upv: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2.6 2.6 12.8h5.7V21h7.4v-8.2h5.7z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  cmv: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>',
  favs: '<svg viewBox="0 0 24 24" width="11" height="11" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"><path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/></svg>',
  du: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11l6-6 6 6M6 19l6-6 6 6"/></svg>',
  dd: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5l6 6 6-6M6 13l6 6 6-6"/></svg>',
  grid: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
  one: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>',
  user: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/></svg>',
  folder: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 3 3.5 13h5.2v8h6.6v-8h5.2z"/></svg>',
  cmt: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>',
  stack: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="7" y="7" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  cake: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6z"/><path d="M4 17c2 1.5 3.5 1.5 5 0s3-1.5 5 0 3.5 1.5 6 0"/><path d="M12 13V9M12 6.2c.7-.8 1-1.5 0-2.7-1 1.2-.7 1.9 0 2.7z"/></svg>',
  bang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 7v6.2M12 16.6v.4"/></svg>'
};
const offHtml = '<div class="bang off">' + IC.bang + '<span>No Internet Connection</span></div>';
const bangHtml = '<div class="bang">' + IC.bang + '<span>View on web</span></div>';

/* ---------- storage (IndexedDB, with an in-memory fallback) ---------- */
let idb = null; const memCom = new Map();
function openDB() { return new Promise(res => { try { const r = indexedDB.open('rav1', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('lite', { keyPath: 'id' }); d.createObjectStore('com', { keyPath: 'id' }); d.createObjectStore('kv', { keyPath: 'k' }); }; r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); } }); }
const txp = (stores, mode, fn) => new Promise((ok, no) => { const t = idb.transaction(stores, mode); const out = fn(...stores.map(s => t.objectStore(s))); t.oncomplete = () => ok(out && 'result' in out ? out.result : undefined); t.onerror = t.onabort = () => no(t.error || new Error('storage error')); });
const idbAll = s => txp([s], 'readonly', st => st.getAll());
const idbGet = (s, k) => txp([s], 'readonly', st => st.get(k));

/* ---------- data from the backup file ---------- */
const ent = s => String(s ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const uniqL = a => { const s = new Set(), o = []; a.forEach(x => { const k = String(x || '').toLowerCase(); if (k && !s.has(k)) { s.add(k); o.push(x); } }); return o; };
const okNode = n => n && n.kind !== 'more' && n.data && n.data.body != null;
const slim = n => { const c = n.data, ch = c.replies && c.replies.data && c.replies.data.children; const o = { i: c.id, a: c.author, b: c.body, s: c.score, c: c.created_utc }; if (ch && ch.length) { const k = ch.filter(okNode).sort((x, y) => (y.data.score ?? 0) - (x.data.score ?? 0)).map(slim); if (k.length) o.k = k; } return o; };
const slimRoots = arr => (arr || []).filter(okNode).sort((x, y) => (y.data.score ?? 0) - (x.data.score ?? 0)).map(slim);

function mkLite(r) {   // everything the phone needs from one saved post, without the heavy original record
  const p = r.post || {}, L = Array.isArray(r.links) ? r.links : (r.thumb ? [r.thumb] : []);
  const raw = p.merged ? mergedRaw(p) : getImagesRaw(p), n = Math.max(raw.length, L.length); let im = [];
  for (let i = 0; i < n; i++) { const b = raw[i], l = L[i]; if (l) im.push({ u: l, s: i, c: b && b.c, rg: b && b.rg, part: b && b.part }); else if (b) im.push({ u: b.u, f: b.f, w: b.w, h: b.h, s: i, c: b.c, rg: b.rg, part: b.part }); }
  if (p.merged) { const pos = new Map((p.merged.order || []).map((s, i) => [s, i])); im = im.map((x, i) => [x, i]).sort((a, b) => (pos.has(a[0].s) ? pos.get(a[0].s) : 1e6 + a[1]) - (pos.has(b[0].s) ? pos.get(b[0].s) : 1e6 + b[1])).map(a => a[0]); }
  const rg = p.merged ? '' : rgId(p), rv = p.merged ? '' : rdVid(p);
  if (rg) { if (!im.length) im.push({ u: '', s: 0 }); im[0].rg = rg; }
  if (rv) { if (!im.length) im.push({ u: '', s: 0 }); im[0].rv = rv; const rvm = [p, ...(p.crosspost_parent_list || [])].map(q => (q.media || q.secure_media || {}).reddit_video).find(Boolean); if (rvm && rvm.has_audio === false) im[0].na = 1; }
  const folders = Array.isArray(r.folders) ? r.folders : (r.folder ? [r.folder] : []);
  const parts = p.merged ? p.merged.parts : null;
  const L2 = { id: r.id || p.id, t: ent(p.title), a: parts ? uniqL(parts.map(q => q.author)).join(', ') : p.author || '', s: parts ? uniqL(parts.map(q => q.subreddit)).join(', ') : p.subreddit || '',
    ss: (parts ? parts.map(q => q.subreddit) : [p.subreddit]).filter(Boolean), aa: (parts ? parts.map(q => q.author) : [p.author]).filter(Boolean),
    c: p.created_utc || 0, sc: p.score, nc: p.num_comments, sv: r.savedAt || 0, fv: !!r.fav, pn: Array.isArray(r.pins) ? r.pins : [], tags: r.tags || [], it: r.itags || {}, pe: r.people || {}, fo: folders, pd: typeof r.pdate === 'string' ? r.pdate : '', idt: r.idates || {},
    st: p.selftext || '', im, vid: !!(rg || rv || p.is_video || im.some(x => x.rg)), mg: parts ? parts.map(q => ({ id: q.id, t: ent(q.title), a: q.author, s: q.subreddit })) : null };
  if (L2.pe.undefined) { L2.pe['*'] = [...new Set([...(L2.pe['*'] || []), ...L2.pe.undefined])]; delete L2.pe.undefined; }
  let com = null;
  if (parts) { com = []; const order = []; im.forEach(x => { if (x.part && !order.includes(x.part)) order.push(x.part); }); parts.forEach(q => { if (!order.includes(q.id)) order.push(q.id); });
    for (const id of order) { const q = parts.find(z => z.id === id); if (!q) continue; const roots = (q.comments || []).filter(okNode).sort((a, b) => (b.data.score ?? 0) - (a.data.score ?? 0) || (a.data.created_utc ?? 0) - (b.data.created_utc ?? 0) || String(a.data.author).localeCompare(String(b.data.author))).map(slim); com.push({ m: 1, t: ent(q.title), a: q.author, s: q.subreddit, n: roots.length }, ...roots); } }
  return { lite: L2, com };
}

async function importFile(file, setProg) {
  const S = 4 * 1024 * 1024, dc = new TextDecoder('utf-8');
  let read = 0, ended = false;
  const rd = (await SF.stream(file, n => { read = n; })).getReader();
  const block = async () => {   // about S bytes of the (unzipped) file at a time
    const got = []; let len = 0;
    while (!ended && len < S) { const x = await rd.read().catch(() => { throw new Error('That save is damaged or cut off.'); }); if (x.done) ended = true; else { got.push(x.value); len += x.value.length; } }
    const all = new Uint8Array(len); let at = 0; got.forEach(c => { all.set(c, at); at += c.length; });
    return dc.decode(all, { stream: !ended });
  };
  let text = await block();
  if (!SF.head.test(text)) { rd.cancel().catch(() => {}); SF.check(/^\uFEFF?\s*\{\s*"version"\s*:\s*[12]\b/.test(text) ? { version: 2, posts: [] } : null); }   // checked before the stored library is cleared
  const lite = [], coms = new Map(); let meta = null; const mergedIds = new Set();
  async function onEl(key, text, kind) {
    const o = JSON.parse(text);
    if (kind === 'val') { if (key === 'meta') meta = o; return; }
    if (key === 'posts') { const { lite: l, com } = mkLite(SF.unpackRecord(o)); lite.push(l); if (com) { coms.set(l.id, com); mergedIds.add(l.id); } }
    else if (key === 'comments') { if (!o || !o.id || mergedIds.has(o.id)) return; coms.set(o.id, slimRoots(o.data)); }
  }
  // streaming scan of {"posts":[…],"comments":[…],"meta":{…}}: cut out one array element at a time so the whole file never sits in memory as one object
  let depth = 0, inStr = false, esc2 = false, topKey = '', arrKey = '', lastStr = '', capKind = '', parts = [], cs = -1;
  let strBuf = '';
  for (; text || !ended; text = await block()) {
    const jobs = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      if (inStr) { if (esc2) esc2 = false; else if (ch === 92) esc2 = true; else if (ch === 34) { inStr = false; if (depth === 1) lastStr = strBuf; } else if (depth === 1) strBuf += text[i]; continue; }
      if (ch === 34) { inStr = true; strBuf = ''; continue; }
      if (ch === 123) { if (cs < 0 && (depth === 1 || depth === 2)) { capKind = depth === 1 ? 'val' : 'el'; cs = i; parts = []; } depth++; }
      else if (ch === 91) { if (depth === 1) arrKey = topKey; depth++; }
      else if (ch === 125) { depth--; if (cs >= 0 && ((capKind === 'val' && depth === 1) || (capKind === 'el' && depth === 2))) { jobs.push([capKind === 'val' ? topKey : arrKey, parts.join('') + text.slice(cs, i + 1), capKind]); cs = -1; parts = []; } }
      else if (ch === 93) depth--;
      else if (ch === 58 && depth === 1) topKey = lastStr;
    }
    if (cs >= 0) { parts.push(text.slice(cs)); cs = 0; }
    for (const j of jobs) await onEl(j[0], j[1], j[2]);
    setProg(Math.min(1, read / file.size), lite.length);
    await new Promise(r => setTimeout(r, 0));
  }
  if (depth !== 0 || inStr) throw new Error('That save is damaged or cut off.');
  if (!lite.length) throw new Error('No saved posts were found in that file.');
  const m = meta || {};
  const kv = [{ k: 'meta', people: m.people || {}, rules: m.ageRules || [], at: Date.now(), n: lite.length }];
  if (idb) {   // one transaction: either the new library replaces the old one completely, or the old one stays
    await txp(['lite', 'com', 'kv'], 'readwrite', (a, b, c) => { a.clear(); b.clear(); c.clear(); lite.forEach(x => a.put(x)); coms.forEach((data, id) => b.put({ id, data })); kv.forEach(x => c.put(x)); });
  }
  memCom.clear(); if (!idb) coms.forEach((data, id) => memCom.set(id, data));
  cCache = { id: '', data: [] };
  if (idb) { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} }
  return { lite, kv: kv[0] };
}

/* ---------- state ---------- */
let POSTS = [], KV = null, PM = {}, RULES = [], BYID = new Map();
let chips = [], applied = [], LIST = [];
let view = lsGet('view', 'grid'), sortBy = lsGet('sort', 'saved'), showNoImg = lsGet('noimg', '0') === '1', agesOn = lsGet('ages', '1') !== '0', showWeb = lsGet('web', '1') !== '0';
const SORTS = [['score', 'Highest Score'], ['comments', 'Most Comments'], ['saved', 'Recently Saved'], ['savedold', 'Earliest Saved'], ['new', 'Newest'], ['old', 'Oldest']];
if (!SORTS.some(x => x[0] === sortBy)) sortBy = 'saved';
let EXP = lsGet('exp', '0') === '1';
const favOn = () => chips.some(c => c.k === 'tag' && isFavT(c.v) && !c.neg && !c.plus);

/* ---------- ages (birthdays) ---------- */
const bdayOf = n => (PM[String(n).toLowerCase()] || {}).b || '';
const slotRaw = (r, slot) => (r.idt && r.idt[slot]) || r.pd || '';
const slotUnk = (r, slot) => slotRaw(r, slot) === '?';
const slotDate = (r, slot) => { const v = slotRaw(r, slot); return v && v !== '?' ? v : isoOf(new Date(r.c * 1000)); };
const peopleAt = (r, slot) => [...new Set([...((r.pe || {})[slot] || []), ...((r.pe || {})['*'] || [])])];
function ageHtml(r, slot) {
  if (!agesOn) return '';
  const on = slotDate(r, slot), a = peopleAt(r, slot).filter(n => !(PM[String(n).toLowerCase()] || {}).h).map(n => [n, ageAt(bdayOf(n), on)]).filter(x => x[1] != null);
  return a.map(([n, y]) => `<div class="age"><b>${esc(String(n).trim().split(/\s+/)[0])} - ${y}${slotUnk(r, slot) ? '?' : ''}</b><span>${IC.cake}${esc(isoFmt(bdayOf(n)))}</span></div>`).join('');
}

/* ---------- tags, chips, search ---------- */
const unkName = 'Age Unknown';
const isAgeTag = t => RULES.some(r => String(r.name).toLowerCase() === String(t).toLowerCase()) || String(t).toLowerCase() === unkName.toLowerCase() || ['long comment', 'video'].includes(String(t).toLowerCase());
const isFavT = t => String(t).toLowerCase() === 'favourite';
const chip = (t, kind, extra, neg, plus, part) => (kind = kind || (isFavT(t) ? 'favt' : ''), `<span class="tagchip${kind ? ' ' + kind : ''}${neg ? ' neg' : ''}${plus ? ' plus' : ''}${part ? ' part' : ''}${!kind && isAgeTag(t) ? ' age' : ''}">${kind === 'person' ? IC.user : kind === 'favt' ? IC.favs : ''}<span class="tt">${esc(t)}</span>${extra || ''}</span>`);
const chipText = it => (it.neg ? '− ' : it.plus ? '+ ' : '') + (it.k === 'sub' ? 'r/' : it.k === 'user' ? 'u/' : it.k === 'folder' ? 'F:' : '') + it.v;
const sortTags = a => [...a].sort((x, y) => (isFavT(y) ? 1 : 0) - (isFavT(x) ? 1 : 0) || (isAgeTag(x) ? 1 : 0) - (isAgeTag(y) ? 1 : 0) || ci(x, y));
const wp = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); return a.startsWith(b) || a.includes(' ' + b) || a.includes('-' + b); };
let U = { t: new Map(), p: new Map(), sub: new Map(), usr: new Map(), fo: new Map() };
function buildIndex() {
  U = { t: new Map(), p: new Map(), sub: new Map(), usr: new Map(), fo: new Map() };
  const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  POSTS.forEach(r => {
    new Set([...(r.tags || []), ...Object.values(r.it || {}).flat()]).forEach(t => inc(U.t, t)); if (r.fv) inc(U.t, 'Favourite');
    new Set(Object.values(r.pe || {}).flat()).forEach(t => inc(U.p, t));
    new Set(r.ss).forEach(t => inc(U.sub, t)); new Set(r.aa).forEach(t => inc(U.usr, t)); new Set(r.fo).forEach(t => inc(U.fo, t));
  });
}
const sets = r => r._s || (r._s = { tg: new Set([...(r.tags || []), ...(r.fv ? ['Favourite'] : []), ...Object.values(r.it || {}).flat()].map(x => x.toLowerCase())), pp: new Set(Object.values(r.pe || {}).flat().map(x => x.toLowerCase())), sub: new Set(r.ss.map(x => x.toLowerCase())), au: new Set(r.aa.map(x => x.toLowerCase())), fo: new Set((r.fo || []).map(x => x.toLowerCase())) });
const qtext = r => r._q || (r._q = [r.t, r.st.slice(0, 3000), r.aa.join(' '), ...(r.tags || []), ...Object.values(r.it || {}).flat(), ...Object.values(r.pe || {}).flat()].join('\n').toLowerCase());
function tagOk(r) {
  if (!applied.length) return true;
  const S = sets(r);
  const hit = c => { const v = c.v.toLowerCase(); return c.k === 'tag' ? S.tg.has(v) : c.k === 'person' ? S.pp.has(v) : c.k === 'folder' ? S.fo.has(v) : c.k === 'sub' ? S.sub.has(v) : c.k === 'user' ? S.au.has(v) : qtext(r).includes(v); };
  const pos = applied.filter(c => !c.neg), neg = applied.filter(c => c.neg);
  if (!neg.every(c => !hit(c))) return false;
  if (!pos.length) return true;
  if (pos.every(c => c.plus)) return pos.some(hit);
  const adds = pos.filter(c => c.plus && (c.k === 'folder' || c.k === 'sub' || c.k === 'user')), core = pos.filter(c => !adds.includes(c));
  if (adds.some(hit)) return true;
  return [...new Set(core.map(c => c.k))].every(k => { const g = core.filter(c => c.k === k), pl = g.filter(c => !c.plus), pu = g.filter(c => c.plus); return (pl.length && pl.every(hit)) || pu.some(hit); });
}
function makeChip(v) {
  const sg = v[0] === '-' || v[0] === '+' ? v[0] : '', neg = sg === '-', plus = sg === '+', b = (sg ? v.slice(1) : v).trim(); let m;
  const find = (m2, n) => [...m2.keys()].find(x => x.toLowerCase() === n.toLowerCase());
  if ((m = /^r\/(.+)$/i.exec(b))) return { k: 'sub', v: find(U.sub, m[1]) || m[1], neg, plus };
  if ((m = /^u\/(.+)$/i.exec(b))) return { k: 'user', v: find(U.usr, m[1]) || m[1], neg, plus };
  if ((m = /^f:\s*(.+)$/i.exec(b))) return { k: 'folder', v: find(U.fo, m[1].trim()) || m[1].trim(), neg, plus };
  const t = find(U.t, b), p = find(U.p, b);
  return t ? { k: 'tag', v: t, neg, plus } : p ? { k: 'person', v: p, neg, plus } : { k: 'text', v: b, neg, plus };
}
function suggest(raw) {
  const sg = raw[0] === '-' || raw[0] === '+' ? raw[0] : '', neg = sg === '-', plus = sg === '+', body = sg ? raw.slice(1) : raw; if (!body) return [];
  const pre = /^r\//i.test(body) ? ['sub', 'r/', U.sub] : /^u\//i.test(body) ? ['user', 'u/', U.usr] : /^f:/i.test(body) ? ['folder', 'F:', U.fo] : null;
  const has = (k, n) => chips.some(c => c.k === k && c.v.toLowerCase() === n.toLowerCase() && !!c.neg === neg && !!c.plus === plus);
  let out;
  if (pre) out = [...pre[2]].map(([n, c]) => ({ k: pre[0], v: n, c, disp: sg + pre[1] + n }));
  else out = [...[...U.t].map(([n, c]) => ({ k: 'tag', v: n, c, disp: sg + n })), ...[...U.p].map(([n, c]) => ({ k: 'person', v: n, c, disp: sg + n }))].sort((a, b) => ((a.k === 'tag' && isFavT(a.v)) ? 0 : 1) - ((b.k === 'tag' && isFavT(b.v)) ? 0 : 1) || b.c - a.c || ci(a.v, b.v));
  return out.filter(x => wp(x.disp, raw) && x.disp.toLowerCase() !== raw.toLowerCase() && !has(x.k, x.v)).slice(0, 10).map(x => ({ ...x, neg, plus }));
}
const sugIcon = k => k === 'person' ? IC.user.replace('width="11" height="11"', 'width="16" height="16"') : k === 'folder' ? IC.folder : IC.tag;

function updPh() {
  const inp = $('#q'), ti = $('#ti');
  ti.classList.toggle('has', chips.length > 0 || !!inp.value); ti.classList.toggle('hc', chips.length > 0);
  $('#ph').innerHTML = 'Search tags or people'; $('#hrow').classList.toggle('hasq', chips.length > 0); $('#ph').hidden = chips.length > 0 || !!inp.value;
  inp.placeholder = '';
  requestAnimationFrame(chkTall);
}
function renderChips() {
  const ti = $('#ti'); ti.querySelectorAll('.tagchip').forEach(x => x.remove());
  const inp = $('#q');
  chips.forEach((it, i) => inp.insertAdjacentHTML('beforebegin', chip(chipText(it), chipKind(it.k) || (it.k === 'tag' && isFavT(it.v) ? 'favt' : ''), `<button type="button" data-i="${i}" aria-label="Remove">✕</button>`, it.neg, it.plus)));
  updPh();
}
function addChip(c) {
  if (!c || !c.v) return;
  c = { k: c.k, v: c.v, neg: !!c.neg, plus: !!c.plus };
  if (!chips.some(x => x.k === c.k && x.v.toLowerCase() === c.v.toLowerCase() && !!x.neg === c.neg && !!x.plus === c.plus)) chips.push(c);
  $('#q').value = ''; applyChips();
}
function applyChips() {
  applied = chips.map(c => ({ ...c }));
  if (applied.length) { const e = { chips: applied }, key = JSON.stringify(e); lsSet('recent', JSON.stringify([e, ...getJ('recent', []).filter(x => JSON.stringify(x) !== key)].slice(0, 8))); }
  renderChips(); recompute(); saveSt();
}
let cands = [];
function showSug() {
  const q = $('#q').value.trim(), box = $('#sug');
  const tg = (on, ic, t, a) => `<button data-${a} class="${on ? 'on' : ''}" aria-pressed="${on}">${ic}<span>${t}</span></button>`;
  let h = `<div class="qt">${tg(favOn(), MI.fav, 'Favourites', 'fav')}${view === 'grid' ? tg(EXP, MI.exp, 'Explode Images', 'exp') : ''}</div>`;
  if (q) { cands = suggest(q); h = cands.map((x, i) => `<div class="acr" data-c="${i}">${sugIcon(x.k)}<span class="n">${esc(x.disp)}</span><span class="c">${x.c}</span></div>`).join(''); if (!h) h = `<div class="acr" data-c="-1"><span class="n">Search for “${esc(q)}”</span></div>`; }
  else {
    cands = [];
    const rec = getJ('recent', []);
    if (rec.length) h += '<div class="acl">Recent</div>' + rec.map((x, i) => `<div class="acr" data-r="${i}">${IC.clock}<span class="n">${esc(x.chips.map(chipText).join(' · '))}</span></div>`).join('');
    const top = [...U.t].map(([n, c]) => ({ k: 'tag', v: n, c, disp: n })).concat([...U.p].map(([n, c]) => ({ k: 'person', v: n, c, disp: n }))).sort((a, b) => b.c - a.c).filter(x => !chips.some(c => c.k === x.k && c.v === x.v)).slice(0, 12);
    cands = top;
    if (top.length) h += '<div class="acl">Tags and people</div>' + top.map((x, i) => `<div class="acr" data-c="${i}">${sugIcon(x.k)}<span class="n">${esc(x.disp)}</span><span class="c">${x.c}</span></div>`).join('');
  }
  box.innerHTML = h; box.hidden = !h; sugY = window.scrollY;
  if (window.__popQ) { const q = window.__popQ; window.__popQ = 0; requestAnimationFrame(() => { const el = box.querySelector(`[data-${q}] svg`); if (el) pop(el); }); }
  if (h) { clearTimeout(sugT); void box.offsetWidth; box.classList.add('show'); } else box.classList.remove('show');
}
let sugT = 0;
const hideSug = () => { const b = $('#sug'); b.classList.remove('show'); clearTimeout(sugT); sugT = setTimeout(() => { if (!b.classList.contains('show')) b.hidden = true; }, 650); };
let blurT = 0, focusT = 0, scrollBlur = false, sugY = 0, noScrollClose = 0;
/* Favourites toggle = quick way to add / remove the Favourite tag chip (the chip is the only thing that filters) */
function toggleFav() {
  haptic(); window.__popQ = 'fav';
  if (favOn()) chips = chips.filter(c => !(c.k === 'tag' && isFavT(c.v) && !c.neg && !c.plus)); else chips.push({ k: 'tag', v: 'Favourite', neg: false, plus: false });
  $('#q').value = ''; renderChips(); showSug();
  setTimeout(() => { noScrollClose = performance.now() + 900; applyChips(); sugY = window.scrollY; }, 60);
}
/* Explode view: the same switch lives in the search overlay and in the filter menu */
function toggleExp() {
  haptic(); EXP = !EXP; lsSet('exp', EXP ? '1' : '0'); window.__popQ = 'exp';
  if (!$('#sug').hidden) showSug();
  const xr = document.querySelector('#shs .xr'); if (xr) { xr.classList.toggle('on', EXP); xr.setAttribute('aria-pressed', EXP); const ic = xr.querySelector('svg'); if (ic) pop(ic); }
  relist();
}
const relist = () => setTimeout(() => { noScrollClose = performance.now() + 600; recompute(); sugY = window.scrollY; }, 60);   // the toggle answers at once; the list behind rebuilds a moment later
const setSF = on => { $('#hdr').classList.toggle('solid', on); if (on) hdrShow(); $('#hrow').classList.toggle('sf', on); setTimeout(chkTall, on ? 0 : 340); };
function chkTall() { const ti = $('#ti'); ti.classList.remove('tall'); if (!$('#hrow').classList.contains('sf') && ti.offsetHeight >= 76) ti.classList.add('tall'); }
function closeSearchUI() { clearTimeout(blurT); hideSug(); setSF(false); $('#q').blur(); }
function clearSearch(focus) { const inp = $('#q'); inp.value = ''; chips = []; applyChips(); if (focus) { inp.focus(); showSug(); } }
{
  const inp = $('#q');
  inp.addEventListener('focus', () => { clearTimeout(blurT); focusT = performance.now(); scrollBlur = false; setSF(true); showSug(); }); inp.addEventListener('blur', () => { clearTimeout(blurT); if (scrollBlur) { scrollBlur = false; return; } blurT = setTimeout(() => { if (document.activeElement !== inp) closeSearchUI(); }, 3000); }); inp.addEventListener('input', () => { updPh(); showSug(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const v = inp.value.trim().replace(/,+$/, ''); if (!v) { closeSearchUI(); return; } const c = cands.find(x => x.disp && x.disp.toLowerCase() === v.toLowerCase()); addChip(c || makeChip(v)); showSug(); }
    else if (e.key === 'Backspace' && !inp.value && chips.length) { chips.pop(); applyChips(); showSug(); }
  });
  $('#ti').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { chips.splice(+b.dataset.i, 1); applyChips(); showSug(); return; } if (!e.target.closest('#qx')) inp.focus(); });
  $('#qx').addEventListener('click', e => { e.stopPropagation(); clearSearch(true); });
  $('#qback').addEventListener('click', e => { e.stopPropagation(); closeSearchUI(); });
  $('#sug').addEventListener('pointerdown', e => e.preventDefault());
  document.addEventListener('touchstart', () => clearTimeout(blurT), { passive: true, capture: true });   // any touch cancels a pending close
  const rearm = () => { if (!$('#sug').hidden && document.activeElement !== inp) { clearTimeout(blurT); blurT = setTimeout(() => { if (document.activeElement !== inp) closeSearchUI(); }, 3000); } };   // 3 s without a touch, keyboard away: close
  document.addEventListener('touchend', rearm, { passive: true, capture: true }); document.addEventListener('touchcancel', rearm, { passive: true, capture: true });
  $('#sug').addEventListener('touchmove', e => { const sg = $('#sug'); if (sg.scrollHeight <= sg.clientHeight + 1) e.preventDefault(); if (document.activeElement === inp) { scrollBlur = true; inp.blur(); } }, { passive: false });
  $('#sug').addEventListener('click', e => {
    if (e.target.closest('[data-fav]')) { toggleFav(); return; }
    if (e.target.closest('[data-exp]')) { toggleExp(); return; }
    if (e.target === $('#sug')) { closeSearchUI(); return; }
    const r = e.target.closest('[data-r]'); if (r) { chips = getJ('recent', [])[+r.dataset.r].chips.map(c => ({ ...c })); inp.value = ''; applyChips(); closeSearchUI(); return; }
    const d = e.target.closest('[data-c]'); if (!d) return; const i = +d.dataset.c; if (i < 0) { addChip(makeChip(inp.value.trim())); } else addChip(cands[i]); closeSearchUI();
  });
  document.addEventListener('click', e => { if (!$('#sug').classList.contains('show') && !$('#hrow').classList.contains('sf')) return; if (e.target.closest('#hdr, #hpt, label[for=hpt]')) return; e.preventDefault(); e.stopPropagation(); closeSearchUI(); }, true);   // (the haptic trick clicks a hidden switch: that is not a tap outside)
}

/* ---------- which images count as showable ---------- */
const h53 = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
let BAD = new Set(getJ('bad', [])), badT = 0;   // images that failed to load once: remembered so "hide web-only posts" can skip them
const isBad = u => !!u && BAD.has(h53(u));
function markBad(u) { if (!u) return; const k = h53(u); if (BAD.has(k)) return; BAD.add(k); clearTimeout(badT); badT = setTimeout(() => lsSet('bad', JSON.stringify([...BAD])), 800); }
const vis = r => showWeb ? r.im.slice() : r.im.filter(x => x.rg || x.rv || (x.u && !isBad(x.u)));
const snap = r => (r._v = vis(r));      // the slides a post shows, fixed while it is on screen so counters and swipes agree
const V = r => r._v || snap(r);

/* ---------- list ---------- */
const SH = { grid: 0, feed: 0 }, SC = { grid: 0, feed: 0 };   // how many are drawn, and the scroll position, of each view
let JUMP = null, HH = 0, tileH = 0;
const hostOf = v => v === 'grid' ? $('#grid') : $('#feed');
function recompute() {
  const ok = r => tagOk(r) && (r.im.length ? (showWeb || vis(r).length > 0) : (showNoImg || r.vid));
  const L = POSTS.filter(ok);
  const f = { saved: (a, b) => b.sv - a.sv, savedold: (a, b) => a.sv - b.sv, new: (a, b) => b.c - a.c, old: (a, b) => a.c - b.c, score: (a, b) => (b.sc ?? 0) - (a.sc ?? 0), comments: (a, b) => (b.nc ?? 0) - (a.nc ?? 0), }[sortBy] || ((a, b) => b.sv - a.sv);
  L.sort(f); LIST = L; SH.grid = SH.feed = 0; SC.grid = SC.feed = 0; JUMP = null;
  $('#grid').innerHTML = ''; $('#feed').innerHTML = '';
  updPh();
  $('#none').hidden = L.length > 0; window.scrollTo(0, 0); tileH = 0; more(); updUp();
}
const imgTag = (x, eager) => `<img class="mi" src="${esc(x.u)}" data-u="${esc(x.u)}" data-f="${esc(x.f || '')}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" alt="">`;
const vidTag = x => `<video class="mv" src="${esc(x.rv)}" muted loop playsinline preload="none" disablepictureinpicture></video>`;
function tileHtml(r, i, k) {   // one tile per post, or (Explode images) one per picture
  const v = snap(r), n = v.length, one = (x, kk, badge) => `<div class="tile" data-id="${esc(r.id)}" data-i="${i}" data-k="${kk}">${x && x.u ? imgTag(x, +i < 30) : bangHtml}${x && x.rv ? vidTag(x) : ''}${badge ? `<span class="tbadge">${n}</span>` : ''}</div>`;
  if (EXP && n > 1) return k !== undefined ? (v[k] ? one(v[k], k, 0) : '') : v.map((x, kk) => one(x, kk, 0)).join('');
  return one(v[0], 0, n > 1);
}
function feedHtml(r, i) {
  const v = snap(r), n = v.length;
  const slides = v.map(x => `<div class="sl">${x.u ? imgTag(x) : bangHtml}${x.rv ? vidTag(x) : ''}</div>`).join('');
  return `<article class="fc" data-id="${esc(r.id)}" data-i="${i}">`
    + (n ? `<div class="fm" style="aspect-ratio:${cropRatio(r)}">${n > 1 ? `<span class="cpill">1/${n}</span>` : ''}${r.vid ? `<span class="tplay" style="left:10px;bottom:10px">${IC.play}</span>` : ''}<div class="slides" style="height:100%">${slides}</div></div>` : '')
    + `<h2 class="ft${n ? '' : ' nf'}">${esc(r.t)}</h2><div class="fh">${metaHtml(r)}</div></article>`;
}
function more(v = view) {
  if (SH[v] >= LIST.length) return;
  const g = v === 'grid', from = SH[v], part = LIST.slice(from, from + (g ? (EXP ? 30 : 60) : 12)); SH[v] += part.length;
  hostOf(v).insertAdjacentHTML('beforeend', part.map((r, k) => (g ? tileHtml : feedHtml)(r, from + k)).join(''));
}
new IntersectionObserver(es => { if (es[0].isIntersecting) more(); }, { rootMargin: '1400px' }).observe($('#sent'));

/* preview videos: play only what is on screen, a few at a time */
const playing = new Set();
const vObs = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { v.muted = true; if (playing.size >= 8) { const o = playing.values().next().value; o.pause(); playing.delete(o); } playing.add(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  else { v.pause(); playing.delete(v); }
}), { threshold: 0.4 });
let vq = 0;
let vpend = [];
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) vpend.push(n); if (vq || !vpend.length) return; vq = requestAnimationFrame(() => { vq = 0; const ns = vpend; vpend = [];
  for (const n of ns) { if (!n.isConnected) continue; const vs = n.matches('video.mv:not([data-w])') ? [n] : [...n.querySelectorAll('video.mv:not([data-w])')], is = n.matches('img.mi:not(.ld)') ? [n] : [...n.querySelectorAll('img.mi:not(.ld)')];
    vs.forEach(v => { v.dataset.w = '1'; vObs.observe(v); }); is.forEach(i => { if (i.complete && i.naturalWidth > 1) i.classList.add('ld'); }); } }); }).observe(document.body, { childList: true, subtree: true });

/* grid <-> single column, and the jump button that lines the two up */
function applyViewUI() {
  $('#grid').hidden = view !== 'grid'; $('#feed').hidden = view === 'grid';
  $('#vb').innerHTML = view === 'grid' ? IC.one : IC.grid; $('#vb').title = view === 'grid' ? 'Single column' : 'Grid';
}
function setView(v) { view = v; lsSet('view', v); applyViewUI(); recompute(); }
function topIdx(v) {   // LIST index of the post at the top of a view (in the grid: its top-right tile)
  const hh = $('#hdr').offsetHeight, ch = hostOf(v).children; let lo = 0, hi = ch.length;
  while (lo < hi) { const m = (lo + hi) >> 1, b = ch[m].getBoundingClientRect(); if (b.bottom - hh > b.height * .4) hi = m; else lo = m + 1; }
  const el = ch[Math.min(lo, ch.length - 1)]; return el ? +el.dataset.i : -1;
}
const sameTop = (v, a, b) => v === 'grid' ? Math.floor(a / 3) === Math.floor(b / 3) : a === b;
function switchView(v, anim) {
  hdrShow();
  if (v === view || !LIST.length) return;
  const from = view, t = topIdx(from); SC[from] = window.scrollY;
  view = v; lsSet('view', v); applyViewUI();
  if (!SH[v]) more(v);
  window.scrollTo(0, SC[v]);
  if (anim) { const h = hostOf(v); h.classList.remove('vin-l', 'vin-r'); void h.offsetWidth; h.classList.add(v === 'feed' ? 'vin-r' : 'vin-l'); setTimeout(() => h.classList.remove('vin-l', 'vin-r'), 320); }
  const cur = topIdx(v); JUMP = t >= 0 && cur >= 0 && !sameTop(v, t, cur) ? { t } : null;
  updUp();
}
function doJump() {
  if (!JUMP) return; const v = view, t = JUMP.t; JUMP = null;
  while (SH[v] <= t && SH[v] < LIST.length) more(v);
  const el = hostOf(v).querySelector(`[data-i="${t}"]`);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - $('#hdr').offsetHeight - (v === 'grid' ? 2 : 0), behavior: 'smooth' });
  updUp();
}
function updUp() {
  const b = $('#up'); let on = false;
  if (JUMP) { const cur = topIdx(view); if (cur < 0 || sameTop(view, JUMP.t, cur)) JUMP = null; else { on = true; b.dataset.m = 'j'; b.innerHTML = JUMP.t > cur ? IC.dd : IC.du; b.setAttribute('aria-label', 'Jump to the post you were on'); } }
  if (!JUMP) { const f = hostOf(view).firstElementChild; on = view === 'grid' ? !!f && window.scrollY > 2 * ((tileH || (tileH = f.offsetHeight) || 128) + 2) : !!f && f.getBoundingClientRect().bottom < (HH || $('#hdr').offsetHeight); b.dataset.m = 't'; b.innerHTML = IC.du; b.setAttribute('aria-label', 'Back to top'); }
  CRIT = on; CRITJ = !!JUMP; applyChrome();
}
{ let q = 0; window.addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; updUp(); }); }, { passive: true }); }

/* ---------- images: fall back, then "View on web" ---------- */
function failImg(img) {
  if (!navigator.onLine) { img.classList.add('offl'); if (!(img.nextElementSibling && img.nextElementSibling.classList.contains('off'))) img.insertAdjacentHTML('afterend', offHtml); return; }   // no network: not a broken image, so do not remember it as one
  const u = img.dataset.u; markBad(u);
  const tile = img.closest('.tile'), r = tile && BYID.get(tile.dataset.id);
  if (r && !showWeb) {   // web-only images are hidden: drop the tile, or move on to the post's next showable image
    const v = snap(r); if (!v.length) { tile.remove(); return; }
    if (!v[0].u || v[0].u !== u) { tile.outerHTML = tileHtml(r, tile.dataset.i, EXP ? +tile.dataset.k : undefined); return; }
  }
  const slot = document.createElement('div'); slot.innerHTML = bangHtml; img.replaceWith(slot.firstChild);
}
window.addEventListener('online', () => document.querySelectorAll('img.offl').forEach(i => { i.classList.remove('offl'); const o = i.nextElementSibling; if (o && o.classList.contains('off')) o.remove(); const u = i.src; i.removeAttribute('src'); i.src = u; }));
document.addEventListener('error', e => {
  const t = e.target; if (!t) return;
  if (t.tagName === 'VIDEO' && t.classList.contains('mv')) { t.remove(); return; }   // the preview will not play: the still picture underneath stays
  if (t.tagName !== 'IMG' || !t.classList.contains('mi')) return;
  const f = t.dataset.f; if (f && t.src !== f) { t.src = f; t.dataset.f = ''; return; }
  if (!t.dataset.px && /^https?:\/\/external-preview\.redd\.it\//i.test(t.src)) { t.dataset.px = '1'; t.src = t.src.replace('external-preview.redd.it', 'preview.redd.it'); return; }
  failImg(t);
}, true);
document.addEventListener('load', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.classList.contains('mi')) { if (t.naturalWidth === 130 && t.naturalHeight === 60) failImg(t); else t.classList.add('ld'); } }, true);   // Reddit's "image deleted" stand-in picture

/* ---------- post page, image viewer, comments ---------- */
let curPost = null, VW = null, cCache = { id: '', data: [] };
function md(src) {
  let s = String(src ?? '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x200B;/g, '');
  s = esc(s);
  const inline = t => t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<i>$2</i>').replace(/~~([^~]+)~~/g, '<s>$1</s>');
  return s.split(/\n{2,}/).map(par => { const L = par.split('\n'); if (L.every(l => /^&gt;\s?/.test(l))) return '<blockquote>' + inline(L.map(l => l.replace(/^&gt;\s?/, '')).join('<br>')) + '</blockquote>'; return '<p>' + inline(L.map(l => l.replace(/^[*-]\s+/, '• ')).join('<br>')) + '</p>'; }).join('');
}
const rcOf = n => n._rc ?? (n._rc = (n.k || []).reduce((a, k) => a + 1 + rcOf(k), 0));
function cHtml(n, op) {
  if (n.m) return `<div class="mp"><b>${esc(n.t)}</b><span>u/${esc(n.a)} · r/${esc(n.s)} · ${n.n} top-level comment${n.n === 1 ? '' : 's'}</span></div>`;
  const rc = rcOf(n), k = n.k || [];
  return `<div class="cm${n._pin ? ' pin' : ''}"><div class="cmh"><b>${esc(n.a || '[deleted]')}</b>${n.a && n.a === op ? '<span class="opb">OP</span>' : ''}<span class="mu">&nbsp;· ${ago(n.c)} · ${IC.upv} ${num(n.s)}</span><span class="rc">${rc ? `&nbsp;· ${rc} ${rc === 1 ? 'reply' : 'replies'} hidden` : ''}</span>${n._pin ? '<span class="pinic"><svg viewBox="0 0 24 24" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M8 3h8l-1 7 3 3v2H6v-2l3-3z"/><path d="M12 15v6" fill="none"/></svg></span>' : ''}</div><div class="cmb">${md(n.b)}</div>${k.length ? `<div class="ck"><span class="tl"></span>${k.map(x => cHtml(x, op)).join('')}</div>` : ''}</div>`;
}
async function getComments(id) {
  if (cCache.id === id) return cCache.data;
  let c = null; try { c = idb ? await idbGet('com', id) : null; c = c ? c.data : (memCom.get(id) || []); } catch (e) { c = []; }
  cCache = { id, data: c }; return c;
}
function pinFirst(d, pn) {   // pinned threads go to the top (each keeps its own order); merged posts do it per original post
  const out = []; let seg = []; const flush = () => { out.push(...seg.filter(x => x._pin), ...seg.filter(x => !x._pin)); seg = []; };
  for (const x of d) { if (x.m) { flush(); out.push(x); } else { x._pin = pn.has(x.i); seg.push(x); } }
  flush(); return out;
}
function mountComments(host, data, r, head) {
  data = pinFirst(data, new Set(r.pn || []));
  host._d = data; host._n = 0; host._op = r.aa[0];
  const total = data.reduce((a, x) => a + (x.m ? 0 : 1 + rcOf(x)), 0);
  host.innerHTML = (head ? `<div class="chd"><span>${total ? total.toLocaleString() + ' archived comment' + (total === 1 ? '' : 's') : 'No comments archived'}</span>${total ? '<a href="#" class="cexp">Collapse all</a>' : ''}</div>` : (total ? '' : '<div class="chd"><span>No comments archived</span></div>')) + '<div class="cl"></div><button class="more" hidden>Show more comments</button>';
  moreC(host);
}
function moreC(host) {
  const d = host._d, next = []; let k = 0;
  while (host._n < d.length && k < 30) { const x = d[host._n++]; next.push(x); if (!x.m) k++; }
  host.querySelector('.cl').insertAdjacentHTML('beforeend', next.map(x => cHtml(x, host._op)).join(''));
  host.querySelector('.more').hidden = host._n >= d.length;
}
const metaHtml = (r, lk) => {   // "r/sub · u/user" and "4y · ▲ 12 · 💬 3": each group stays whole, so the date, votes and comments never split
  const when = r.pd ? isoFmt(r.pd) : (r.c ? ago(r.c) : '');
  const L = (k, p, v) => lk ? `<span class="lk" data-fk="${k}" data-fv="${esc(v)}">${p}${esc(v)}</span>` : p + esc(v), a = [L('sub', 'r/', r.s), L('user', 'u/', r.a)].join(' · '), b = [esc(when), r.sc == null ? '' : `${IC.upv} ${num(r.sc)}`, r.nc == null ? '' : `${IC.cmv} ${num(r.nc)}`].filter(Boolean).join(' · ');
  return `<span class="mg">${a}${b ? ' ·' : ''}</span> <span class="mg">${b}</span>`;
};
function infoHtml(r, x, noAges) {   // caption, then ages
  const part = x.part && r.mg ? r.mg.find(q => q.id === x.part) : null;
  return (part ? `<div class="cap mu">${esc(part.t)}</div>` : '') + (x.c ? `<div class="cap">${esc(x.c)}</div>` : '') + (noAges ? '' : ageHtml(r, x.s));
}
function slideHtml(r, x) {
  const seg = x.rg ? `<div class="seg"><button class="on" data-sm="p">Preview</button><button data-sm="r" data-rg="${esc(x.rg)}">RedGifs</button></div>` : '';
  return `<div class="sl">${x.u ? imgTag(x) : bangHtml}${x.rv ? vidTag(x) : ''}${seg}</div>`;
}
const cropRatio = r => { const f = V(r)[0]; return f && f.w && f.h ? Math.max(.7, Math.min(1.91, f.w / f.h)) : .8; };
/* scrolling dots, like the Reddit app: five at a time, the edge ones shrink when more images lie beyond */
const dotsHtml = n => `<div class="dots" data-n="${n}" style="width:${Math.min(n, 5) * 11}px"><div class="dr">${'<i></i>'.repeat(n)}</div></div>`;
function setDots(d, i) {
  if (!d || !d.firstElementChild) return; const n = +d.dataset.n, win = n > 5, w = win ? Math.max(0, Math.min(n - 5, i - 3)) : 0;
  d.firstElementChild.style.transform = `translateX(${-w * 11}px)`;
  [...d.firstElementChild.children].forEach((x, k) => { const p = k - w; x.className = (k === i ? 'on ' : '') + (win && k !== i && ((p === 0 && w > 0) || (p === 4 && w < n - 5)) ? 's' : ''); });
}
let pillT = 0;
const pillShow = p => { p.classList.remove('fade'); clearTimeout(pillT); pillT = setTimeout(() => p.classList.add('fade'), 2500); };
function updCar(s) {
  const i = Math.round(s.scrollLeft / (s.clientWidth || 1)), box = s.closest('.mwrap, .fm'); if (!box) return;
  const p = box.querySelector('.cpill'); if (p) { p.textContent = `${i + 1}/${s.children.length}`; if (s.id === 'pslides') pillShow(p); }
  setDots(box.querySelector('.dots'), i);
  box.querySelectorAll('.pi').forEach((x, k) => x.classList.toggle('on', k === i));
}
document.addEventListener('scroll', e => {
  const s = e.target; if (!s || !s.classList) return;
  if (s.id === 'vslides') { if (!VW) return; const i = Math.round(s.scrollLeft / (s.clientWidth || 1)); if (i !== VW.idx && i >= 0 && i < VW.ims.length) { VW.idx = i; vwUpd(); } }
  else if (s.classList.contains('slides')) updCar(s);
}, true);

async function openPost(id, fromHash) {
  const r = BYID.get(id); if (!r) return;
  curPost = r; const ims = snap(r), n = ims.length;
  const whole = new Set([...(r.tags || []), ...(r.fv ? ['Favourite'] : [])]), part = new Set(); Object.values(r.it || {}).forEach(ts => (ts || []).forEach(t => { if (!whole.has(t)) part.add(t); }));
  const tg = sortTags([...whole, ...part]).map(t => `<span data-fk="tag" data-fv="${esc(t)}">${chip(t, '', '', false, false, part.has(t))}</span>`).join('');
  const pm = new Map(); Object.entries(r.pe || {}).forEach(([k, ns]) => (ns || []).forEach(nm => { pm.set(nm, (pm.get(nm) === false) ? false : k === '*'); }));
  const pp = [...pm].sort((a, b) => ci(a[0], b[0])).map(([nm, wh]) => `<span data-fk="person" data-fv="${esc(nm)}">${chip(nm, 'person', '', false, false, !wh)}</span>`).join('');
  const anyInfo = ims.some(x => infoHtml(r, x));
  const media = n ? `<div class="mwrap">${n > 1 ? `<span class="cpill">1/${n}</span>` : ''}<div class="slides" id="pslides" style="aspect-ratio:${cropRatio(r)}">${ims.map(x => slideHtml(r, x)).join('')}</div>${n > 1 ? dotsHtml(n) : ''}${anyInfo ? `<div class="pinfo">${ims.map((x, i) => `<div class="pi${i ? '' : ' on'}">${infoHtml(r, x)}</div>`).join('')}</div>` : ''}</div>` : '';
  $('#pscroll').innerHTML = `<h1 class="ptitle">${esc(r.t)}</h1><div class="pmeta">${metaHtml(r, 1)}</div>` + (tg || pp ? `<div class="pcl">${tg}${pp}</div>` : '') + media
    + (r.st ? `<div class="pself">${md(r.st)}</div>` : '') + `<div id="cbox" class="cwrap"><div class="chd"><span>Loading comments…</span></div></div>`;
  setDots($('#pscroll .dots'), 0); const pill = $('#pscroll .cpill'); if (pill) pillShow(pill);
    $('#pscroll').scrollTop = 0; $('#post').classList.add('open'); $('#post').setAttribute('aria-hidden', 'false');
  if (!fromHash) location.hash = 'post-' + id;
  const c = await getComments(id);
  if (curPost === r) mountComments($('#cbox'), c, r, true);
}
function closePostUI() {
  $('#post').classList.remove('open'); $('#post').setAttribute('aria-hidden', 'true'); curPost = null;
  $('#post').style.transition = ''; $('#post').style.transform = ''; $('#post').style.borderRadius = ''; $('#app').style.transition = ''; $('#app').style.transform = '';
  setTimeout(() => { if (!$('#post').classList.contains('open')) $('#pscroll').innerHTML = ''; }, 260);
}
function closePost() { if (/^#(post|img)-/.test(location.hash)) history.back(); else closePostUI(); }

function vwUpd() {
  const r = VW.r, i = VW.idx, x = VW.ims[i] || {};
  $('#vw').classList.toggle('hb', !!(x.rv || x.rg));
  $('#vcnt').textContent = VW.ims.length > 1 ? `${i + 1}/${VW.ims.length}` : '';
  $('#vcap').innerHTML = `<div class="vtl">${esc(r.t)}</div>` + infoHtml(r, x); $('#vshc').innerHTML = infoHtml(r, x, true); setDots($('#vdots'), i);
}
function openViewer(id, idx, fromHash) {
  const r = BYID.get(id); if (!r || !V(r).length || VW) return;
  const ims = V(r), n = ims.length;
  VW = { r, ims, idx: Math.max(0, Math.min(n - 1, idx || 0)), sheet: false };
  VZ = { s: 1, x: 0, y: 0 }; vReset(false); $('#vslides').style.overflowX = ''; resetSheet();
  const s = $('#vslides'); s.innerHTML = ims.map(x => `<div class="vs">${x.u ? imgTag(x) : bangHtml}${x.rv ? vidTag(x) : ''}</div>`).join('');
  $('#vpill').hidden = n < 2; const d = $('#vdots'); d.dataset.n = n; d.style.width = Math.min(n, 5) * 11 + 'px'; d.innerHTML = '<div class="dr">' + '<i></i>'.repeat(n) + '</div>';
  const w = $('#vw'); w.classList.remove('sh', 'ui0', 'dg'); w.classList.add('open'); w.setAttribute('aria-hidden', 'false');
  s.style.scrollBehavior = 'auto'; s.scrollLeft = VW.idx * s.clientWidth; vwUpd();
  if (!fromHash) location.hash = 'img-' + id;
}
function closeViewerUI() {
  if (!VW) return; const i = VW.idx;
  const w = $('#vw'); w.classList.remove('open', 'sh', 'ui0', 'dg'); w.setAttribute('aria-hidden', 'true'); VW = null; vReset(false); VZ = { s: 1, x: 0, y: 0 }; $('#vslides').style.overflowX = ''; resetSheet();
  const s = $('#pslides'); if (s && curPost) { s.style.scrollBehavior = 'auto'; s.scrollLeft = i * s.clientWidth; updCar(s); }
  setTimeout(() => { if (!VW) $('#vslides').innerHTML = ''; }, 250);
}
function viewerBack() { if (/^#img-/.test(location.hash)) history.back(); else closeViewerUI(); }
let SATP = -1;
const satPx = () => { if (SATP < 0) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'; document.body.appendChild(d); SATP = d.offsetHeight; d.remove(); } return SATP; };
function shGeo() { const H = window.innerHeight, top = satPx() + 6; return { full: 0, half: H / 3 - top, closed: H - top + 30 }; }
function setTy(v, anim) { const sh = $('#vsheet'); sh.style.transition = anim ? 'transform .36s cubic-bezier(.25,1.025,.4,1)' : 'none'; sh.style.setProperty('--ty', typeof v === 'number' ? v + 'px' : v); }
function resetSheet() { const s = $('#vsheet'); s.style.transition = 'none'; s.style.removeProperty('--ty'); s.style.removeProperty('--ex'); }
async function openSheet() {
  if (!VW || VW.sheet) return; VW.sheet = true; VW.shState = 'half'; const r = VW.r;
  $('#vw').classList.add('sh'); $('#vsht').textContent = r.t;
  const host = $('#vsc'); host.scrollTop = 0; host.innerHTML = '<div class="chd"><span>Loading comments…</span></div>';
  const G = shGeo(); $('#vsheet').style.setProperty('--ex', (G.half - G.full) + 'px'); void $('#vsheet').offsetHeight; setTy(G.half, true);
  const c = await getComments(r.id); if (VW && VW.r === r) mountComments(host, c, r, false);
}
function closeSheet() { if (!VW) return; VW.sheet = false; VW.shState = ''; $('#vw').classList.remove('sh'); const sh = $('#vsheet'); sh.style.transition = 'transform .34s cubic-bezier(.32,.72,0,1)'; sh.style.setProperty('--ty', '102%'); }
{   // the comments sheet has three resting places (closed, half, full); a flick picks the nearest one, as in iOS
  const sh = $('#vsheet'), sc = $('#vsc'); let d = null;
  sh.addEventListener('touchstart', e => {
    if (!VW || !VW.sheet || e.touches.length !== 1) { d = null; return; } const t = e.touches[0], G = shGeo(), base = VW.shState === 'full' ? G.full : G.half;
    d = { x: t.clientX, y: t.clientY, on: false, bar: !e.target.closest('#vsc'), base, G, ty: base, py: t.clientY, pt: nowMs(), vy: 0 };
  }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (!d) return; const t = e.touches[0], dy = t.clientY - d.y, dx = t.clientX - d.x;
    if (!d.on) {
      const a = axisOf(dx, dy); if (!a) return; if (a === 'h') { d = null; return; }
      if (!(d.bar || (dy > 0 && sc.scrollTop <= 0))) { d = null; return; }
      d.on = true; sh.style.transition = 'none';
    }
    e.preventDefault(); const n = nowMs(); d.vy = .6 * d.vy + .4 * (t.clientY - d.py) / Math.max(1, n - d.pt); d.py = t.clientY; d.pt = n;
    d.ty = Math.max(d.G.half, Math.min(d.G.closed, d.base + dy)); sh.style.setProperty('--ty', d.ty + 'px');
  }, { passive: false });
  const end = ok => {
    if (!d || !d.on) { d = null; return; } const G = d.G, p = d.ty + d.vy * 240; d = null;
    let best = ['half', G.half]; [['half', G.half], ['closed', G.closed]].forEach(o => { if (Math.abs(o[1] - p) < Math.abs(best[1] - p)) best = o; });
    if (!ok) best = VW.shState === 'full' ? ['full', G.full] : ['half', G.half];
    if (best[0] === 'closed') { closeSheet(); return; }
    VW.shState = best[0]; sh.style.setProperty('--ex', (best[0] === 'full' ? 0 : G.half - G.full) + 'px'); setTy(best[1], true);
  };
  sh.addEventListener('touchend', () => end(true), { passive: true }); sh.addEventListener('touchcancel', () => end(false), { passive: true });
}
function route() {
  const h = location.hash; let m;
  if ((m = /^#img-(.+)$/.exec(h)) && BYID.has(m[1])) { if (!VW) openViewer(m[1], 0, true); return; }
  if (VW) closeViewerUI();
  if ((m = /^#post-(.+)$/.exec(h)) && BYID.has(m[1])) { if (!curPost || curPost.id !== m[1]) openPost(m[1], true); return; }
  if (curPost) closePostUI();
}
window.addEventListener('hashchange', route);
$('#pback').onclick = closePost;
/* ---------- touch gestures ---------- */
/* one rule for every swipe: it counts as sideways only when it is clearly sideways (under ~30 degrees); anything steeper is vertical, as in iOS */
const axisOf = (dx, dy) => { const a = Math.abs(dx), b = Math.abs(dy); if (a < 8 && b < 8) return null; return a > 1.8 * b ? 'h' : 'v'; };
let CA = null, caAnim = 0;
function snapTo(s, i, v0) {   // spring to the chosen slide, carrying the speed of the flick
  cancelAnimationFrame(caAnim); const to = i * (s.clientWidth || 1); let x = s.scrollLeft, v = v0 * 1000, last = performance.now(); s.style.scrollSnapType = 'none';
  const step = t => { const dt = Math.min(.032, (t - last) / 1000); last = t; v += (-320 * (x - to) - 30 * v) * dt; x += v * dt; s.scrollLeft = x; if (Math.abs(x - to) < .4 && Math.abs(v) < 8) { s.scrollLeft = to; s.style.scrollSnapType = ''; return; } caAnim = requestAnimationFrame(step); };
  caAnim = requestAnimationFrame(step);
}
document.addEventListener('touchstart', e => {
  CA = null; const s = e.target.closest && e.target.closest('.slides, .vslides'); if (!s || e.touches.length !== 1 || e.target.closest('iframe')) return;
  if (s.id === 'vslides' && (!VW || VZ.s > 1)) return;
  cancelAnimationFrame(caAnim); s.style.scrollSnapType = '';
  const t = e.touches[0]; CA = { s, x: t.clientX, y: t.clientY, sl: s.scrollLeft, st: Math.round(s.scrollLeft / (s.clientWidth || 1)), lock: null, px: t.clientX, pt: performance.now(), vx: 0 };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!CA) return; if (e.touches.length !== 1) { CA = null; return; }
  const t = e.touches[0], dx = t.clientX - CA.x, dy = t.clientY - CA.y;
  if (!CA.lock) { const a = axisOf(dx, dy); if (!a) return; CA.lock = a; if (a === 'h') CA.s.style.scrollSnapType = 'none'; }
  if (CA.lock !== 'h') return;
  const s = CA.s, n = performance.now(); e.preventDefault();
  CA.vx = .6 * CA.vx + .4 * (t.clientX - CA.px) / Math.max(1, n - CA.pt); CA.px = t.clientX; CA.pt = n;
  const mx = s.scrollWidth - s.clientWidth, raw = CA.sl - dx; s.scrollLeft = Math.max(0, Math.min(mx, raw));
  if (raw > mx && s.children.length > 1) { const o = -rb(raw - mx, s.clientWidth || 1); CA.rub = true; [...s.children].forEach(c => { c.style.transition = 'none'; c.style.transform = `translateX(${o}px)`; }); }
  else if (CA.rub) { CA.rub = false; [...s.children].forEach(c => { c.style.transform = ''; }); }
}, { passive: false });
const caEnd = cancel => {
  if (!CA) return; const c = CA; CA = null; if (c.lock !== 'h') { c.s.style.scrollSnapType = ''; return; }
  const s = c.s, W = s.clientWidth || 1, cur = s.scrollLeft / W;
  if (c.rub) [...s.children].forEach(ch => { ch.style.transition = 'transform .45s var(--spring)'; ch.style.transform = ''; setTimeout(() => { ch.style.transition = ''; }, 480); });
  let i = cancel ? Math.round(cur) : Math.round(cur - c.vx * 200 / W);
  i = Math.max(0, Math.min(s.children.length - 1, Math.max(c.st - 1, Math.min(c.st + 1, i)))); snapTo(s, i, -c.vx);
};
document.addEventListener('touchend', () => caEnd(false), { passive: true }); document.addEventListener('touchcancel', () => caEnd(true), { passive: true });
let ignoreClick = 0, PEEK = false, PG = null, VZ = { s: 1, x: 0, y: 0 };
const nowMs = () => performance.now();
const EASE = 'transform .4s cubic-bezier(.32,.72,0,1)';

/* grid <-> single column: the other page follows your finger, and lets go back if you do not drag far enough */
function pgPrep(v) {
  hdrShow();
  const hh = $('#hdr').offsetHeight, from = view;
  SC[from] = window.scrollY; if (!SH[v]) more(v);
  const inc = hostOf(v), out = hostOf(from);
  inc.hidden = false; inc.style.cssText = `position:fixed;left:0;right:0;top:${hh - SC[v]}px;z-index:1`;
  PG = { v, from, s: v === 'feed' ? 1 : -1, inc, out, W: window.innerWidth, p: 0 }; pgMove(0);
}
function pgMove(dx) {
  const { W, s } = PG, p = Math.max(0, Math.min(W, -dx * s)); PG.p = p;
  PG.inc.style.transform = `translateX(${s * (W - p)}px)`; PG.out.style.transform = `translateX(${-s * p}px)`;
}
function pgEnd(commit) {
  const P = PG, { W, s, inc, out } = P;
  inc.style.transition = out.style.transition = EASE;
  if (commit) { inc.style.transform = 'translateX(0)'; out.style.transform = `translateX(${-s * W}px)`; }
  else { inc.style.transform = `translateX(${s * W}px)`; out.style.transform = 'translateX(0)'; }
  setTimeout(() => { inc.style.cssText = ''; out.style.cssText = ''; if (commit) switchView(P.v, false); else inc.hidden = true; PG = null; }, 310);
}
if (window.ResizeObserver) new ResizeObserver(() => { HH = $('#hdr').offsetHeight; }).observe($('#hdr'));
const swapMode = () => dockOn;
/* header, tab bar and jump button: one state machine.
   hidden  = scrolling down past the header; shown again by any upward scroll of 8px or more
   idleOn  = 5 s without a touch (tab bar and jump button always go, the header too unless the first row is still tucked under it)
   The jump button replaces the tab bar while scrolling down (swap mode): the one leaving always fades out completely, then 0.5 s later the other fades in. */
let hidden = false, idleOn = false, dir = 'u', ref = 0, goneAt = 0, jumpOffAt = 0, prevWant = false, CRIT = false, CRITJ = false;
function applyChrome() {
  const y = window.scrollY, H = HH || (HH = $('#hdr').offsetHeight) || 56, now = performance.now(), sw = swapMode();
  const sf = $('#hrow').classList.contains('sf') || !$('#sug').hidden; if (sf) hidden = false;
  const atop = y < H + 2, hdr = $('#hdr'), dk = $('#dock'), up = $('#up');
  hdr.classList.toggle('gone', !sf && (hidden || (idleOn && !atop)));
  const want = CRIT && !idleOn && (!sw || CRITJ || hidden);
  const isOn = up.classList.contains('on'); if (!want && isOn) jumpOffAt = now;
  const dockGone = hidden || idleOn || (sw && want);
  if (dockGone && !dk.classList.contains('gone')) { goneAt = now; dk.style.transitionDelay = ''; }
  if (!dockGone && dk.classList.contains('gone')) dk.style.transitionDelay = (sw && prevWant ? Math.max(0, jumpOffAt + 1700 - now) : 0) + 'ms';
  dk.classList.toggle('gone', dockGone);
  if (want && !isOn) up.style.transitionDelay = (sw ? Math.max(0, goneAt + 1700 - now) : 0) + 'ms';
  if (!want && isOn) up.style.transitionDelay = '';
  up.classList.toggle('on', want); prevWant = want;
}
function hdrShow() { hidden = false; dir = 'u'; ref = window.scrollY; applyChrome(); }
{
  window.addEventListener('scroll', () => {
    const y = window.scrollY, d = y - ref; if (d > 8) { dir = 'd'; ref = y; } else if (d < -8) { dir = 'u'; ref = y; }
    if (!$('#sug').hidden && performance.now() - focusT > 700 && performance.now() > noScrollClose && Math.abs(y - sugY) > 14) closeSearchUI();
    hidden = y > (HH || 56) && dir === 'd';
  }, { passive: true });
  if (window.visualViewport) { const f = () => { const v = window.visualViewport; document.documentElement.style.setProperty('--vvh', v.height + 'px'); document.documentElement.style.setProperty('--kb', Math.max(0, window.innerHeight - v.height - v.offsetTop) + 'px'); }; window.visualViewport.addEventListener('resize', f); window.visualViewport.addEventListener('scroll', f); f(); }
  $('#hdr').addEventListener('click', e => { if (e.target === $('#hdr')) window.scrollTo({ top: 0, behavior: 'smooth' }); });   // tap the status-bar area to go to the top
  $('#pnav').addEventListener('click', e => { if (e.target === $('#pnav') || e.target.classList.contains('t')) $('#pscroll').scrollTo({ top: 0, behavior: 'smooth' }); });
}
$('#vb').onclick = () => { if (PG || !LIST.length) return; pgPrep(view === 'grid' ? 'feed' : 'grid'); void PG.inc.offsetWidth; pgEnd(true); };

/* image viewer: zoom, drag-to-dismiss, rubber-banding */
const rb = (e, D) => (1 - 1 / (e * .55 / D + 1)) * D;   // the iOS rubber-band curve
const SPR = 'transform .42s var(--spring)';
const slideEl = () => VW && $('#vslides').children[VW.idx];
function zBounds() {
  const sl = slideEl(); if (!sl) return { mx: 0, my: 0, W: 1, H: 1 }; const m = sl.querySelector('img.mi'), W = sl.clientWidth, H = sl.clientHeight, nw = (m && m.naturalWidth) || W, nh = (m && m.naturalHeight) || H, f = Math.min(W / nw, H / nh);
  return { mx: Math.max(0, (nw * f * VZ.s - W) / 2), my: Math.max(0, (nh * f * VZ.s - H) / 2), W, H };
}
function clampZ() { const { mx, my } = zBounds(); VZ.x = Math.max(-mx, Math.min(mx, VZ.x)); VZ.y = Math.max(-my, Math.min(my, VZ.y)); }
function softZ() { const { mx, my, W, H } = zBounds(), f = (v, m, D) => v > m ? m + rb(v - m, D) : v < -m ? -m - rb(-m - v, D) : v; VZ.x = f(VZ.x, mx, W); VZ.y = f(VZ.y, my, H); }
function applyZ(anim) {
  const sl = slideEl(); if (!sl) return;
  sl.querySelectorAll('img.mi, video.mv').forEach(m => { m.style.transition = anim ? SPR : 'none'; m.style.transform = VZ.s === 1 && !VZ.x && !VZ.y ? '' : `translate(${VZ.x}px,${VZ.y}px) scale(${VZ.s})`; });
}
function zoomToggle(cx, cy) {
  const sl = slideEl(); if (!sl) return; const vs = $('#vslides');
  if (VZ.s > 1) { VZ = { s: 1, x: 0, y: 0 }; vs.style.overflowX = ''; }
  else { const r = sl.getBoundingClientRect(), fx = cx - (r.left + r.width / 2), fy = cy - (r.top + r.height / 2); VZ = { s: 2.5, x: -1.5 * fx, y: -1.5 * fy }; vs.style.overflowX = 'hidden'; clampZ(); }
  applyZ(true);
}
function vReset(anim) {
  const vs = $('#vslides'), vw = $('#vw');
  vs.style.transition = anim ? SPR : ''; vs.style.transform = '';
  vw.classList.remove('dg'); vw.style.backgroundColor = ''; vw.style.removeProperty('--dg'); vw.style.transition = '';
  if (anim) setTimeout(() => { if (!VW || !$('#vw').classList.contains('dg')) vs.style.transition = ''; }, 460);
}
function vDrag(dy, dx) {   // the picture follows your finger, the page behind shows through, all the buttons and text are gone at once
  const vs = $('#vslides'), vw = $('#vw'), d = Math.max(dy, dx, 0); vs.style.transition = 'none';
  if (d > 0) { vw.classList.add('dg'); vw.style.backgroundColor = `rgba(0,0,0,${1 - Math.min(1, d / 300)})`; vs.style.transform = `translate(${Math.max(0, dx)}px,${Math.max(0, dy)}px) scale(${1 - Math.min(.1, d / 2800)})`; }
  else vs.style.transform = `translateY(${dy * .3}px)`;
}
function vDismiss(axis) {
  const vs = $('#vslides'), vw = $('#vw'); vs.style.transition = 'transform .3s cubic-bezier(.32,.72,0,1)';
  vs.style.transform = axis === 'x' ? `translateX(${window.innerWidth}px)` : `translateY(${window.innerHeight}px)`;
  vw.style.transition = 'background-color .3s linear, opacity .18s'; vw.style.backgroundColor = 'rgba(0,0,0,0)';
  setTimeout(() => { if (VW) viewerBack(); }, 260);
}

{   // viewer touches
  const vs = $('#vslides'); let g = null;
  vs.addEventListener('touchstart', e => {
    g = null; if (!VW) return;
    if (VW.sheet) { if (e.touches.length === 1) g = { m: 'sw', y: e.touches[0].clientY }; return; }
    if (e.touches.length === 2) {
      const [a, b] = e.touches, r = slideEl().getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      g = { m: 'pinch', d0: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s0: VZ.s, x0: VZ.x, y0: VZ.y, fx0: (a.clientX + b.clientX) / 2 - cx, fy0: (a.clientY + b.clientY) / 2 - cy, cx, cy };
      vs.style.overflowX = 'hidden'; return;
    }
    if (e.touches.length === 1) { const t = e.touches[0]; g = { m: VZ.s > 1 ? 'pan' : 'v?', x: t.clientX, y: t.clientY, x0: VZ.x, y0: VZ.y, px: t.clientX, py: t.clientY, pt: nowMs(), vx: 0, vy: 0, dx: 0, dy: 0 }; }
  }, { passive: true });
  vs.addEventListener('touchmove', e => {
    if (!g || !VW) return;
    if (g.m === 'pinch') {
      if (e.touches.length < 2) return; const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), ns = Math.max(.7, Math.min(5, g.s0 * d / g.d0)), k = ns / g.s0;
      const fx = (a.clientX + b.clientX) / 2 - g.cx, fy = (a.clientY + b.clientY) / 2 - g.cy;
      VZ.s = ns; VZ.x = fx - (g.fx0 - g.x0) * k; VZ.y = fy - (g.fy0 - g.y0) * k; if (ns > 1) softZ(); applyZ(false); e.preventDefault(); return;
    }
    if (e.touches.length !== 1 || g.m === 'sw' || g.m === 'h') return;
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (g.m === 'pan') { VZ.x = g.x0 + dx; VZ.y = g.y0 + dy; softZ(); applyZ(false); e.preventDefault(); return; }
    if (g.m === 'v?') { const a = axisOf(dx, dy); if (!a) return; g.m = a === 'v' ? 'drag' : (VW.idx === 0 && dx > 0 && vs.scrollLeft <= 1 ? 'hdrag' : 'h'); if (g.m === 'h') return; }
    const n = nowMs(), dt = Math.max(1, n - g.pt); g.vy = .6 * g.vy + .4 * (t.clientY - g.py) / dt; g.vx = .6 * g.vx + .4 * (t.clientX - g.px) / dt; g.px = t.clientX; g.py = t.clientY; g.pt = n; g.dx = dx; g.dy = dy;
    vDrag(g.m === 'drag' ? dy : 0, g.m === 'hdrag' ? dx : 0); e.preventDefault();
  }, { passive: false });
  vs.addEventListener('touchend', e => {
    if (!g || !VW) { g = null; return; }
    const m = g.m; if (m === 'sw') { const dy = e.changedTouches[0].clientY - g.y; g = null; if (dy > 70) closeSheet(); return; }
    if (m === 'pinch') { g = null; if (VZ.s < 1.05) { VZ = { s: 1, x: 0, y: 0 }; applyZ(true); vs.style.overflowX = ''; } else { clampZ(); applyZ(true); } return; }
    if (m === 'pan') { g = null; clampZ(); applyZ(true); return; }
    if (m === 'drag' || m === 'hdrag') {
      const { dx, dy, vx, vy } = g; g = null;
      if (m === 'hdrag') { if (dx > 110 || (vx > .55 && dx > 30)) vDismiss('x'); else vReset(true); return; }
      if (dy > 110 || (vy > .55 && dy > 30)) vDismiss('y'); else if (dy < -70 || (vy < -.5 && dy < -30)) { vReset(true); openSheet(); } else vReset(true);
      return;
    }
    g = null;
  }, { passive: true });
  vs.addEventListener('touchcancel', () => { if (g && (g.m === 'drag' || g.m === 'hdrag')) vReset(true); g = null; }, { passive: true });
}

{   // post: swipe right to go back (follows the finger), pull down from the top to dismiss
  const p = $('#post'), app = $('#app'); let q = null;
  const par = pr => { app.style.transform = `translateX(${-(1 - pr) * 28}%)`; };
  p.addEventListener('touchstart', e => {
    q = null; if (e.touches.length !== 1 || VW || e.target.closest('iframe, .seg')) return; const t = e.touches[0], sl0 = e.target.closest('.slides');
    q = { x: t.clientX, y: t.clientY, on: false, mode: '', px: t.clientX, py: t.clientY, pt: nowMs(), vx: 0, vy: 0, d: 0, noBack: t.clientX < 24 || !!(sl0 && sl0.scrollLeft > 1) };
  }, { passive: true });
  p.addEventListener('touchmove', e => {
    if (!q) return; const t = e.touches[0], dx = t.clientX - q.x, dy = t.clientY - q.y;
    if (!q.on) {
      const a = axisOf(dx, dy); if (!a) return;
      if (a === 'h') { if (dx < 0 || q.noBack) { q = null; return; } q.mode = 'back'; }
      else { if (dy < 0 || $('#pscroll').scrollTop > 0) { q = null; return; } q.mode = 'pull'; }
      q.on = true; p.style.transition = 'none'; app.style.transition = 'none';
    }
    e.preventDefault(); const n = nowMs(), dt = Math.max(1, n - q.pt); q.vx = .6 * q.vx + .4 * (t.clientX - q.px) / dt; q.vy = .6 * q.vy + .4 * (t.clientY - q.py) / dt; q.px = t.clientX; q.py = t.clientY; q.pt = n;
    if (q.mode === 'back') { q.d = Math.max(0, dx - 8); p.style.transform = `translateX(${q.d}px)`; par(Math.min(1, q.d / window.innerWidth)); }
    else { q.d = Math.max(0, dy - 8); p.style.transform = `translateY(${q.d}px) scale(${1 - Math.min(.08, q.d / 3500)})`; p.style.borderRadius = Math.min(18, q.d / 5) + 'px'; }
  }, { passive: false });
  const end = ok => {
    if (!q || !q.on) { q = null; return; }
    const { d, mode, vx, vy } = q; q = null; p.style.transition = EASE; app.style.transition = EASE;
    if (mode === 'back') {
      if (ok && (d > window.innerWidth * .35 || (vx > .4 && d > 20))) { p.style.transform = 'translateX(100%)'; par(1); setTimeout(closePost, 320); }
      else { p.style.transform = 'translateX(0)'; par(0); setTimeout(() => { p.style.transition = ''; p.style.transform = ''; app.style.transition = ''; app.style.transform = ''; }, 440); }
    } else {
      if (ok && (d > 130 || (vy > .6 && d > 30))) { p.style.transform = `translateY(${window.innerHeight}px)`; setTimeout(closePost, 320); }
      else { p.style.transition = 'transform .42s var(--spring), border-radius .3s'; p.style.transform = 'translateY(0)'; p.style.borderRadius = '0'; setTimeout(() => { p.style.transition = ''; p.style.transform = ''; p.style.borderRadius = ''; }, 460); }
    }
  };
  p.addEventListener('touchend', () => end(true), { passive: true }); p.addEventListener('touchcancel', () => end(false), { passive: true });
}

{   // swipe between grid and single column
  let M = null;
  document.addEventListener('touchstart', e => {
    M = null; if (PG || SET || SP || e.touches.length !== 1 || curPost || VW || !$('#sheetwrap').hidden || $('#app').hidden || !$('#sug').hidden || $('#hrow').classList.contains('sf')) return;
    const t = e.touches[0], tg = e.target; if (tg.closest('#hdr, #up, #peek, #dock')) return;
    const sl = tg.closest('.slides'), car = !!(sl && sl.children.length > 1); if (car && sl.scrollLeft > 1) return;   // a carousel that can still scroll back keeps the swipe
    M = { x: t.clientX, y: t.clientY, on: false, px: t.clientX, pt: nowMs(), vx: 0, car };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!M || PEEK) { if (PEEK) M = null; return; } const t = e.touches[0], dx = t.clientX - M.x, dy = t.clientY - M.y;
    if (!M.on) {
      const a = axisOf(dx, dy); if (!a) return; if (a === 'v') { M = null; return; }
      const v = dx < 0 && view === 'grid' ? 'feed' : dx > 0 && view === 'feed' && M.x > 24 ? 'grid' : dx > 0 && view === 'grid' && M.x > 24 ? ((chips.length || $('#q').value) ? 'clear' : 'setl') : dx < 0 && view === 'feed' ? 'setr' : null;
      if (!v || (M.car && dx < 0)) { M = null; return; }
      M.on = true; if (v === 'clear') M.clr = true; else if (v === 'setl' || v === 'setr') { M.set = v === 'setl' ? 'l' : 'r'; setPrep(M.set); } else pgPrep(v);
    }
    e.preventDefault(); const n = nowMs(); M.vx = .6 * M.vx + .4 * (t.clientX - M.px) / Math.max(1, n - M.pt); M.px = t.clientX; M.pt = n;
    M.dx = dx; if (M.clr) { $('#grid').style.transform = `translateX(${Math.min(160, Math.max(0, dx - 8) * .45)}px)`; return; }
    if (M.set) { setDrag((M.set === 'l' ? 1 : -1) * (dx - Math.sign(dx) * 8)); return; }
    pgMove(dx - Math.sign(dx) * 8);
  }, { passive: false });
  const mEnd = ok => {
    if (!M || !M.on) { M = null; return; }
    if (M.clr) { const m = M, g = $('#grid'); M = null; g.style.transition = EASE; g.style.transform = ''; if (ok && (m.dx > 100 || m.vx > .5)) clearSearch(false); setTimeout(() => { g.style.transition = ''; }, 320); return; }
    if (M.set) { const m = M, p = SP.W && Math.max(0, (m.set === 'l' ? 1 : -1) * (m.dx || 0)) / SP.W, fast = (m.set === 'l' ? 1 : -1) * m.vx > .4; M = null; setSettle(m.set, ok && (p > .35 || (fast && p > .04))); return; }
    const prog = PG.p / PG.W, fast = -M.vx * PG.s > .4; M = null; pgEnd(ok && (prog > .35 || (fast && prog > .04))); };
  document.addEventListener('touchend', () => mEnd(true), { passive: true });
  document.addEventListener('touchcancel', () => mEnd(false), { passive: true });
}

{   // press and hold a tile: peek card with Open / Share / Copy link
  const g = $('#grid'); let pt = null, tm = 0;
  const link = r => `https://www.reddit.com/comments/${r.mg && r.mg[0] ? r.mg[0].id : r.id}/`;
  const copyLink = u => { try { navigator.clipboard.writeText(u).then(() => toast('Link copied'), () => toast('Could not copy the link')); } catch (e) { toast('Could not copy the link'); } };
  const closePeek = () => { $('#peek').hidden = true; $('#peek').innerHTML = ''; PEEK = false; };
  const open = id => {
    const r = BYID.get(id); if (!r) return; const v = V(r);
    $('#peek').innerHTML = `<div class="pk" data-pk="open"><div class="pkm" style="aspect-ratio:${cropRatio(r)}"><div class="pks">${v.map(q => `<div class="pk1">${q.u ? imgTag(q, true) : bangHtml}${q.rv ? vidTag(q) : ''}</div>`).join('')}</div>${v.length > 1 ? `<span class="cpill">1/${v.length}</span>` : ''}</div><div class="pkt">${esc(r.t)}</div><div class="pkx">${metaHtml(r)}</div></div>`;
    $('#peek').dataset.id = id; $('#peek').hidden = false; PEEK = true;
    { const sc = $('#peek .pks'), cp = $('#peek .cpill'); if (sc && cp) sc.addEventListener('scroll', () => { cp.textContent = `${Math.round(sc.scrollLeft / (sc.clientWidth || 1)) + 1}/${v.length}`; }, { passive: true }); }
  };
  g.addEventListener('touchstart', e => { clearTimeout(tm); pt = null; const tl = e.target.closest('.tile'); if (!tl || e.touches.length !== 1) return; const t = e.touches[0]; pt = { x: t.clientX, y: t.clientY }; tm = setTimeout(() => { tm = 0; open(tl.dataset.id); }, 420); }, { passive: true });
  g.addEventListener('touchmove', e => { if (PEEK) { e.preventDefault(); return; } if (!pt) return; const t = e.touches[0]; if (Math.hypot(t.clientX - pt.x, t.clientY - pt.y) > 9) { clearTimeout(tm); tm = 0; pt = null; } }, { passive: false });
  const done = () => { clearTimeout(tm); tm = 0; pt = null; if (PEEK) ignoreClick = nowMs() + 500; };
  g.addEventListener('touchend', done, { passive: true }); g.addEventListener('touchcancel', done, { passive: true });
  g.addEventListener('contextmenu', e => e.preventDefault());
  $('#peek').addEventListener('click', e => {
    if (nowMs() < ignoreClick) return; const b = e.target.closest('[data-pk]'), id = $('#peek').dataset.id, r = BYID.get(id);
    if (b && r) { const k = b.dataset.pk; closePeek(); if (k === 'open') openPost(id); else if (k === 'share' && navigator.share) navigator.share({ title: r.t, url: link(r) }).catch(() => {}); else copyLink(link(r)); }
    else if (e.target.id === 'peek') closePeek();
  });
}


{   // hold an image in the viewer: our own small menu (Save to Photos, Copy) instead of the system one
  const s = $('#vslides'), m = $('#imenu'); let tm = 0, p0 = null, src = '';
  const stop = () => { clearTimeout(tm); tm = 0; p0 = null; };
  const close = () => { m.hidden = true; m.innerHTML = ''; };
  const blobOf = async () => { const r = await fetch(src, { mode: 'cors' }); if (!r.ok) throw 0; return r.blob(); };
  const toPng = async b => { if (b.type === 'image/png') return b; const bm = await createImageBitmap(b), c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0); return new Promise(r => c.toBlob(r, 'image/png')); };
  const open = (x, y) => {
    const sl = s.children[VW && VW.idx], im = sl && sl.querySelector('img.mi'); if (!im) return; src = im.currentSrc || im.src;
    m.innerHTML = '<div class="im"><button data-im="save">Save to Photos</button><button data-im="copy">Copy</button></div>'; m.hidden = false;
    const b = m.firstChild; b.style.left = Math.max(12, Math.min(innerWidth - 222, x - 105)) + 'px'; b.style.top = Math.max(70, Math.min(innerHeight - 130, y - 130)) + 'px';
  };
  s.addEventListener('touchstart', e => { stop(); if (!VW || VW.sheet || e.touches.length !== 1) return; const t = e.touches[0]; p0 = { x: t.clientX, y: t.clientY }; tm = setTimeout(() => { tm = 0; const q = p0; if (q) open(q.x, q.y); }, 480); }, { passive: true });
  s.addEventListener('touchmove', e => { if (!p0) return; const t = e.touches[0]; if (e.touches.length > 1 || Math.hypot(t.clientX - p0.x, t.clientY - p0.y) > 9) stop(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => s.addEventListener(n, () => { stop(); if (!m.hidden) ignoreClick = nowMs() + 500; }, { passive: true }));
  m.addEventListener('click', async e => {
    if (nowMs() < ignoreClick) return; const b = e.target.closest('[data-im]'); close(); if (!b) return;
    try {
      if (b.dataset.im === 'save') {
        const bl = await blobOf(), f = new File([bl], 'image.' + (/png/.test(bl.type) ? 'png' : /gif/.test(bl.type) ? 'gif' : /webp/.test(bl.type) ? 'webp' : 'jpg'), { type: bl.type });
        if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else throw 0;   // the share sheet has "Save Image"
      } else { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobOf().then(toPng) })]); toast('Image copied'); }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (b.dataset.im === 'save') { window.open(src, '_blank'); toast('Opened the image: hold it there to save', 4000); }
      else { try { await navigator.clipboard.writeText(src); toast('Could not copy the picture; copied its link'); } catch (e2) { toast('Could not copy'); } }
    }
  });
}


{   // sound for Reddit videos: the audio is a separate file, played in step with the (silent) picture
  const A = new Audio(), btn = $('#vsnd'), names = ['CMAF_AUDIO_128.mp4', 'CMAF_AUDIO_64.mp4', 'DASH_AUDIO_128.mp4', 'DASH_audio.mp4'];
  A.preload = 'auto'; A.setAttribute('playsinline', '');
  let on = lsGet('vsnd', '1') !== '0', cv = null, base = '', ni = 0, dead = false, blocked = false;
  const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>', ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  const paint = () => { btn.innerHTML = on && !blocked ? ICON_ON : ICON_OFF; };
  const unlock = () => { document.removeEventListener('touchend', unlock, true); A.muted = true; A.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = A.play(); if (p && p.catch) p.catch(() => {}); };
  document.addEventListener('touchend', unlock, { once: true, capture: true, passive: true });   // iOS only allows sound after a touch: unlock the player on the first one
  A.onerror = () => { if (cv && ++ni < names.length) A.src = base + names[ni]; else { dead = true; btn.hidden = true; } };
  const stop = () => { A.pause(); };
  const grab = v => {
    cv = v; stop(); dead = false; blocked = false; ni = 0; A.muted = false;
    const m = v && /^(https:\/\/v\.redd\.it\/\w+\/)/.exec(v.getAttribute('src') || ''), x = v && curVidMeta(v);
    if (!m || (x && x.na)) { cv = null; return; }
    base = m[1]; A.src = base + names[0]; paint();
  };
  const curVidMeta = v => (VW && VW.ims && VW.ims[VW.idx]) || null;
  btn.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  btn.addEventListener('click', e => { e.stopPropagation(); ignoreClick = nowMs() + 300; if (blocked) { blocked = false; on = true; A.muted = false; const p = A.play(); if (p && p.catch) p.catch(() => { blocked = true; }); } else on = !on; lsSet('vsnd', on ? '1' : '0'); paint(); haptic(); tick(); });
  function tick() {
    const v = VW && $('#vslides').children[VW.idx] ? $('#vslides').children[VW.idx].querySelector('video') : null;
    if (v !== cv) grab(v);
    btn.hidden = !cv || dead;
    if (!cv || dead) return;
    if (!on || v.paused || document.hidden) { if (!A.paused) A.pause(); return; }
    if (Math.abs(A.currentTime - v.currentTime) > .3) { try { A.currentTime = v.currentTime; } catch (e) {} }
    if (A.paused && A.readyState >= 2 && !blocked) { A.muted = false; const p = A.play(); if (p && p.catch) p.catch(() => { blocked = true; paint(); }); }
  }
  setInterval(tick, 120);
  document.addEventListener('visibilitychange', () => { if (document.hidden) A.pause(); });
}

{   // a scrub bar for the Reddit preview video in the viewer
  const bar = $('#vscr'), fill = bar.firstElementChild; let drag = null;
  const vid = () => VW && $('#vslides').children[VW.idx] ? $('#vslides').children[VW.idx].querySelector('video') : null;
  setInterval(() => { const v = vid(), on = !!v && !VW.sheet; bar.hidden = !on; $('#vw').classList.toggle('hv', on); if (on && !drag && v.duration) fill.style.width = (v.currentTime / v.duration * 100) + '%'; }, 90);
  const seek = x => { const v = drag.v, b = bar.getBoundingClientRect(), f = Math.max(0, Math.min(1, (x - b.left) / b.width)); if (v.duration) { v.currentTime = f * v.duration; fill.style.width = f * 100 + '%'; } };
  bar.addEventListener('touchstart', e => { const v = vid(); if (!v || e.touches.length !== 1) return; e.stopPropagation(); drag = { v, was: !v.paused }; v.pause(); bar.classList.add('dn'); seek(e.touches[0].clientX); }, { passive: true });
  bar.addEventListener('touchmove', e => { if (drag) { e.stopPropagation(); e.preventDefault(); seek(e.touches[0].clientX); } }, { passive: false });
  const end = () => { if (!drag) return; const d = drag; drag = null; bar.classList.remove('dn'); if (d.was) { const p = d.v.play(); if (p && p.catch) p.catch(() => {}); } ignoreClick = nowMs() + 300; };
  bar.addEventListener('touchend', end, { passive: true }); bar.addEventListener('touchcancel', end, { passive: true });
}

{   // the jump button acts on touch-down, wherever iOS reports the touch, so it works while the page is still gliding
  const b = $('#up');
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || !b.classList.contains('on')) return; const t = e.touches[0], r = b.getBoundingClientRect(), m = 23;
    if (t.clientX < r.left - m || t.clientX > r.right + m || t.clientY < r.top - m || t.clientY > r.bottom + m) return;
    ignoreClick = nowMs() + 500; b.classList.add('pr'); setTimeout(() => b.classList.remove('pr'), 160); haptic();
    if (JUMP) doJump(); else window.scrollTo({ top: 0, behavior: 'smooth' });
  }, { passive: true, capture: true });   // passive: the button has touch-action:none, so the page never waits for this handler
}

/* ---------- settings: the third page of the swipe carousel (left of the gallery, right of the single column) ---------- */
let imgCache = lsGet('imgc', '0') === '1', SET = null, SP = null, dockOn = lsGet('dock', '1') !== '0';
function applyDock() { document.body.classList.toggle('nodock', !dockOn); document.body.classList.toggle('swap', dockOn); if (typeof updUp === 'function') updUp(); }
applyDock();
{
  const el = $('#setp'), app = $('#app'), sgn = side => side === 'l' ? -1 : 1;
  const pos = (side, p, W) => { el.style.transform = `translateX(${sgn(side) * (W - p)}px)`; app.style.transform = p ? `translateX(${-sgn(side) * p * .3}px)` : ''; };
  window.setPrep = side => { hdrShow(); renderSettings(); el.scrollTop = 0; el.style.transition = app.style.transition = 'none'; el.style.visibility = 'visible'; SP = { side, W: window.innerWidth }; pos(side, 0, SP.W); };
  window.setDrag = p => pos(SP.side, Math.max(0, Math.min(SP.W, p)), SP.W);
  window.setSettle = (side, open) => {
    const W = window.innerWidth; el.style.transition = app.style.transition = EASE; el.style.transform = open ? 'translateX(0)' : `translateX(${sgn(side) * W}px)`; app.style.transform = open ? `translateX(${-sgn(side) * W * .3}px)` : '';
    setTimeout(() => { el.style.transition = app.style.transition = ''; app.style.transform = ''; SP = null; if (open) { SET = { side }; el.setAttribute('aria-hidden', 'false'); } else { SET = null; el.style.visibility = 'hidden'; el.setAttribute('aria-hidden', 'true'); } }, 340);
  };
  $('#setback').onclick = () => { if (SET) { SP = { side: SET.side, W: window.innerWidth }; setSettle(SET.side, false); } };
  let c = null;   // swipe the settings page back the way it came
  el.addEventListener('touchstart', e => { c = SET && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false, px: e.touches[0].clientX, pt: nowMs(), vx: 0, d: 0 } : null; }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!c || !SET) return; const t = e.touches[0], dx = t.clientX - c.x, dy = t.clientY - c.y, s = sgn(SET.side), cd = dx * s;   // closing means moving towards the side it came from
    if (!c.on) { const a = axisOf(dx, dy); if (!a) return; if (a === 'v' || cd <= 0) { c = null; return; } c.on = true; SP = { side: SET.side, W: window.innerWidth }; el.style.transition = app.style.transition = 'none'; }
    e.preventDefault(); const n = nowMs(); c.vx = .6 * c.vx + .4 * (t.clientX - c.px) / Math.max(1, n - c.pt); c.px = t.clientX; c.pt = n; c.d = Math.max(0, cd - 8);
    pos(SET.side, Math.max(0, SP.W - c.d), SP.W);
  }, { passive: false });
  const end = ok => { if (!c || !c.on) { c = null; return; } const q = c, side = SET.side; c = null; const fast = q.vx * sgn(side) > .4; setSettle(side, !(ok && (q.d / window.innerWidth > .35 || (fast && q.d > 12)))); };
  el.addEventListener('touchend', () => end(true), { passive: true }); el.addEventListener('touchcancel', () => end(false), { passive: true });
}

{   // nothing touched for 5 s: header, tab bar and jump button slide to their edges
  let lt = nowMs();
  const wake = () => { lt = nowMs(); if (idleOn) { idleOn = false; applyChrome(); } };
  ['touchstart', 'touchmove', 'touchend', 'pointerdown'].forEach(n => document.addEventListener(n, wake, { passive: true, capture: true }));
  window.addEventListener('scroll', () => { lt = nowMs(); }, { passive: true });
  setInterval(() => {
    const idle = swapMode() && nowMs() - lt > 5000 && !curPost && !VW && !SET && !SP && !PG && $('#sheetwrap').hidden && $('#sug').hidden && !PEEK && !$('#hrow').classList.contains('sf') && !$('#app').hidden;
    if (idle !== idleOn) { idleOn = idle; applyChrome(); }
  }, 400);
}
/* ---------- feedback: a small pop and, where iOS allows it, a tap ---------- */
const haptic = (() => { let lab; return () => { try {
  if (!lab) { const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.id = 'hpt'; lab = document.createElement('label'); lab.htmlFor = 'hpt'; const st = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; i.style.cssText = st; lab.style.cssText = st; document.body.append(i, lab); }
  lab.click(); if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} }; })();
const pop = el => { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); haptic(); };
/* ---------- bottom dock: settings | gallery | single ---------- */
{
  const d = $('#dock');
  function go(t) {
    if (PG || SP) return; const cur = SET ? 'set' : view;
    if (t === cur) { if (t === 'set') $('#setp').scrollTo({ top: 0, behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (t === 'set') { const side = view === 'grid' ? 'l' : 'r'; setPrep(side); void $('#setp').offsetWidth; setSettle(side, true); return; }
    if (cur === 'set') { const side = SET.side; if (t !== view) switchView(t, false); SP = { side, W: window.innerWidth }; setSettle(side, false); return; }
    if (!LIST.length) return; pgPrep(t); void PG.inc.offsetWidth; pgEnd(true);
  }
  d.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { pop(b.querySelector('svg')); go(b.dataset.go); } });
  setInterval(() => {
    const off = curPost || VW || !$('#sheetwrap').hidden || PEEK || !$('#sug').hidden || $('#hrow').classList.contains('sf') || !$('#imenu').hidden || $('#app').hidden || !dockOn;
    d.classList.toggle('off', !!off); const cur = SET ? 'set' : view; d.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.go === cur));
  }, 120);
}

/* ---------- remember where you were ---------- */
function saveSt() {
  if ($('#app').hidden || !LIST.length || PG) return;
  try { const top = LIST[topIdx(view)]; lsSet('state', JSON.stringify({ c: chips, v: view, s: sortBy, id: top && top.id })); } catch (e) {}
}
function restoreTo(id) {
  const i = LIST.findIndex(r => r.id === id); if (i < 1) return; const v = view;
  while (SH[v] <= i && SH[v] < LIST.length) more(v);
  const el = hostOf(v).querySelector(`[data-i="${i}"]`); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - $('#hdr').offsetHeight - (v === 'grid' ? 2 : 0));
}
{ let st = 0; const sv = () => { clearTimeout(st); st = setTimeout(saveSt, 700); }; window.addEventListener('scroll', sv, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) saveSt(); }); window.addEventListener('pagehide', saveSt); }

document.addEventListener('click', e => {
  const t = e.target;
  if (nowMs() < ignoreClick) { e.preventDefault(); return; }
  if (t.closest('#up')) { if (JUMP) doJump(); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (t.closest('#vx')) { viewerBack(); return; }
  if (t.closest('#vcb')) { openSheet(); return; }
  if (VW && t.closest('#vslides')) {
    if (VW.sheet) { closeSheet(); return; }
    const n = nowMs(); clearTimeout(VW.tt);
    if (n - (VW.lt || 0) < 300) { VW.lt = 0; zoomToggle(e.clientX, e.clientY); return; }
    VW.lt = n; VW.tt = setTimeout(() => { if (VW) $('#vw').classList.toggle('ui0'); }, 270); return;
  }
  const card = t.closest('.tile, .fc');
  if (card && !t.closest('#post, #vw')) {
    const fm = t.closest('.fm');
    if (fm && card.classList.contains('fc')) { const s = fm.querySelector('.slides'); openViewer(card.dataset.id, Math.round(s.scrollLeft / (s.clientWidth || 1))); }
    else { openPost(card.dataset.id); const k = +card.dataset.k; if (k > 0) setTimeout(() => { const ps = $('#pslides'); if (ps) { ps.style.scrollBehavior = 'auto'; ps.scrollLeft = k * ps.clientWidth; updCar(ps); } }, 30); }
    return;
  }
  const sm = t.closest('[data-sm]');
  if (sm) {   // Preview <-> RedGifs, both ways
    const sl = sm.closest('.sl'), rg = sm.dataset.sm === 'r', f = sl.querySelector('iframe');
    sl.querySelectorAll('[data-sm]').forEach(b => b.classList.toggle('on', b === sm));
    if (rg && !f) { sl.classList.add('rgon'); sl.insertAdjacentHTML('afterbegin', `<iframe src="https://www.redgifs.com/ifr/${esc(sm.dataset.rg)}" allow="fullscreen; autoplay" allowfullscreen></iframe><div class="rgedge"></div>`); }
    else if (!rg) { if (f) f.remove(); const ed = sl.querySelector('.rgedge'); if (ed) ed.remove(); sl.classList.remove('rgon'); }
    return;
  }
  const pic = t.closest('#pslides .sl'); if (pic && t.closest('img.mi, .bang, video.mv') && curPost) { openViewer(curPost.id, [...pic.parentElement.children].indexOf(pic)); return; }
  const fk = t.closest('[data-fk]'); if (fk && t.closest('#post')) { const it = { k: fk.dataset.fk, v: fk.dataset.fv }; closePost(); setTimeout(() => { chips = []; addChip(it); }, 120); return; }
  const cx = t.closest('.cexp'); if (cx) { e.preventDefault(); const host = cx.closest('.cwrap'), col = cx.textContent === 'Collapse all'; host.querySelectorAll('.cl>.cm').forEach(c => c.classList.toggle('col', col)); cx.textContent = col ? 'Expand all' : 'Collapse all'; return; }
  const mo = t.closest('.more'); if (mo) { moreC(mo.closest('.cwrap')); return; }
  const tl = t.closest('.tl'); if (tl) { tl.closest('.ck').parentElement.classList.toggle('col'); return; }
  const hd = t.closest('.cmh'); if (hd && !t.closest('a')) { hd.parentElement.classList.toggle('col'); return; }
  const cb = t.closest('.cmb'); if (cb && !t.closest('a') && !String(window.getSelection()).length) cb.parentElement.classList.toggle('col');
});

/* ---------- menu ---------- */
const MI = (() => { const w = d => `<span class="ri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`; return {
  fav: w('<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>'),
  exp: w('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  noimg: w('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/>'),
  web: w('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>'),
  cake: w('<path d="M4 21v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6z"/><path d="M4 17c2 1.5 3.5 1.5 5 0s3-1.5 5 0 3.5 1.5 6 0"/><path d="M12 13V9M12 6.2c.7-.8 1.2-1.5 0-3-1.2 1.5-.7 2.2 0 3z"/>'),
  file: w('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>'),
  dock: w('<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="8" cy="12" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="16" cy="12" r=".6"/>'),
  hand: w('<path d="M12 19V6M7 11l5-5 5 5"/><path d="M4 21h4M16 21h4"/>'),
  redo: w('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>') }; })();
function openMenu() {
  $('#shs').innerHTML = `<h3>Sort by</h3>` + SORTS.map(([k, l]) => `<button class="row" data-sort="${k}"><span class="ck2">${sortBy === k ? '✓' : ''}</span><span class="l">${l}</span></button>`).join('')
    + (view === 'grid' ? `<button class="row xr${EXP ? ' on' : ''}" data-xexp aria-pressed="${EXP}">${MI.exp}<span class="l">Explode View</span></button>` : '');
  const sh = $('#sheet'); sh.style.transition = 'none'; sh.style.transform = ''; $('#sheetbg').style.opacity = ''; $('#shs').scrollTop = 0;
  $('#sheetwrap').hidden = false;
}
function renderSettings() {
  const sw = on => `<span class="sw${on ? ' on' : ''}"></span>`;
  $('#setc').innerHTML = `<h3>Appearance</h3><button class="row" data-tog="dock">${MI.dock}<span class="l">${dockOn ? 'Hide' : 'Show'} tab bar</span>${sw(dockOn)}</button>`
    + (dockOn ? '' : `<div class="note">Without the tab bar the jump button stays at the bottom centre.</div>`)
    + `<button class="row" data-tog="noimg">${MI.noimg}<span class="l">Posts without images</span>${sw(showNoImg)}</button>`
    + `<button class="row" data-tog="web">${MI.web}<span class="l">Show web-only posts</span>${sw(showWeb)}</button>`
    + `<div class="note">Off hides posts whose images all show “View on web”. If some images load, the post stays and only the broken ones are skipped.</div>`
    + `<button class="row" data-tog="imgc">${MI.web}<span class="l">Keep viewed images offline</span>${sw(imgCache)}</button><div class="note">Off by default. The app itself always opens without a connection and your posts are stored on this phone. Turning this on also saves pictures as you view them (up to 900), which can slow scrolling a little.</div>`
    + `<button class="row" data-tog="ages">${MI.cake}<span class="l">Ages and birthdays</span>${sw(agesOn)}</button>`
    + `<h3>File Management</h3><div class="note">${KV ? `${POSTS.length.toLocaleString()} posts loaded ${new Date(KV.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</div><label class="row" for="file2">${MI.file}<span class="l">Load Save</span></label>`
    + `<button class="row" data-act="resetbad">${MI.redo}<span class="l">Forget failed images <span class="mu">(${BAD.size.toLocaleString()})</span></span></button><div class="note ver">Version ${VER} · ${PUB}</div>`;
}
$('#mb').onclick = openMenu;
$('#sheetbg').onclick = () => { $('#sheetwrap').hidden = true; };
{   // swipe the filter panel down to close: from the grey bar always, from the rows only when they are scrolled to the top
  const sh = $('#sheet'), sc = $('#shs'), bg = $('#sheetbg'); let d = null;
  sh.addEventListener('touchstart', e => { if (e.touches.length !== 1) { d = null; return; } const t = e.touches[0]; d = { x: t.clientX, y: t.clientY, on: false, bar: !!e.target.closest('#shg'), py: t.clientY, pt: nowMs(), vy: 0, dy: 0 }; }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (!d) return; const t = e.touches[0], dy = t.clientY - d.y, dx = t.clientX - d.x;
    if (!d.on) { const a = axisOf(dx, dy); if (!a) return; if (a === 'h' || !(d.bar || (dy > 0 && sc.scrollTop <= 0))) { d = null; return; } d.on = true; sh.style.transition = 'none'; }
    e.preventDefault(); const n = nowMs(); d.vy = .6 * d.vy + .4 * (t.clientY - d.py) / Math.max(1, n - d.pt); d.py = t.clientY; d.pt = n; d.dy = Math.max(0, dy);
    sh.style.transform = `translateY(${d.dy}px)`; bg.style.opacity = Math.max(0, 1 - d.dy / (sh.offsetHeight || 400));
  }, { passive: false });
  const end = ok => {
    if (!d || !d.on) { d = null; return; } const q = d; d = null;
    if (ok && (q.dy > 110 || q.vy > .55)) { sh.style.transition = 'transform .26s cubic-bezier(.32,.72,0,1)'; bg.style.transition = 'opacity .26s'; sh.style.transform = 'translateY(100%)'; bg.style.opacity = 0; setTimeout(() => { $('#sheetwrap').hidden = true; sh.style.transition = 'none'; sh.style.transform = ''; bg.style.transition = ''; bg.style.opacity = ''; }, 270); }
    else { sh.style.transition = 'transform .32s cubic-bezier(.25,1.025,.4,1)'; bg.style.transition = 'opacity .2s'; sh.style.transform = ''; bg.style.opacity = ''; setTimeout(() => { bg.style.transition = ''; }, 330); }
  };
  sh.addEventListener('touchend', () => end(true), { passive: true }); sh.addEventListener('touchcancel', () => end(false), { passive: true });
}
const menuClick = e => {
  if (e.target.closest('[data-xexp]')) { toggleExp(); return; }
  const s = e.target.closest('[data-sort]'); if (s) { sortBy = s.dataset.sort; lsSet('sort', sortBy); $('#sheetwrap').hidden = true; recompute(); return; }
  if (e.target.closest('[data-act="resetbad"]')) { BAD.clear(); lsSet('bad', '[]'); toast('Failed images forgotten'); recompute(); renderSettings(); return; }
  const t = e.target.closest('[data-tog]'); if (t) {
    const swEl = t.querySelector('.sw'); if (swEl) { swEl.classList.toggle('on'); pop(swEl); }
    if (t.dataset.tog === 'noimg') { showNoImg = !showNoImg; lsSet('noimg', showNoImg ? '1' : '0'); recompute(); }
    else if (t.dataset.tog === 'web') { showWeb = !showWeb; lsSet('web', showWeb ? '1' : '0'); recompute(); }
    else if (t.dataset.tog === 'dock') { dockOn = !dockOn; lsSet('dock', dockOn ? '1' : '0'); applyDock(); }
    else if (t.dataset.tog === 'imgc') { imgCache = !imgCache; lsSet('imgc', imgCache ? '1' : '0'); try { navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({ img: imgCache })); } catch (e) {} }
    else { agesOn = !agesOn; lsSet('ages', agesOn ? '1' : '0'); }
    setTimeout(renderSettings, 240);
  }
};
$('#sheet').addEventListener('click', menuClick); $('#setp').addEventListener('click', menuClick);


/* ---------- start-up and import ---------- */
function setData(lite, kv) {
  POSTS = lite; BYID = new Map(POSTS.map(r => [r.id, r])); KV = kv; PM = (kv && kv.people) || {}; RULES = (kv && kv.rules) || []; buildIndex();
}
function showApp(restore) {
  $('#empty').hidden = true; $('#app').hidden = false; chips = []; applied = []; let st = null;
  if (restore) { try { st = JSON.parse(lsGet('state', 'null')); } catch (e) {} }
  if (st && Array.isArray(st.c) && st.c.every(c => c && c.k && typeof c.v === 'string')) chips = st.c;
  if (st && (st.v === 'grid' || st.v === 'feed')) view = st.v;
  applied = chips.map(c => ({ ...c })); renderChips(); setView(view);
  if (st && st.id && st.s === sortBy && sortBy !== 'random') restoreTo(st.id);
}
async function doImport(file) {
  if (!file) return;
  $('#sheetwrap').hidden = true;
  if ($('#app').hidden === false) { $('#app').hidden = true; $('#empty').hidden = false; }
  $('#prog').hidden = false; const bar = $('#prog .bar i'), pt = $('#progt');
  pt.textContent = 'Reading file…';
  try {
    const res = await importFile(file, (f, n) => { bar.style.width = Math.round(f * 100) + '%'; pt.textContent = `Reading… ${Math.round(f * 100)}% · ${n.toLocaleString()} posts`; });
    setData(res.lite, res.kv); $('#prog').hidden = true; showApp();
    toast(idb ? `${POSTS.length.toLocaleString()} posts loaded` : 'Loaded. This browser would not keep the data, so you will need to load it again next time.', 3500);
  } catch (e) {
    const why = 'Could not read that file: ' + (e instanceof SyntaxError ? 'That save is damaged or cut off.' : e && e.message ? e.message : e);
    pt.textContent = why; bar.style.width = '0';
    if (POSTS.length) { $('#prog').hidden = true; showApp(true); toast(why, 5000); }
  }
}
$('#file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; doImport(f); });
$('#file2').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; doImport(f); });
(async function init() {
  idb = await openDB();
  if (idb) { try { const [l, kv] = await Promise.all([idbAll('lite'), idbGet('kv', 'meta')]); if (l.length) { setData(l, kv); showApp(true); if (location.hash) history.replaceState(null, '', location.pathname + location.search); return; } } catch (e) {} }
  $('#empty').hidden = false;
})();

function askText(msg, value = '', ok = 'OK') {   // the in-app replacement for the browser's prompt box; '' when cancelled
  return new Promise(res => { const d = document.getElementById('cfdlg'), i = document.getElementById('cfin'); document.getElementById('cfmsg').textContent = msg; document.getElementById('cfyes').textContent = ok; i.hidden = false; i.value = value;
    const done = v => { d.onclose = null; i.onkeydown = null; d.close(); res(v); };
    document.getElementById('cfyes').onclick = () => done(i.value.trim()); document.getElementById('cfno').onclick = () => done(''); d.onclose = () => res('');
    i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); done(i.value.trim()); } }; d.showModal(); i.focus(); i.select(); });
}
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function askDlg(msg, ok = 'OK') {   // the in-app replacement for the browser's confirm box
  return new Promise(res => { const d = document.getElementById('cfdlg'); document.getElementById('cfmsg').textContent = msg; document.getElementById('cfyes').textContent = ok; document.getElementById('cfin').hidden = true; const done = v => { d.onclose = null; d.close(); res(v); };
    document.getElementById('cfyes').onclick = () => done(true); document.getElementById('cfno').onclick = () => done(false); d.onclose = () => res(false); d.showModal(); document.getElementById('cfno').focus(); });
}
function dbg(...a) { if (window.__avDebug) console.warn('[viewer]', ...a); }   // silent unless Debug is on (click the version line in Settings five times)
try { window.__avDebug = localStorage.getItem('avDebug') === '1'; } catch (e) { window.__avDebug = false; }
document.addEventListener('keydown', e => {   // Esc closes an open menu first and hands focus back to its button
  if (e.key !== 'Escape') return; const o = document.querySelector('details.menu[open]'); if (!o) return;
  e.preventDefault(); e.stopImmediatePropagation(); o.open = false; const sm = o.querySelector('summary'); if (sm) sm.focus();
}, true);
const nav = h => { if (location.hash !== h) history.pushState(null, '', h || location.pathname + location.search); };
const AS = 'https://arctic-shift.photon-reddit.com/api/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const statusMem = { saved: '', ranked: '' };   // each view keeps its own status line
const AS_DOWN = 'Arctic Shift isn’t responding. Try again later.';
const ST_KEEP = /posts? scanned|posts? match(es)?\.$/;   // a standing summary: comes back after a passing message
const ST_DONE = /^(Purged|Purge cancelled|No deleted|Saved (?!.*Move it)|Save cancelled|Loaded|Undone|Image order|Comments restored|Debug|Post \w+ loaded|Images folder:|Bookmarked \d|No new|\d+ new comment|Saves folder:|Updated from Reddit|All images|This post’s images|Reddit link copied|Note saved|Note deleted|Age tag|Exported|Tag and people|Auto-backup saved|Stopped|Nothing new|Nothing to merge|No posts with images|\d+ not in)/;
const stKeep = {}, stTimer = {};
const status = (t, m) => {
  let cm; try { cm = mode; } catch (e) { cm = 'ranked'; } m = m || cm; t = String(t);
  if (t.includes(AS_DOWN)) t = AS_DOWN;
  const done = ST_DONE.test(t); if (ST_KEEP.test(t)) stKeep[m] = t; else if (!done) stKeep[m] = '';
  statusMem[m] = t; if (m === cm) $('#status').textContent = t;
  clearTimeout(stTimer[m]);
  if (done) stTimer[m] = setTimeout(() => { if (statusMem[m] !== t) return; statusMem[m] = stKeep[m] || ''; if (m === mode) $('#status').textContent = statusMem[m]; }, 6000);
};
const rstatus = t => status(t, 'ranked');
const CHV = '<svg class="chv" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor"><path d="M6 9l6 6 6-6"/></svg>';
const SG_ICO = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/></svg>';
const SAVE_ICO = '<svg class="ic" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3M7 21v-7h10v7"/></svg>';
const TRI12 = '<svg class="tri" viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2.6 2.6 12.8h5.7V21h7.4v-8.2h5.7z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
for (const [k, v] of [['chv', CHV], ['sg', SG_ICO], ['save', SAVE_ICO]]) document.querySelectorAll(`[data-i="${k}"]`).forEach(e => { e.outerHTML = v; });
const fmtD = d => isNaN(d) ? '' : `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;   // 30 Nov 2026
const fmt = u => fmtD(new Date(u * 1000));
function parseDate(t) {   // 30/11/2026, 30/11/26, 30-11-2026, 30.11.26, 30 Nov 2026, 2026-11-30  ->  "2026-11-30" (or '' if it is not a real date)
  t = String(t || '').trim(); let d, mo, y, m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = /^(\d{1,2})[\/\-.\s]+(\d{1,2})[\/\-.\s]+(\d{2}|\d{4})$/.exec(t))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (m[3].length === 2) y += y <= new Date().getFullYear() % 100 ? 2000 : 1900; }
  else if ((m = /^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{2}|\d{4})$/.exec(t))) { d = +m[1]; mo = MON.findIndex(x => m[2].toLowerCase().startsWith(x.toLowerCase())) + 1; y = +m[3]; if (m[3].length === 2) y += y <= new Date().getFullYear() % 100 ? 2000 : 1900; }
  else if ((m = /^(\d{2})(\d{2})(\d{2}|\d{4})$/.exec(t))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (m[3].length === 2) y += y <= new Date().getFullYear() % 100 ? 2000 : 1900; }   // 240721 = 24/07/2021
  else return '';
  const dt = new Date(y, mo - 1, d); return mo >= 1 && dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? isoOf(dt) : '';
}
const SV_CAKE = '<svg class="ic" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6M3 21h18"/><path d="M4 17c2 1.5 4 1.5 6 0s4-1.5 6 0 2 1 4 0"/><path d="M12 13V9"/><path d="M12 3c1 1.3 1.4 2 0 3.2C10.6 5 11 4.3 12 3z"/></svg>';
const SV_CAL = '<svg class="ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
function dateField(host, onchange, opts) {   // opts.unk: also accepts ? or "unknown"   // a text box that understands typed dates, plus a calendar drop-down
  host.className = 'dfield';
  host.innerHTML = `<input type="text" class="dft" ${opts && opts.unk ? 'placeholder="30/11/2026 or ? if unknown"' : 'placeholder="e.g. 30/11/2026"'} autocomplete="off"><button type="button" class="dfb sec" title="Pick from a calendar" tabindex="-1">${SV_CAL}</button><input type="date" class="dfd" tabindex="-1" aria-hidden="true">`;
  const tx = host.querySelector('.dft'), cal = host.querySelector('.dfd'), btn = host.querySelector('.dfb'); let iso = '';
  const show = () => { tx.value = iso ? isoFmt(iso) : ''; cal.value = iso === '?' ? '' : iso; tx.classList.remove('bad'); };
  const commit = () => { const v = tx.value.trim(); if (!v) { if (iso) { iso = ''; onchange && onchange(''); } show(); return; } const n = opts && opts.unk && /^(\?+|unknown)$/i.test(v) ? '?' : parseDate(v); if (!n) { tx.classList.add('bad'); return; } if (n !== iso) { iso = n; onchange && onchange(n); } show(); };
  tx.addEventListener('change', commit); tx.addEventListener('blur', commit);
  tx.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commit(); tx.blur(); } });
  cal.addEventListener('change', () => { iso = cal.value; onchange && onchange(iso); show(); });
  btn.addEventListener('click', () => { try { cal.showPicker(); } catch (e) { cal.focus(); cal.click(); } });
  return { get: () => iso, set: v => { iso = v || ''; show(); }, input: tx };
}
let pmeta = (() => { try { return JSON.parse(localStorage.getItem('peopleMeta') || 'null') || {}; } catch (e) { return {}; } })();   // birthdays: { "rachel": { b: "1995-06-12" } }
const savePmeta = () => setJ('peopleMeta', pmeta);
const bdayOf = n => (pmeta[String(n).toLowerCase()] || {}).b || '';
const slotRaw = (r, slot) => (r && r.idates && r.idates[slot]) || (r && r.pdate) || '';
const slotUnk = (r, slot) => slotRaw(r, slot) === '?';   // "?" typed as the date: unknown, so the poster's date is used and ages get a ?
const slotDate = (r, p, slot) => { const v = slotRaw(r, slot); return v && v !== '?' ? v : isoOf(new Date(p.created_utc * 1000)); };   // the date originally published: yours if you set one, else the poster's


/* ---------- polite, diagnostic fetch: at most 1 request per 1.5s ---------- */
let lastReq = 0;
const reachable = async url => { try { await fetch(url, { mode: 'no-cors' }); return true; } catch (e) { return false; } };
async function getJSON(url, tries = 4) {
  const host = new URL(url).host; let lastStatus = 0;
  for (let a = 0; a < tries; a++) {
    const gap = lastReq + 1500 - Date.now();
    if (gap > 0) await sleep(gap);
    lastReq = Date.now();
    let r = null;
    try { r = await fetch(url); } catch (e) {
      if (!(await reachable(url))) throw new Error(host.includes('arctic-shift') && navigator.onLine !== false ? AS_DOWN : `cannot reach ${host} at all. Check internet, ad blocker/VPN/firewall, or whether the service is down`);
    }
    if (r && r.ok) { const j = await r.json(); return j.data || []; }
    lastStatus = r ? r.status : 0;
    if (r && r.status !== 429 && r.status < 500) throw new Error(`${host} returned ${r.status} ${(await r.text().catch(() => '')).slice(0, 120)}`);
    if (a === tries - 1) break;
    const secs = Math.min(60, Math.max(r ? +r.headers.get('X-RateLimit-Reset') || +r.headers.get('Retry-After') || 0 : 0, 5 * 2 ** a));
    const why = r ? `${host} returned ${r.status}` : `${host} replied but the browser blocked it (server timeout or rate limit)`;
    for (let t = secs; t > 0; t--) { status(`${why}. Retrying in ${t}s…`); await sleep(1000); }
    lastReq = Date.now();
  }
  if (host.includes('arctic-shift') && !(lastStatus === 429)) throw new Error(AS_DOWN);
  throw new Error(`${host} kept failing (timeouts or rate limiting). Wait a few minutes or use a smaller step`);
}

/* ---------- ranked scan (Arctic Shift only) ---------- */
let mode = 'ranked';
let selMode = false, autoSel = false, lastPick = -1, zoomV = 100, wallV = 40, wallOn = false, wallY = 0;
const picks = new Set(), gSel = new Set();   // gSel: images ticked in post view (Ctrl / Shift-click)
let galMode = 1, eqOn = true, viewMode = 'full', infOn = true, fq = 0, gq = 0, galManual = false, fullRatio = 0, nameCnt = null; const ratio = new Map();   // Match heights and Full view are the defaults
try { const e = localStorage.getItem('eqH2'), v = localStorage.getItem('wallView2'); if (e !== null) eqOn = e === '1'; if (v) viewMode = v === 'tidy' ? 'tidy' : 'full'; infOn = localStorage.getItem('infOn2') === '1'; fullRatio = +(localStorage.getItem('fullRatio2') || 0); } catch (e) { dbg(e); }
try { zoomV = +(localStorage.getItem('zoomV') ?? 100); wallV = +(localStorage.getItem('wallV') ?? 40); } catch (e) { dbg(e); }
const chk = id => selMode ? `<input type="checkbox" class="pk"${picks.has(id) ? ' checked' : ''}>` : '';
const redraw = () => mode === 'saved' ? renderSaved() : renderList();
let cur = { id: null, post: null, comments: null };
let st = { skip: new Set(), pool: new Map(), shown: 30, done: true, scanning: false, stop: false, err: false, sub: '', sel: null };
const full = new Map();
let wallOff = null, holdTok = 0, lastOpened = '', wallList = [], shufSeed = (Math.random() * 1e9) | 0;
const clone = o => JSON.parse(JSON.stringify(o));
const getJ = (k, d = []) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const setJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { dbg(e); } };
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SET_DEF = { autoVideo: true, hideMissing: true, tagAlias: {}, unkTag: 'Age Unknown', alwaysEq: true, ssSpeed: 4, ssAll: true, ssNext: true, ssLoop: true, ssShuf: false, ssFs: true, ssInfo: true, density: 'normal', backup: 'remind' };
let SET = { ...SET_DEF }; try { Object.assign(SET, JSON.parse(localStorage.getItem('avSettings') || '{}')); } catch (e) { dbg(e); }
const saveSet = () => { setJ('avSettings', SET); applySet(); };
const applySet = () => { document.body.classList.toggle('compact', SET.density === 'compact'); if (typeof layoutFull === 'function') layoutFull(); };
let ageRules = getJ('ageRules', []);   // your autotags: [{ name, kw: [{ w, m }], ex: [{ w, m }], from, to, off }]. m = inst | exact | conj. Every condition that is filled in must match
const saveRules = () => setJ('ageRules', ageRules);
let kwords = getJ('kwords', {});   // Autodetect keywords the user has changed: 'tag|beach' / 'person|alex doe' -> [{ w, m }]. No entry = the defaults
const saveKw = () => setJ('kwords', kwords);
let setSnap = null;   // what Settings held when it was opened; autotags are only applied to posts once it is saved
const unkName = () => String(SET.unkTag || 'Age Unknown').trim() || 'Age Unknown';
const hasUnk = r => !!r && (r.pdate === '?' || Object.values(r.idates || {}).includes('?'));
const isAgeTag = t => { const n = String(t).toLowerCase(); return n === 'video' || n === 'long comment' || n === unkName().toLowerCase() || ageRules.some(r => r.name.toLowerCase() === n); };   // yellow: any automatic tag
const peopleAt = (r, slot) => [...new Set([...((r.people || {})[slot] || []), ...((r.people || {})['*'] || [])])];
const ageOn = true;   // ages show for everyone with a birthday, unless hidden for that person (the cake button)
function ageText(p, slot) {   // "28 years old" for the people tagged in this image who have a birthday saved
  const r = saved.get(p.id); if (!ageOn || !r) return '';
  const on = slotDate(r, p, slot), a = peopleAt(r, slot).filter(n => !(pmeta[String(n).toLowerCase()] || {}).h).map(n => [n, ageAt(bdayOf(n), on)]).filter(x => x[1] != null);
  return a.map(([n, y]) => `<div class="gage"><b>${esc(String(n).trim().split(/\s+/)[0])} - ${y}${slotUnk(r, slot) ? '?' : ''}</b><span class="gbd">${SV_CAKE}${esc(isoFmt(bdayOf(n)))}</span></div>`).join('');   // "Rachel - 20" and her birthday, from the first name only
}
let ageBusy = false, ageT = 0;
const ageSyncSoon = (force, d = 60) => { clearTimeout(ageT); ageT = setTimeout(() => ageSync(null, force), d); };
/* ---------- autotags ----------
   r.atg: what autotags put on this post, "name|slot" ("*" = whole post; a trailing "|m" = you had typed it yourself, so it is never taken away)
   r.atx: what you removed by hand, "name|slot" or "name|" (everywhere): it stays removed until you press Restore */
const AT_L = s => String(s).toLowerCase();
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function wordForms(w) {   // cap -> caps, capped, capping; bake -> baking; party -> parties
  const f = [w, w + 's', w + 'es', w + 'ed', w + 'ing'];
  if (/e$/i.test(w)) f.push(w + 'd', w.slice(0, -1) + 'ing');
  if (/ie$/i.test(w)) f.push(w.slice(0, -2) + 'ying');
  if (/[^aeiou]y$/i.test(w)) f.push(w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied');
  if (/(^|[^aeiou])[aeiou][b-df-hj-np-tvz]$/i.test(w)) f.push(w + w.slice(-1) + 'ed', w + w.slice(-1) + 'ing');
  return [...new Set(f)];
}
function wordRe(k) {
  const w = String(k.w || '').trim().replace(/\s+/g, ' '); if (!w) return null;
  const alt = (k.m === 'conj' ? wordForms(w) : [w]).sort((a, b) => b.length - a.length).map(x => reEsc(x).replace(/ /g, '\\s+')).join('|');
  return new RegExp(k.m === 'inst' ? '(?:' + alt + ')' : '(?<![\\p{L}\\p{N}])(?:' + alt + ')(?![\\p{L}\\p{N}])', 'giu');
}
const atCom = new Map();   // comments per post, read once: { t: the text, n: longest comment }
async function atComments(ids) {
  const need = ids.filter(id => !atCom.has(id)); if (!need.length) return;
  const recs = new Map((await tx(['comments'], 'readonly', o => o.getAll())).map(x => [x.id, x.data]));
  need.forEach(id => {
    const o = { t: [], n: 0 }, walk = ns => (ns || []).forEach(x => { if (x && x.data) { if (x.data.author !== 'AutoModerator' && x.data.body != null) { const b = String(x.data.body); o.t.push(b); o.n = Math.max(o.n, b.length); } walk(x.data.replies?.data?.children); } });
    walk(recs.get(id)); atCom.set(id, { t: o.t.join('\n'), n: o.n });
  });
}
function kwHits(r, rule) {   // the words found, or null. Excluded words are blanked out first, so "White House" can be ignored while "white" still counts
  const p = r.post || {}; let parts = [p.title || '', p.selftext || '', (atCom.get(r.id) || {}).t || '', p.subreddit || ''];
  (rule.ex || []).forEach(k => { const re = wordRe(k); if (re) parts = parts.map(s => s.replace(re, ' \u0000 ')); });
  const found = [];
  (rule.kw || []).forEach(k => { const re = wordRe(k); if (re) parts.forEach(s => { const m = s.match(re); if (m) found.push(...m.slice(0, 20)); }); });
  return found.length ? found : null;
}
function ageHits(r, rule) {   // where a tagged person's age (on that image's date) falls inside the range: whole post and/or particular images
  const out = [], p = r.post; if (!p) return out;
  const ok = a => a != null && (rule.from == null || a >= rule.from) && (rule.to == null || a <= rule.to);
  const add = k => { if (!out.includes(k)) out.push(k); };
  Object.entries(r.people || {}).forEach(([k, ns]) => (ns || []).forEach(n => {
    const b = bdayOf(n); if (!b) return;
    if (k === '*') {
      if (ok(ageAt(b, slotDate(r, p, '*')))) add('*');
      else Object.keys(r.idates || {}).forEach(i => { if (!isNaN(+i) && ok(ageAt(b, slotDate(r, p, i)))) add(i); });   // an image with its own date
    } else if (!isNaN(+k) && ok(ageAt(b, slotDate(r, p, k)))) add(k);
  }));
  return out.includes('*') ? ['*'] : out;
}
const atHasKw = x => (x.kw || []).length > 0, atHasAge = x => x.from != null || x.to != null;
function ruleHits(r, x) {
  if (!r.post || (!atHasKw(x) && !atHasAge(x))) return [];
  if (atHasKw(x) && !kwHits(r, x)) return [];
  return atHasAge(x) ? ageHits(r, x) : ['*'];
}
const atRules = () => [
  { name: unkName(), hits: r => hasUnk(r) ? ['*'] : [] },
  { name: 'Video', off: SET.autoVideo === false, hits: r => r.post && isVid(r.post) ? ['*'] : [] },
  { name: 'Long Comment', off: SET.longTag === false, hits: r => (atCom.get(r.id) || {}).n > (+SET.longMin || 200) ? ['*'] : [] },
  ...ageRules.map(x => ({ name: x.name, off: x.off, hits: r => ruleHits(r, x) }))
];
function atLegacy(r, rules) {   // first time for a post from before 36.0: what the old rules had put there
  const atg = [], atx = [];
  const has = (name, k) => (k === '*' ? r.tags || [] : (r.itags || {})[k] || []).some(t => AT_L(t) === name);
  rules.forEach(x => {
    const n = AT_L(x.name);
    if (n === 'video') { if (r.vauto) has(n, '*') ? atg.push(n + '|*') : atx.push(n + '|'); return; }
    if (n === 'long comment') { if (r.lcOff || (r.lcAuto && !has(n, '*'))) atx.push(n + '|'); else if (r.lcAuto) atg.push(n + '|*'); return; }
    ['*', ...Object.keys(r.itags || {})].forEach(k => { if (has(n, k)) atg.push(n + '|' + k); });
  });
  return { atg, atx };
}
function atApply(r, rules, gone) {   // -> the post's tags, image tags and records after every autotag has had its say
  const old = r.atg ? { atg: r.atg, atx: r.atx || [] } : atLegacy(r, rules);
  let tags = [...(r.tags || [])]; const it = {}; Object.entries(r.itags || {}).forEach(([k, v]) => { it[k] = [...v]; });
  const au = new Set(old.atg), off = new Set(old.atx);
  const keysOf = n => [...au].filter(e => e.startsWith(n + '|')).map(e => { const a = e.split('|'); return { e, k: a[1], m: a[2] === 'm' }; });
  const has = (n, k) => (k === '*' ? tags : it[k] || []).some(t => AT_L(t) === n);
  const take = (n, k) => { if (k === '*') tags = tags.filter(t => AT_L(t) !== n); else if (it[k]) { it[k] = it[k].filter(t => AT_L(t) !== n); if (!it[k].length) delete it[k]; } };
  (gone || []).forEach(g => { const n = AT_L(g); if (rules.some(x => AT_L(x.name) === n)) return;   // a deleted autotag: take back only what it added
    keysOf(n).forEach(a => { if (!a.m) take(n, a.k); au.delete(a.e); }); [...off].forEach(e => { if (e.startsWith(n + '|')) off.delete(e); }); });
  rules.forEach(x => {
    if (x.off) return;
    const n = AT_L(x.name), hits = x.hits(r), prev = keysOf(n), any = () => has(n, '*') || Object.keys(it).some(k => has(n, k));
    if (any()) off.delete(n + '|');
    else if (prev.length && hits.length) { off.add(n + '|'); prev.forEach(a => au.delete(a.e)); }   // you took it off
    keysOf(n).forEach(a => { if (has(n, a.k)) off.delete(n + '|' + a.k); else { if (hits.includes(a.k) && !has(n, '*')) off.add(n + '|' + a.k); au.delete(a.e); } });
    hits.forEach(k => {
      if (off.has(n + '|') || off.has(n + '|' + k)) return;
      const mine = au.has(n + '|' + k) || au.has(n + '|' + k + '|m');
      if (!has(n, k)) { if (k === '*') tags.push(x.name); else (it[k] = it[k] || []).push(x.name); au.add(n + '|' + k); }
      else if (!mine) au.add(n + '|' + k + '|m');
    });
    keysOf(n).forEach(a => { if (!hits.includes(a.k)) { if (!a.m) take(n, a.k); au.delete(a.e); } });   // no longer matches
  });
  return { tags, itags: it, atg: [...au].sort(), atx: [...off].sort() };
}
const ageNorm = (t, i) => JSON.stringify([[...t].sort(), Object.keys(i).sort().map(k => [k, [...i[k]].sort()])]);
let atBusy = false, atAgain = null;
const atGone = new Set();
async function ageSync(extra, force) {   // bring every bookmarked post in line with the autotags, the birthdays and the dates
  (extra || []).forEach(n => atGone.add(n));
  if (setSnap) return;
  if (atBusy) { atAgain = atAgain || !!force; return; }
  atBusy = true;
  try {
    const list = [...saved.values()].filter(r => isBm(r) && r.post);
    await atComments(list.map(r => r.id));
    const rules = atRules(), gone = [...atGone]; atGone.clear();
    const tagged = new Map(), quiet = [];
    list.forEach(r => {
      const a = atApply(r, rules, gone);
      if (ageNorm(a.tags, a.itags) !== ageNorm(r.tags || [], r.itags || {})) tagged.set(r.id, a);
      else if (!r.atg || String(r.atg) !== String(a.atg) || String(r.atx || []) !== String(a.atx)) quiet.push(Object.assign(r, { atg: a.atg, atx: a.atx }));
    });
    if (quiet.length) await tx(['posts'], 'readwrite', s => quiet.forEach(r => s.put(r)));   // bookkeeping only: nothing you would need to save
    if (tagged.size) await setFlags([...tagged.keys()], r => tagged.get(r.id), null, true);
    if (tagged.size || force) afterMeta();
  } catch (e) { dbg(e); } finally { atBusy = false; if (atAgain !== null) { const f = atAgain; atAgain = null; ageSync(null, f); } }
}
const atSoon = () => ageSyncSoon(false, 300);
function afterMeta() { if (mode === 'saved') renderSaved(); if (cur.post && !wallOn) { const y = $('#gal').scrollTop; renderPost(cur.post); $('#gal').scrollTop = y; } }

/* ---------- added: unsaved-changes flag, last folder, tags / people helpers, search fields ---------- */
let dirty = false; try { dirty = localStorage.getItem('avDirty') === '1'; } catch (e) { dbg(e); }
let savedSnap = null; try { const j = localStorage.getItem('avSavedIds'); if (j) savedSnap = new Set(JSON.parse(j)); } catch (e) { dbg(e); }   // the bookmarked posts at the last save
const bmIdsNow = () => [...saved.values()].filter(isBm).map(r => r.id);
function snapNow() { savedSnap = new Set(bmIdsNow()); try { localStorage.setItem('avSavedIds', JSON.stringify([...savedSnap])); } catch (e) { dbg(e); } }
const BTN_SV = p => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">${p}</svg>`;
function updDirty() {
  const b = $('#exbtn'), m = $('#iesum');
  if (!savedSnap && saved.size) snapNow();   // first run with this feature: what is bookmarked now counts as saved
  const now = bmIdsNow(), prev = savedSnap ? savedSnap.size : 0, added = savedSnap ? now.filter(id => !savedSnap.has(id)).length : 0;
  const net = now.length - prev;
  const changed = dirty || net !== 0, ico = (p, dot) => `<span class="bic">${BTN_SV(p)}${dot ? '<span class="dd"></span>' : ''}</span>`;
  const im = $('#imbtn'); if (im) { let had = false; try { had = !!localStorage.getItem('avLastBackup'); } catch (e) { dbg(e); } im.innerHTML = ico('<path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 20h16"/>', !saved.size && had) + '<span>Load</span>'; }
  if (b) { b.innerHTML = ico('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 20h16"/>', changed) + `<span>${net ? `Save (<span class="newn">${net < 0 ? '-' + -net : '+' + net}</span>)` : dirty ? 'Save Edits' : 'Save'}</span>`; b.title = (dirty ? 'Unsaved changes. ' : '') + `${prev} post${prev === 1 ? '' : 's'} in your last save, ${added} new since.`; }
  if (m) m.innerHTML = SAVE_ICO + (changed ? '<span class="dd"></span>' : '');
}
const markDirty = () => { dirty = true; try { localStorage.setItem('avDirty', '1'); } catch (e) { dbg(e); } updDirty(); };
const clearDirty = () => { dirty = false; snapNow(); try { localStorage.removeItem('avDirty'); localStorage.setItem('avLastBackup', String(Date.now())); } catch (e) { dbg(e); } updDirty(); };
window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; return ''; } });
let lastFolder = ''; try { lastFolder = localStorage.getItem('lastFolder') || ''; } catch (e) { dbg(e); }
const setLastFolder = n => { lastFolder = n; try { localStorage.setItem('lastFolder', n); } catch (e) { dbg(e); } };
const addDay = d => { const t = new Date(d + 'T00:00:00Z'); if (isNaN(t)) return d; t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };   // "to" is inclusive: the archive wants the day AFTER
const ci = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' });
const hasNote = r => !!(r && r.note && r.note.trim());
const hasTP = r => !!(r && (((r.tags || []).length) || Object.values(r.people || {}).some(a => a && a.length) || Object.values(r.itags || {}).some(a => a && a.length)));
const hasMeta = r => hasTP(r) || hasNote(r);
const metaText = r => [...(r.tags || []), ...Object.values(r.itags || {}).flat(), ...Object.values(r.people || {}).flat(), r.note || ''].join('\n').toLowerCase();
const allTags = () => [...new Set([...saved.values()].flatMap(r => [...(r.tags || []), ...Object.values(r.itags || {}).flat()]))].sort(ci);
const allPeople = () => [...new Set([...saved.values()].flatMap(r => Object.values(r.people || {}).flat()))].sort(ci);
const canon = (name, list) => list.find(x => x.toLowerCase() === name.toLowerCase()) || name;
function peopleOf(r) { const m = new Map(); Object.entries((r && r.people) || {}).forEach(([k, ns]) => (ns || []).forEach(n => { if (!m.has(n)) m.set(n, []); m.get(n).push(k); })); return m; }
const chip = (t, kind, extra, neg, plus, part) => `<span class="tagchip${kind ? ' ' + kind : ''}${neg ? ' neg' : ''}${plus ? ' plus' : ''}${part ? ' part' : ''}${!kind && tagCat(t) ? ' ' + tagCat(t) : ''}">${kind === 'person' ? SV_USER : !kind && tagCat(t) === 'fav' ? svgStar(true) : ''}<span class="tt">${esc(t)}</span>${extra || ''}</span>`;
const chipText = it => (it.neg ? '− ' : it.plus ? '+ ' : '') + (it.k === 'sub' ? 'r/' : it.k === 'user' ? 'u/' : it.k === 'folder' ? 'F:' : '') + it.v + (it.sug ? '?' : '');
let sfChips = [], sfApplied = [], tfAny = false;   // chips in the saved-post search bar: { k: 'tag' | 'person' | 'sub' | 'user' | 'text', v, neg }. Enter on an empty field applies them
const tagOk = r => {
  if (!sfApplied.length) return true;
  const tg = new Set([...(r.tags || []), ...Object.values(r.itags || {}).flat(), ...(r.fav ? [FAV] : [])].map(x => x.toLowerCase())), pp = new Set(Object.values(r.people || {}).flat().map(x => x.toLowerCase())), sub = (r.post.subreddit || '').toLowerCase(), au = (r.post.author || '').toLowerCase(), fo = new Set(fl(r).map(x => x.toLowerCase()));
  const hit = c => { const v = c.v.toLowerCase(); return c.k === 'tag' ? tg.has(v) : c.k === 'person' ? pp.has(v) : c.k === 'folder' ? fo.has(v) : c.k === 'sub' ? sub === v : c.k === 'user' ? au === v : matchQ(r.post, v, r, mainFields()); };
  const pos = sfApplied.filter(c => !c.neg), neg = sfApplied.filter(c => c.neg);
  if (!neg.every(c => !hit(c))) return false;
  if (!pos.length) return true;
  // Plain chips are required. "+" chips are alternatives: a + on a tag/person/text widens that kind (Rachel +Sophia = Rachel or Sophia, and the other kinds still apply);
  // a + on a folder / r/ / u/ adds that whole collection; if every chip has a +, anything matching any of them is shown.
  if (tfAny || pos.every(c => c.plus)) return pos.some(hit);
  const adds = pos.filter(c => c.plus && (c.k === 'folder' || c.k === 'sub' || c.k === 'user')), core = pos.filter(c => !adds.includes(c));
  if (adds.some(hit)) return true;
  return [...new Set(core.map(c => c.k))].every(k => { const g = core.filter(c => c.k === k), pl = g.filter(c => !c.plus), pu = g.filter(c => c.plus); return (pl.length && pl.every(hit)) || pu.some(hit); });
};
function extraOk(x) {   // the Filter menu's saved-only extras
  const sp = $('#fspecial').value, p = x.post;
  if (sp === 'untagged' && hasTP(x)) return false;
  if (sp === 'nofolder' && fl(x).length) return false;
  if (sp === 'note' && !hasNote(x)) return false;
  if (sp === 'captions' && !getImagesRaw(p).some(i => i.c)) return false;
  const f = $('#dfrom').value, t = $('#dto').value;
  if (f || t) { const ts = $('#dtype').value === 'saved' ? x.savedAt : x.pdate && x.pdate !== '?' ? new Date(x.pdate + 'T00:00:00').getTime() : p.created_utc * 1000; if (f && ts < new Date(f + 'T00:00:00').getTime()) return false; if (t && ts >= new Date(t + 'T00:00:00').getTime() + 864e5) return false; }
  return true;
}
const rk = id => { let h = (2166136261 ^ shufSeed) >>> 0; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return h >>> 0; };
const usage = () => { const t = new Map(), p = new Map(); saved.forEach(r => { [...new Set([...(r.tags || []), ...Object.values(r.itags || {}).flat()])].forEach(x => t.set(x, (t.get(x) || 0) + 1)); Object.values(r.people || {}).flat().forEach(x => p.set(x, (p.get(x) || 0) + 1)); }); return { t, p }; };
const subsList = () => [...new Set([...saved.values()].map(r => r.post.subreddit).filter(Boolean))].sort(ci);
const usersList = () => [...new Set([...saved.values()].map(r => r.post.author).filter(a => a && a !== '[deleted]'))].sort(ci);
const SF_OPTS = [['title', 'Post Title'], ['body', 'Post Text'], ['comments', 'Comment Text'], ['author', 'Post Author'], ['cauthor', 'Comment Authors'], ['tags', 'Tags, People & Notes']];
let sfSel = new Set(SF_OPTS.map(o => o[0])); try { const a = JSON.parse(localStorage.getItem('sfields') || 'null'); if (Array.isArray(a) && a.length) sfSel = new Set(a.filter(x => SF_OPTS.some(o => o[0] === x))); } catch (e) { dbg(e); }
const mainFields = () => new Set(['title', 'body', 'author', 'tags']);   // the saved-post bar always searches these; comments are the comment bar's job
const sfields = () => sfSel.size ? sfSel : new Set(SF_OPTS.map(o => o[0]));
function matchQ(p, q, rec, F) {   // true if ANY ticked field contains the text
  F = F || sfields(); const c = (idx && idx.get(p.id)) || { t: '', a: '' }; rec = rec || saved.get(p.id);
  return (F.has('title') && (p.title || '').toLowerCase().includes(q)) || (F.has('body') && (p.selftext || '').toLowerCase().includes(q)) ||
    (F.has('author') && mAuthorsText(p).includes(q)) || (F.has('comments') && c.t.includes(q)) || (F.has('cauthor') && c.a.includes(q)) ||
    (F.has('tags') && !!rec && metaText(rec).includes(q));
}

const SORTNAME = { score: 'score', comments: 'comment count', new: 'date (newest first)', old: 'date (oldest first)' };
const ranked = () => {
  const v = $('#sortby').value, all = [...st.pool.values()], cs = p => (st.cstat && st.cstat.get(p.id)) || {};
  if (v === 'cscore') return all.sort((a, b) => (cs(b).max ?? -1e9) - (cs(a).max ?? -1e9) || (b.score ?? 0) - (a.score ?? 0));
  if (v === 'cnew') return all.sort((a, b) => (cs(b).newest ?? 0) - (cs(a).newest ?? 0));
  if (v === 'cold') return all.sort((a, b) => (cs(a).oldest ?? 1e12) - (cs(b).oldest ?? 1e12));
  if (v === 'new') return all.sort((a, b) => b.created_utc - a.created_utc);
  if (v === 'old') return all.sort((a, b) => a.created_utc - b.created_utc);
  const k = v === 'comments' ? 'num_comments' : 'score';
  return all.sort((a, b) => (b[k] ?? 0) - (a[k] ?? 0) || (b.score ?? 0) - (a.score ?? 0) || b.created_utc - a.created_utc);
};

function renderList() {
  if (mode !== 'ranked') return;
  updateSubf(); const shown = rankedShown().slice(0, st.shown);
  $('#rows').innerHTML = shown.map((p, i) => {
    const im = getImages(p)[0];
    const hasImage = !!im || p.post_hint === 'image' || !!p.gallery_data || !!p.preview?.images?.length || !!p.media_metadata;
    const thumb = im
      ? imgTag(im, p, 'itemthumb')
      : `<div class="itemthumb placeholder" title="${hasImage ? 'Image attached; thumbnail unavailable' : 'No image detected'}">${hasImage ? '▧' : '▤'}</div>`;
    return `<div class="item${p.id === st.sel ? ' on' : ''}${picks.has(p.id) ? ' pick' : ''}" data-id="${p.id}">
      <div class="itemrow">${thumb}<div class="itemcontent">${chk(p.id)}<b class="score">${TRI12} ${p.score ?? '?'}</b> <span class="rk">#${i + 1}</span>
      <div class="itemtitle">${marks(p.id)}${esc(p.title)}</div><div class="meta">${mAuthors(p)} · ${fmt(p.created_utc)} · ${p.num_comments ?? '?'} comment${p.num_comments === 1 ? '' : 's'}</div></div></div></div>`;
  }).join('') || ((st.sub || st.usr) && !st.scanning ? '<p class="muted">No posts to show. Try a wider date range, remove the keyword, or untick “Only with images”.</p>' : '');
  updWall();
  if (wallOn) {
    const ws = $('#hnoimg').checked ? shown.filter(wallOk) : shown;
    $('#wcount').textContent = `${ws.length} shown · ${st.pool.size} scanned${st.cursor && !isNaN(st.cursor) ? ' · back to ' + fmt(st.cursor) : ''}`;
    $('#expb').classList.toggle('on', expOn);
    const tiles = expOn ? explodeTiles(ws.map(p => ({ post: p }))) : null;
    $('#cols').innerHTML = ws.length ? (tiles || ws.map(p => cardHtml({ post: p }))).join('') : (st.scanning || st.loading ? '' : '<p class="muted">No posts to show.</p>');
    syncSkel();
  }
  updMore();
}

function summary() {
  rstatus(`${pl(st.pool.size, 'post')} scanned back to ${st.cursor && !isNaN(st.cursor) ? fmt(st.cursor) : 'the start'}, sorted by ${SORTNAME[$('#sortby').value] || 'score'}` +
    (st.done ? ' (reached the end of the range).' : '. Scroll down or press Scan more to look further back.'));
}

async function scan(pages) {
  if (st.scanning || st.done) return;
  const me = st; me.scanning = true; me.stop = false; me.err = false; $('#stop').hidden = false; updScan();
  try {
    for (let i = 0; i < pages && !me.done && !me.stop && me === st; i++) {
      const cm = !!me.ckw || !!me.cmUser;   // searching inside comments (a keyword, or everything a user wrote): ask for the comments, then fetch the posts they belong to
      let u = `${AS}${cm ? 'comments' : 'posts'}/search?limit=100&sort=desc` + (me.sub ? `&subreddit=${encodeURIComponent(me.sub)}` : '');   // no fields= filter: full records include preview/media_metadata for thumbnails
      if (me.usr) u += `&author=${encodeURIComponent(me.usr)}`;
      if (cm) { if (me.ckw) u += `&body=${encodeURIComponent(me.ckw)}`; } else if (me.kw && !me.kwLocal) u += `&title=${encodeURIComponent(me.kw)}`;   // kwLocal: the keyword is applied here, so the whole subreddit comes back
      if (me.after) u += `&after=${me.after}`;
      if (me.cursor) u += `&before=${encodeURIComponent(me.cursor)}`;
      rstatus(`Scanning… ${pl(me.pool.size, 'post')} so far`);
      const d = await getJSON(u);
      if (cm && me !== st) break;   // left for another search before this page was complete: leave the cursor where it is so the page is fetched when the search is resumed
      const stage = new Map();
      if (cm) {
        if (me.cmUser) d.forEach(c => { const pid = String(c.link_id || '').replace(/^t3_/, ''); if (!pid) return; const t = stage.get(pid) || { ...(me.cstat.get(pid) || { n: 0, max: -1e9, newest: 0, oldest: 1e12 }) }; t.n++; t.max = Math.max(t.max, +c.score || 0); t.newest = Math.max(t.newest, +c.created_utc || 0); t.oldest = Math.min(t.oldest, +c.created_utc || 1e12); stage.set(pid, t); });   // per post: how many of their comments, best score, newest, oldest
        const ids = [...new Set(d.map(c => String(c.link_id || '').replace(/^t3_/, '')).filter(Boolean))].filter(x => !me.pool.has(x));
        for (let k = 0; k < ids.length; k += 100) {
          const ps = await getJSON(`${AS}posts/ids?ids=${ids.slice(k, k + 100).join(',')}`);
          ps.forEach(p => { if (!me.kw || (p.title || '').toLowerCase().includes(me.kw.toLowerCase())) { me.pool.set(p.id, p); full.set(p.id, p); } });
        }
        stage.forEach((v, k) => me.cstat.set(k, v));   // counted only once the whole page arrived
      } else d.forEach(p => { me.pool.set(p.id, p); full.set(p.id, p); });
      if (d.length) me.cursor = Math.min(...d.map(p => p.created_utc));
      if (d.length < 100) me.done = true;
      if (me === st) renderList();
    }
  } catch (e) { me.err = true; rstatus('Search failed: ' + e.message + (me.cmUser && !me.sub ? '. Try adding a subreddit.' : '') + ' Press Scan More to retry.'); }
  me.scanning = false; me.loading = false;
  if (me === st) { $('#stop').hidden = true; updScan(); if (!me.err) summary(); updMore(); if (!me.err && me.pool.size && curKey && !searchCache.has(curKey)) { searchCache.set(curKey, { st: me, ui: null }); trimSearch(); } }
}

async function startTop(opts) {
  const cmUser = !!(opts && opts.cmUser === true);   // true: posts this user has COMMENTED on
  const KEYS = ['sub', 'usr', 'kw', 'ckw', 'from', 'to'], F = KEYS.map(k => $('#' + k).value);   // exactly what the boxes say right now
  const sub = F[0].trim().replace(/^\/?r\//i, ''), fresh = !!(opts && opts.fresh);   // fresh: Shift-click on Search skips the cache
  if (cmUser && !F[1].trim()) return rstatus('Enter a username to search their comments.');
  if (!sub && !F[1].trim()) return rstatus('Enter a subreddit or username.');
  clearFields(['link']); updTop();   // a field search is not a link search
  snapSearch();   // before anything redraws the gallery: scroll position and filters of the search we are leaving
  if (sub) rememberSearch(sub);
  setMode('ranked'); nav('#search');
  KEYS.forEach((k, i) => { if ($('#' + k).value !== F[i]) { $('#' + k).value = F[i]; $('#' + k).dispatchEvent(new Event('input')); } });   // switching from the saved gallery swaps the old archive query back into the boxes; this search must use what was just asked for
  const key = skey({ sub, usr: F[1].trim().replace(/^\/?u\//i, ''), kw: F[2].trim(), ckw: F[3].trim(), after: F[4], to: F[5], cmUser, kwLocal: $('#kwlocal').checked && !!F[2].trim() && !F[3].trim() });
  if (fresh) searchCache.delete(key);
  const hit = searchCache.get(key); if (hit && !(hit.st.err && !hit.st.pool.size)) return restoreSearch(key, hit);
  while (st.scanning) { st.stop = true; await sleep(200); }
  st = { skip: new Set(), pool: new Map(), shown: 30, done: false, scanning: false, stop: false, err: false, sub, sel: null,
         usr: $('#usr').value.trim().replace(/^\/?u\//i, ''), kw: $('#kw').value.trim(), ckw: $('#ckw').value.trim(), kwLocal: $('#kwlocal').checked && !!$('#kw').value.trim() && !$('#ckw').value.trim(), kwOn: true, loading: true, cmUser, hideOwn: false, cstat: new Map(), after: $('#from').value, cursor: $('#to').value ? addDay($('#to').value) : null };
  searchCache.delete(key); searchCache.set(key, { st, ui: null }); curKey = key; trimSearch();
  const me = st; $('#subpop').innerHTML = ''; $('#subpop')._sig = ''; qRan = qNow(); rqSave({ ...qObj(), cm: cmUser }); wallY = 0; { const sb = $('#sortby'); if (cmUser) sb.value = 'cnew'; else if (/^c(score|new|old)$/.test(sb.value)) sb.value = 'score'; syncSort(); } cwId = null; showWall(true); nav('#search'); renderList(); updTop();
  await scan(+$('#pages').value);
  if (me.err && !me.pool.size) { const e = searchCache.get(key); if (e && e.st === me) searchCache.delete(key); }   // a search whose first page failed is not kept
  if (st === me && me.pool.size) { const f0 = [...me.pool.values()][0]; addHistory(me.sub ? f0.subreddit : '', me.usr && !me.cmUser ? f0.author : ''); }
  setTimeout(poke, 100);
}

function more(force) {
  if (!(st.sub || st.usr) || mode !== 'ranked') return;
  if (!infOn && force !== true) return;
  if (st.shown < st.pool.size) { st.shown += 30; renderList(); setTimeout(poke, 100); }
  else if (!st.done && !st.scanning && !st.err) scan(+$('#pages').value).then(() => setTimeout(poke, 100));
}
function poke() {
  const r = (wallOn ? $('#wsent') : $('#sent')).getBoundingClientRect(), l = (wallOn ? $('#wall') : $('#list')).getBoundingClientRect();
  if (l.height && r.top < l.bottom + 300) more();
}
new IntersectionObserver(es => { if (es[0].isIntersecting) more(); }, { root: $('#list'), rootMargin: '300px' }).observe($('#sent'));

/* ---------- images ---------- */
const hasLinks = r => !!(r && Array.isArray(r.links) && r.links.some(Boolean));
const locOf = (id, slot) => { const m = localImgs.get(id); return m && m.get(slot); };
function getImagesBase(p) {   // every image has .s = its slot number. A saved post can override any slot with a local copy and/or a link you typed in
  const raw = getImagesRaw(p), r = saved.get(p.id), L = (r && r.links) || [], loc = localImgs.get(p.id);
  if (!L.some(Boolean) && !(loc && loc.size)) return raw.map((x, i) => ({ ...x, s: i }));
  const n = Math.max(raw.length, L.length, loc && loc.size ? Math.max(...loc.keys()) + 1 : 0), out = [];
  for (let i = 0; i < n; i++) {
    const b = raw[i], link = L[i] || '', lc = loc && loc.get(i);
    const vl = vlink(link), lk = vl ? '' : link; let e = null;   // a video link never replaces an image: it is an extra video tile next to it
    if (lc) e = { u: lc.url, f: lk || (b && b.u) || '', w: b && b.w, h: b && b.h, s: i, c: b && b.c, loc: true };   // local copy first; the online link is only the fallback (see fb())
    else if (lk) e = { u: lk, f: '', s: i, c: b && b.c };
    else if (b) e = { ...b, s: i };
    if (vl) e = e ? { ...e, vl } : { u: TB_PH, f: '', s: i, vl, tbo: true };
    if (e) out.push(e);
  }
  return out;
}
function getImages(p) { const o = getImagesBase(p); return p.merged ? mOrdered(p, o) : o; }
async function reloadLocal(id, slot) {   // a local file that was rewritten on disk leaves its old preview URL unreadable: read it again
  const e = locOf(id, slot); if (!e || !imgDir) return null;
  try { const f = await (await imgDir.getFileHandle(e.name)).getFile(); URL.revokeObjectURL(e.url); e.url = URL.createObjectURL(f); e.size = f.size; e.mod = f.lastModified; return e.url; } catch (x) { return null; }
}
function fb(img) {
  if (isImgur(img)) img.dataset.imgur = '1';   // remembered: the retry below may swap the address
  if (/^blob:/.test(img.src) && !img.dataset.rl && imgDir) { img.dataset.rl = '1'; reloadLocal(img.dataset.p, +img.dataset.s).then(u => { if (u) img.src = u; else fb(img); }); return; }
  const f = img.dataset.f; if (f && img.src !== f) { img.src = f; img.dataset.f = ''; return; }
  if (!img.dataset.px && /^https?:\/\/external-preview\.redd\.it\//i.test(img.src)) { img.dataset.px = '1'; img.src = img.src.replace('external-preview.redd.it', 'preview.redd.it'); return; }   // same picture, other Reddit host
  const card = img.closest('#wall .card');
  if (card) { const pp = postOf(card.dataset.id), rv = pp && rgBk(pp) && rdVid(pp);   // a RedGifs post: Reddit's own video copy supplies the tile picture
    if (rv) { const v = document.createElement('video'); v.className = 'tvp'; v.src = rv + '#t=0.1'; v.preload = 'metadata'; v.muted = true; v.playsInline = true; v.dataset.p = pp.id;
      v.addEventListener('loadedmetadata', () => { if (v.videoWidth && v.videoHeight) { ratio.set(card.dataset.rid || card.dataset.id, v.videoWidth / v.videoHeight); scheduleFull(); } });
      img.replaceWith(v); return; } }
  if (img.dataset.imgur && img.dataset.p && !isNaN(+img.dataset.s)) {   // Imgur removed it, blocked it in your region or cannot be reached: a deleted image, counted and hidden like Reddit's
    markDelSlot(img.dataset.p, +img.dataset.s);
    if (card && $('#hdel').checked && cardFailed(card, 'del')) return;
    if (hmiss() && img.closest('#gal .gal-grid')) { (img.closest('.gi') || img).remove(); scheduleGal(); galFailCheck(); return; }
  }
  if (card && $('#hnoimg').checked && !rgBk(postOf(card.dataset.id)) && cardFailed(card, 'err')) return;
  const th = img.classList.contains('itemthumb'), n = document.createElement(th ? 'div' : 'a');
  if (th) { n.className = 'itemthumb placeholder'; n.textContent = '▧'; n.title = 'Image could not be loaded'; }
  else { n.className = 'imgfail'; n.href = img.src; n.target = '_blank'; n.rel = 'noopener'; n.textContent = `Image failed to load (${(() => { try { return /^blob:/.test(img.src) ? 'your local copy' : /^data:/.test(img.src) ? 'your uploaded image' : new URL(img.src).hostname; } catch (e) { return 'unknown host'; } })()}) – open original ↗`;
    if (img.closest('#gal') && cur.post && cur.pulled !== cur.id) { cur.pulled = cur.id; pullReddit(true); } }   // ask Reddit itself, once per post

  const inGal = !!img.closest('#gal'); img.replaceWith(n);
  if (inGal) galFailCheck();
}
const imgTag = (x, p, cls) => `<img${cls ? ` class="${cls}"` : ''} loading="lazy" src="${esc(x.u)}" data-f="${esc(x.f || '')}" data-w="${x.w || ''}" data-h="${x.h || ''}" data-p="${esc(p.id)}" data-s="${x.s ?? 0}" data-c="${esc(x.c || '')}" onerror="fb(this)" alt="">`;
const bmSvg = on => `<svg class="bmi" viewBox="0 0 24 24" width="14" height="14" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>`;
const SV = d => `<svg class="ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const svgFolder = on => `<svg class="ic" viewBox="0 0 24 24" width="15" height="15" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>`;
const svgStar = on => `<svg class="ic" viewBox="0 0 24 24" width="15" height="15" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/></svg>`;
const SV_CMT = '<svg class="tri" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>';
/* header navigation icons: one size, so they look alike next to the labels */
const HBI = d => `<svg class="hbi" viewBox="0 0 24 24" fill="none" stroke="currentColor">${d}</svg>`;
const HB_BACK = HBI('<path d="M20 12H4M11 5l-7 7 7 7"/>'), HB_BM = HBI('<path d="M7 4h10v16l-5-3.5L7 20z"/>'), HB_FIND = HBI('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>');
const TRI = '<svg class="tri" viewBox="0 0 24 24" width="12" height="12" fill="currentColor" style="vertical-align:-1px"><path d="M12 2.6 2.6 12.8h5.7V21h7.4v-8.2h5.7z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';   // the upvote arrow of the post header
const SV_UP = SV('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>');
const SV_TAGB = SV('<g transform="translate(1 1)"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/></g>');   // the tag icon for round buttons: its weight sits up and to the left, so it is moved down and right to look centred
const SV_BULB = SV('<path d="M9 18h6M10 21.5h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2.2h5c.1-1 .5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>');
const SV_TAG = SV('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/>');
const SV_NOTE = SV('<path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h6"/>');
const SV_USER = SV('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>');
const SV_GRIP = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 4h12M2 8h12M2 12h12"/></svg>';
const isBm = r => !!r && r.bm !== false;   // older saved posts have no bm field and count as bookmarked
const marks = id => { const r = saved.get(id); return r ? `<span class="mk mks">${isBm(r) ? bmSvg(true) : ''}${r.fav ? svgStar(true) : ''}</span>` : ''; };
const ul = (u, sub) => !u || u === '[deleted]' ? esc(u || '[deleted]') : `<a href="#" class="ulink" data-u="${esc(u)}" data-s="${esc(sub || '')}" title="Search posts by this user (Shift-click: all subreddits · Ctrl-click: open their Reddit page)">u/${esc(u)}</a>`;
const kwHit = p => { const t = String(p.title || '').toLowerCase(); return String(st.kw || '').toLowerCase().split(/\s+/).filter(Boolean).every(w => t.includes(w)); };
const rankedShown = () => { let r = ranked(); if (st.skip && st.skip.size) r = r.filter(p => !st.skip.has(p.subreddit)); if (st.cmUser && st.hideOwn) r = r.filter(p => String(p.author || '').toLowerCase() !== String(st.usr).toLowerCase()); if (st.kwLocal && st.kwOn) r = r.filter(kwHit); if ($('#onlyimg').checked) r = r.filter(p => getImages(p).length || rgBk(p)); const q = $('#sf').value.trim().toLowerCase(); return q ? r.filter(p => matchQ(p, q)) : r; };
function updKw() {   // left panel: keyword filter kept on this side
  const b = $('#kwbox'); if (!b) return; b.hidden = mode !== 'ranked'; const t = $('#kwtog'); t.hidden = !(mode === 'ranked' && st.kwLocal);
  if (!t.hidden) { const hit = [...st.pool.values()].filter(kwHit).length; t.textContent = st.kwOn ? `Keyword “${st.kw}”: on · ${hit} of ${st.pool.size}` : `Keyword “${st.kw}”: off · showing all ${st.pool.size}`; t.classList.toggle('on', st.kwOn); }
}
try { $('#kwlocal').checked = localStorage.getItem('kwlocal') === '1'; } catch (e) { dbg(e); }
$('#kwlocal').onchange = () => { try { localStorage.setItem('kwlocal', $('#kwlocal').checked ? '1' : '0'); } catch (e) { dbg(e); } };
$('#kwtog').onclick = () => { st.kwOn = !st.kwOn; st.shown = Math.max(st.shown, 30); renderList(); };
function updateSubf(force) {
  const c = new Map(); st.pool.forEach(p => c.set(p.subreddit, (c.get(p.subreddit) || 0) + 1));
  const ent = [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), sig = ent.map(e => e.join(':')).join('|');
  $('#subf').hidden = ent.length < 2;
  $('#subf').querySelector('summary').innerHTML = `Subreddits (${ent.filter(e => !st.skip.has(e[0])).length}/${ent.length}) ${CHV}`;
  if (!force && $('#subpop')._sig === sig) return; $('#subpop')._sig = sig;
  $('#subpop').innerHTML = '<div class="meta"><a href="#" data-all="1">All</a> · <a href="#" data-none="1">None</a></div>' +
    ent.map(([k, n]) => `<label><input type="checkbox" data-s="${esc(k)}" ${st.skip.has(k) ? '' : 'checked'}> r/${esc(k)} (${n})</label>`).join('');
}

/* ---------- pins, long comments, video ---------- */
const PIN = on => `<svg viewBox="0 0 24 24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor"><path d="M8 3h8l-1 7 3 3v2H6v-2l3-3z"/><path d="M12 15v6" fill="none"/></svg>`;
const FAV = 'Favourite', tagCat = t => t === FAV ? 'fav' : isAgeTag(t) || t === LC ? 'age' : '';   // colour category of a tag
const FAVCHIP = () => chip(FAV);
const searchTags = () => [...new Set([...allTags(), FAV])];   // Favourite can be searched like a tag
const favUsage = () => { const u = usage(), n = [...saved.values()].filter(r => r.fav).length; if (n && !u.t.has(FAV)) u.t.set(FAV, n); return u; };
const LC = 'Long Comment';
$('#gearb').addEventListener('click', () => { $('#s_lc').checked = SET.longTag !== false; $('#s_lcn').value = SET.longMin || 200; });
$('#s_lc').onchange = e => { SET.longTag = e.target.checked; saveSet(); atSoon(); };
$('#s_lcn').onchange = e => { SET.longMin = Math.max(1, Math.round(+e.target.value) || 200); e.target.value = SET.longMin; saveSet(); atSoon(); };
async function togglePin(cid) {
  const id = cur.id, set = new Set((saved.get(id) || {}).pins || []); set.has(cid) ? set.delete(cid) : set.add(cid);
  await setFlags([id], { pins: [...set], bm: true }, null, true);
  if (cur.id === id) { const y = $('#com').scrollTop; renderComments(cur.comments || []); $('#com').scrollTop = y; if (cSelMode) cRefresh(); }
}
const TURBO_RE = /^https?:\/\/(?:www\.)?(?:turbo\.cr|turbovid\.cr|saint2?\.(?:su|cr|to))\/(?:v|embed|d)\/([\w-]+)/i;
const vlink = u => {   // a link in "Upload media" that plays as a video tile: Turbo, RedGifs or a plain video file
  u = String(u || ''); let m;
  if ((m = TURBO_RE.exec(u))) return { k: 'turbo', id: m[1] };
  if ((m = /redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i.exec(u))) return { k: 'rg', id: m[1].toLowerCase() };
  if (/^https?:\/\/\S+\.(?:mp4|webm|mov|m4v)(?:[?#]|$)/i.test(u)) return { k: 'file', u };
  return null;
};
const turboArs = new Map(); try { Object.entries(JSON.parse(localStorage.getItem('avTurboAr') || '{}')).forEach(([k, v]) => turboArs.set(k, v)); } catch (e) { dbg(e); }   // Turbo video shapes learned so far
const turboTry = new Set();
const phSrc = ar => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(ar * 400)}" height="400"><rect width="100%" height="100%" fill="#181b1e"/><path d="M${Math.round(ar * 200) - 18} 176l44 24-44 24z" fill="#fff"/></svg>`);   // a picture of the video's shape: the tile is laid out like an image
const postAr = p => { const v = (p.media && p.media.reddit_video) || (p.secure_media && p.secure_media.reddit_video), s = p.preview && p.preview.images && p.preview.images[0] && p.preview.images[0].source; return v && v.width && v.height ? v.width / v.height : s && s.width && s.height ? s.width / s.height : 0; };
function setTileAr(box, w, h) {   // the player reported its real size: the tile takes that shape
  const img = box && box.querySelector('img'); if (!img || !w || !h || Math.abs(w / h - (+img.dataset.w / +img.dataset.h)) < .02) return;
  const ar = w / h, W = Math.round(ar * 1000); img.dataset.w = W; img.dataset.h = 1000; img.style.aspectRatio = `auto ${W}/1000`; img.src = phSrc(ar); box.style.setProperty('--ar', `${W}/1000`); scheduleGal();
}
function learnTurbo(id) {   // Turbo's player does not tell us the video's shape, so ask the file itself (only its first bytes are read)
  if (turboArs.has(id)) { document.querySelectorAll(`#gal iframe[data-tb="${id}"]`).forEach(f => { const a = turboArs.get(id); setTileAr(f.closest('.gimg'), a * 1000, 1000); }); return; }
  if (turboTry.has(id)) return; turboTry.add(id);
  const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; const done = () => { v.removeAttribute('src'); v.load(); };
  v.onloadedmetadata = () => { if (v.videoWidth && v.videoHeight) { const a = v.videoWidth / v.videoHeight; turboArs.set(id, a); try { localStorage.setItem('avTurboAr', JSON.stringify(Object.fromEntries(turboArs))); } catch (e) { dbg(e); } document.querySelectorAll(`#gal iframe[data-tb="${id}"]`).forEach(f => setTileAr(f.closest('.gimg'), v.videoWidth, v.videoHeight)); } done(); };
  v.onerror = done; setTimeout(done, 12000); v.src = `https://turbo.cr/d/${id}`;
}
const turboFrame = (id, cls) => `<iframe class="${cls}" data-ar="${16 / 9}" style="aspect-ratio:16/9" src="https://turbo.cr/embed/${id}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>`;
const TB_PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640"><rect width="480" height="640" fill="#181b1e"/><path d="M200 270l100 50-100 50z" fill="#fff"/></svg>');
const vidDead = new Set();
const playOf = p => {   // a playable video that is not RedGifs. Your own links come first
  if (!p || p.merged) return null; const L = (saved.get(p.id) || {}).links || [];
  if (L.some(l => l && !vlink(l)) || rgId(p) || vidDead.has(p.id)) return null; const u = rdVid(p); return u ? { u } : null;
};
const SV_VOL = SV('<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'), SV_MUTE = SV('<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>');
function addSound(v, box) {   // Reddit keeps the sound in a separate file: play it in step with the picture
  const m = /^(https:\/\/v\.redd\.it\/\w+\/)/.exec(v.getAttribute('src') || ''); if (!m) return;
  const names = ['CMAF_AUDIO_128.mp4', 'CMAF_AUDIO_64.mp4', 'DASH_AUDIO_128.mp4', 'DASH_audio.mp4'], a = new Audio(); let i = 0, btn = null;
  const label = () => { if (!btn) return; btn.innerHTML = a.muted ? SV_MUTE : SV_VOL; btn.title = btn.ariaLabel = a.muted ? 'Sound off: click to turn it on' : 'Sound on: click to turn it off'; };
  const go = () => { if (v.paused || !v.isConnected) return; a.currentTime = v.currentTime; a.play().catch(e => { if (e.name === 'NotAllowedError') { a.muted = true; label(); a.play().catch(() => {}); } }); };
  a.onerror = () => { if (++i < names.length) a.src = m[1] + names[i]; else if (btn) btn.remove(); };
  a.onloadedmetadata = () => {
    if (box && v.isConnected) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ibtn vsnd'; btn.onclick = e => { e.stopPropagation(); a.muted = !a.muted; label(); go(); }; label(); box.append(btn); v.addEventListener('emptied', () => btn.remove()); }
    go();
  };
  v.addEventListener('playing', go); ['pause', 'waiting', 'emptied'].forEach(k => v.addEventListener(k, () => a.pause())); v.addEventListener('seeked', go);
  v.addEventListener('ratechange', () => { a.playbackRate = v.playbackRate; });
  v.addEventListener('timeupdate', () => { if (!v.isConnected) a.pause(); else if (Math.abs(a.currentTime - v.currentTime) > .3) a.currentTime = v.currentTime; });
  a.src = m[1] + names[0];
}
function addBar(v, box) {   // gallery hover: click or drag to move through the video
  const b = document.createElement('div'), f = document.createElement('i'); b.className = 'vbar'; b.append(f); box.append(b);
  const seek = e => { const r = b.getBoundingClientRect(); if (v.duration) v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * v.duration; };
  b.onpointerdown = e => { e.stopPropagation(); b.setPointerCapture(e.pointerId); seek(e); }; b.onpointermove = e => { if (e.buttons) seek(e); }; b.onclick = e => e.stopPropagation();
  v.addEventListener('timeupdate', () => { if (v.duration) f.style.width = v.currentTime / v.duration * 100 + '%'; });
}

/* ---------- comment clean-up, moderator flag, delete ---------- */
const XI = SV('<path d="M6 6l12 12M18 6L6 18"/>'), OKI = SV('<path d="M5 12.5l4.5 4.5L19 7"/>');
const RMV = /^\[\s*(?:comment\s+)?(?:deleted|removed|unavailable)\b[^\]]*\]$/i, URLRE = /https?:\/\/|\bwww\./i, isModName = a => /mod/i.test(a || ''), modSess = new Set();
function cleanC(nodes, st) {   // drops removed / link comments; keeps one hidden as a placeholder only while replies still hang under it
  const out = [];
  for (const n of nodes || []) {
    if (!n || n.kind === 'more' || !n.data || n.data.body == null) { out.push(n); continue; }
    const d = n.data, ch = d.replies && d.replies.data && d.replies.data.children, kc = ch && ch.length ? cleanC(ch, st) : [], live = kc.some(k => k && k.kind !== 'more' && k.data && k.data.body != null);
    const body = String(d.body).trim(), why = isModName(d.author) ? '' : d.ph ? 'ph' : RMV.test(body) ? 'del' : URLRE.test(body) ? 'link' : '';
    const rep = (x, c) => ch ? { ...x, replies: { ...d.replies, data: { ...d.replies.data, children: c } } } : x;
    if (!why) { out.push(ch && kc.length !== ch.length ? { ...n, data: rep(d, kc) } : n); continue; }
    if (!live) { st.drop++; if (why !== 'ph') st[why]++; continue; }
    if (why === 'ph') { out.push(kc.length !== ch.length ? { ...n, data: rep(d, kc) } : n); continue; }
    st[why]++; st.hold++; out.push({ ...n, data: rep({ ...d, body: '', author: '', ph: true }, kc) });
  }
  return out;
}
const cleanAll = nodes => { const st = { del: 0, link: 0, hold: 0, drop: 0 }, o = cleanC(nodes, st); return { nodes: o, st, changed: !!(st.drop || st.hold) }; };
async function purgeDeleted() {
  status('Scanning comments of bookmarked posts…');
  const rows = new Map((await tx(['comments'], 'readonly', s => s.getAll())).map(r => [r.id, r.data])), plan = [], T = { del: 0, link: 0, hold: 0, drop: 0 };
  const add = st => Object.keys(T).forEach(k => { T[k] += st[k]; });
  for (const r of saved.values()) {
    if (!isBm(r)) continue;
    if (r.post && r.post.merged) { const parts = r.post.merged.parts.map(q => cleanAll(q.comments)); if (parts.some(o => o.changed)) { plan.push({ r, parts, del: parts.reduce((a, o) => a + o.st.del, 0) }); parts.forEach(o => add(o.st)); } }
    else { const d = rows.get(r.id); if (!d) continue; const o = cleanAll(d); if (o.changed) { plan.push({ r, nodes: o.nodes, del: o.st.del }); add(o.st); } }
  }
  if (!plan.length) return status('No deleted or removed comments found.');
  if (!await askDlg(`Remove ${T.del} deleted/removed and ${T.link} link comment${T.del + T.link === 1 ? '' : 's'} from ${plan.length} bookmarked post${plan.length === 1 ? '' : 's'}? This can’t be undone.\n${T.hold} with replies stay as hidden placeholders. Moderator comments are kept.`)) return status('Purge cancelled.');
  const merged = [];
  await tx(['comments'], 'readwrite', c => plan.forEach(x => {
    if (x.parts) { x.parts.forEach((o, j) => { x.r.post.merged.parts[j].comments = o.nodes; }); merged.push(x.r); c.put({ id: x.r.id, data: mBuildComments(x.r.post) }); }
    else c.put({ id: x.r.id, data: x.nodes });
  }));
  for (const r of merged) await setFlags([r.id], { post: r.post }, null, true);
  for (const x of plan) if (x.del) await setFlags([x.r.id], { cdelN: (x.r.cdelN || 0) + x.del }, null, true);
  idx = null; markDirty();
  if (cur.id && plan.some(x => x.r.id === cur.id)) { const r = await tx(['comments'], 'readonly', s => s.get(cur.id)); if (r) { cur.comments = r.data; renderComments(r.data); } }
  status(`Purged ${T.del + T.link} comment${T.del + T.link === 1 ? '' : 's'} from ${plan.length} post${plan.length === 1 ? '' : 's'}.`);
}
$('#s_pg').onclick = purgeDeleted;
const keepScroll = fn => { const y = $('#com').scrollTop; fn(); $('#com').scrollTop = y; };
async function dismissMod(cid) {
  modSess.add(cid); const id = cur.id, r = saved.get(id);
  if (r) await setFlags([id], { modOk: [...(r.modOk || []), cid] }, null, true);
  keepScroll(() => renderComments(cur.comments || []));
}
async function delOne(cid) {   // like ticking one comment in "Select comments to delete": it goes with its replies, and can be undone
  const id = cur.id; if (!id || !cur.comments) return;
  if (!saved.has(id)) { await setFlags([id], { bm: true }, null, true); if (!saved.has(id)) return; }   // deleting bookmarks the post
  if (!cAllIds().includes(cid)) return keepScroll(() => renderComments(cur.comments));
  cSel.clear(); cSel.add(cid); cSelMode = true; await deleteSelectedComments();
}

/* ---------- saved posts (IndexedDB: stays on this computer) ---------- */
const dbp = new Promise((res, rej) => {
  const r = indexedDB.open('archive-viewer', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('posts', { keyPath: 'id' }); r.result.createObjectStore('comments', { keyPath: 'id' }); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function tx(names, m, fn) {
  const db = await dbp;
  return new Promise((res, rej) => {
    const t = db.transaction(names, m), stores = names.map(n => t.objectStore(n)), ci = names.indexOf('comments');
    if (ci >= 0 && m === 'readwrite') { const o = stores[ci], put = o.put.bind(o); o.put = v => { atCom.delete(v.id); atSoon(); return put(v); }; }
    const out = fn(...stores);
    t.oncomplete = () => res(out && out.result); t.onerror = t.onabort = () => { if (m === 'readwrite') stWriteFail(t.error); rej(t.error); };
  });
}
/* ---------- storage problems: say so out loud instead of failing quietly ---------- */
function stNotice(msg) { const b = $('#stbar'); if (!b) return; $('#sttxt').textContent = msg; b.hidden = false; }
$('#stx').onclick = () => { $('#stbar').hidden = true; };
let storeOK = true; try { localStorage.setItem('avT', '1'); localStorage.removeItem('avT'); } catch (e) { storeOK = false; }
if (!storeOK) stNotice('Your browser is blocking site storage (a private window, or cookies / site data turned off). Settings and bookmarks cannot be kept between visits here. Allow site data for this page, or use Save regularly to keep a backup file.');
dbp.catch(e => stNotice('Your browser would not open its storage for bookmarks (' + ((e && e.name) || 'blocked') + '). Bookmarks cannot be kept between visits here. Try a normal (non-private) window and allow site data, and use Save to keep a backup file.'));
let stWarned = false; const stWriteFail = e => { if (stWarned) return; stWarned = true; stNotice(e && e.name === 'QuotaExceededError' ? 'Your browser’s storage for this page is full, so the last change was not kept. Save a backup file now, then remove some bookmarks or free disk space.' : 'The last change could not be written to your browser’s storage, so it may be lost when you close the page. Save a backup file now.'); };
let saved = new Map();
async function loadSaved() {
  nameCnt = null;
  try { saved = new Map((await tx(['posts'], 'readonly', s => s.getAll())).map(r => [r.id, normRec(r)])); }
  catch (e) { status('Can’t save in this browser: ' + e.message); }
  atCom.clear(); updateSaveUi(); atSoon();
}
const isVid = p => { if (!p) return false; const u = String(p.url_overridden_by_dest || p.url || '');
  return !!(p.is_video || /redgifs\.com|gfycat\.com|v\.redd\.it|\.gifv?(\?|$)/i.test(u) || (p.preview && p.preview.reddit_video_preview) || (p.media && p.media.reddit_video) || /video/.test(p.post_hint || '')
    || Object.values(p.media_metadata || {}).some(m => m && (m.e === 'AnimatedImage' || /gif|video/.test(m.m || '')))); };
function normRec(r) { if (!Array.isArray(r.folders)) r.folders = r.folder ? [r.folder] : []; delete r.folder; if (r.thumb && !Array.isArray(r.links)) r.links = [r.thumb]; delete r.thumb; if (!Array.isArray(r.tags)) r.tags = []; if (!r.people || typeof r.people !== 'object' || Array.isArray(r.people)) r.people = {}; if (r.people.undefined) { r.people['*'] = [...new Set([...(r.people['*'] || []), ...r.people.undefined])]; delete r.people.undefined; } if (!r.itags || typeof r.itags !== 'object' || Array.isArray(r.itags)) r.itags = {}; if (!r.idates || typeof r.idates !== 'object' || Array.isArray(r.idates)) r.idates = {}; if (typeof r.pdate !== 'string') r.pdate = ''; if (!Array.isArray(r.pins)) r.pins = []; if (typeof r.cdelN !== 'number') r.cdelN = 0; return r; }   // older saves had one folder string and one thumbnail link   // older saves had one folder string
const fl = r => (r && Array.isArray(r.folders)) ? r.folders : (r && r.folder ? [r.folder] : []);
const folders = () => [...new Set([...saved.values()].flatMap(fl))].sort((a, b) => a.localeCompare(b));
function updateSaveUi() {
  updDirty();
  atSoon();
  const rec = cur.id && saved.get(cur.id), fs = folders(), all = [...saved.values()];
  updSavedBtn();
  { const rs = $('#rstinfo'), rr = cur.id && saved.get(cur.id); if (rs) rs.hidden = !(rr && rr.cdel); if (typeof updCSel === 'function') updCSel(); }
  { const mg = !!(cur.post && cur.post.merged); ['#rfc', '#rdp'].forEach(q => { const b = $(q); if (b) { b.disabled = mg; if (mg) b.title = 'Not available for merged posts'; } }); }
  if ($('#save')) {
    const on = isBm(rec), fv = !!(rec && rec.fav);
    $('#save').innerHTML = bmSvg(on) + (on ? ' Bookmarked' : ' Bookmark'); $('#save').classList.toggle('on', on); $('#save').disabled = !cur.post;
    $('#fav').innerHTML = svgStar(fv) + ' Favourite'; $('#fav').classList.toggle('on', fv); $('#fav').disabled = !cur.post;
    const nf = fl(rec).length; $('#folder').disabled = !cur.post; $('#folder').classList.toggle('on', nf > 0);
    $('#folder').innerHTML = svgFolder(nf > 0) + (nf ? ` Folders (${nf})` : ' Add to Folder');
    const lf = $('#lastf'), inLf = !!lastFolder && fl(rec).includes(lastFolder); lf.hidden = !lastFolder; lf.disabled = !cur.post; lf.classList.toggle('on', inLf); lf.innerHTML = svgFolder(inLf) + (inLf ? ` In “${esc(lastFolder)}”` : ` Add to “${esc(lastFolder)}”`); lf.title = inLf ? 'Click to take this post out of “' + lastFolder + '”' : 'Add this post to “' + lastFolder + '”, the last folder you added to';
    $('#thumb').disabled = !cur.post; $('#thumb').classList.toggle('on', hasLinks(rec)); $('#thumb').title = 'Add your own images (image 1 is the thumbnail). Saving also bookmarks the post.';
    $('#tags').disabled = !cur.post; $('#tags').classList.toggle('on', hasTP(rec));
    $('#note').disabled = !cur.post; $('#note').classList.toggle('on', hasNote(rec)); $('#note').title = hasNote(rec) ? 'Note: ' + rec.note : 'Add a private note to this post';
    renderPtags(); updPm();
    updThumbNote();
  }
  const cv = $('#ffilter').value || '__all';
  $('#ffilter').innerHTML = `<option value="__all">Any folder (${all.length})</option><option value="__none">No folder (${all.filter(r => !fl(r).length).length})</option>` +
    fs.map(f => `<option value="${esc(f)}">${esc(f)} (${all.filter(r => fl(r).includes(f)).length})</option>`).join('');
  $('#ffilter').value = [...$('#ffilter').options].some(o => o.value === cv) ? cv : '__all';
  updateBulk(); updDlInfo();
}
// One writer for the three independent labels: bm (bookmark), fav (favourite), folder. A post with none of them is removed.
async function setFlags(ids, patch, posts, quiet) {
  const put = [], del = [], fresh = new Set(), snap = new Map(ids.map(id => [id, saved.has(id) ? clone(saved.get(id)) : null]));
  for (const id of ids) {
    let r = saved.get(id);
    if (r) { if (r.bm === undefined) r.bm = true; normRec(r); }
    else {
      const post = (posts && posts.get(id)) || full.get(id) || (cur.id === id ? cur.post : null); if (!post) continue;
      r = { id, post, savedAt: Date.now(), bm: false, fav: false, folders: [], tags: [], people: {}, itags: {}, pdate: '', idates: {}, atg: [] }; fresh.add(id);
    }
    Object.assign(r, typeof patch === 'function' ? patch(r) : patch);
    (r.bm || r.fav || fl(r).length || hasMeta(r) ? put : del).push(r);
  }
  const cms = new Map(); for (const r of del) { const c0 = await tx(['comments'], 'readonly', st0 => st0.get(r.id)); if (c0) cms.set(r.id, c0.data); }
  const co = cur.id && fresh.has(cur.id) && cur.comments ? cleanAll(cur.comments) : null;   // only when a post is bookmarked: removed / link comments are not saved
  try {
    await tx(['posts', 'comments'], 'readwrite', (p, c) => {
      put.forEach(r => { if (co && cur.id === r.id) r.cdelN = co.st.del; p.put(r); if (co && cur.id === r.id) c.put({ id: r.id, data: co.nodes }); });
      del.forEach(r => { p.delete(r.id); c.delete(r.id); });
    });
  } catch (e) { return status('Couldn’t save: ' + e.message); }
  put.forEach(r => saved.set(r.id, r)); del.forEach(r => saved.delete(r.id)); markDirty();
  if (del.length) { del.forEach(r => { badImg.delete(r.id); delSlots.delete(r.id); }); saveBad(); saveDel(); }   // nothing is kept for a post you removed
  if (co && co.changed) { cur.comments = co.nodes; keepScroll(() => renderComments(co.nodes)); }
  if (del.length) { const sn = new Map(del.map(r => [r.id, snap.get(r.id)])); toast(`Removed ${del.length} post${del.length === 1 ? '' : 's'} from bookmarks`, () => restoreRecs(sn, cms)); }
  idx = null; nameCnt = null; updateSaveUi(); if (quiet) ids.forEach(syncCard); else redraw(); return put.length;
}
let idx = null, rtok = 0;   // idx: lowercase comment text/authors per saved post, built on demand
async function ensureIdx() {
  if (idx) return;
  const recs = await tx(['comments'], 'readonly', s => s.getAll()), m = new Map();
  const walk = (nodes, o) => nodes.forEach(n => { if (n && n.kind !== 'more' && n.data && n.data.body != null) { o.t.push(n.data.body); o.a.push(n.data.author); walk(n.data.replies?.data?.children || [], o); } });
  recs.forEach(r => { const o = { t: [], a: [] }; walk(r.data || [], o); m.set(r.id, { t: o.t.join('\n').toLowerCase(), a: o.a.join(' ').toLowerCase() }); });
  idx = m;
}
async function renderSaved() {
  const my = ++rtok, q = '', cq = $('#cqin').value.trim().toLowerCase(), F1 = mainFields(), fo = $('#ffilter').value || '__all';
  if (cq) { try { await ensureIdx(); } catch (e) { return status('Search failed: ' + e.message); } if (my !== rtok) return; }
  const all = [...saved.values()];
  const kf = $('#kfilter').value;
  let r = all.filter(x => (fo === '__all' || (fo === '__none' ? !fl(x).length : fl(x).includes(fo))) && (kf === '__all' || (kf === 'bm' ? isBm(x) : !!x.fav)));
  if (q) r = r.filter(x => matchQ(x.post, q, x, F1));
  if (cq) r = r.filter(x => { const c = idx && idx.get(x.id); return !!c && (c.t.includes(cq) || c.a.includes(cq)); });
  if (sfApplied.length) r = r.filter(tagOk);
  r = r.filter(extraOk);
  r.sort((a, b) => { const v = $('#sortby').value, A = a.post, B = b.post;
    return v === 'comments' ? (B.num_comments ?? 0) - (A.num_comments ?? 0) : v === 'score' ? (B.score ?? 0) - (A.score ?? 0)
      : v === 'new' ? B.created_utc - A.created_utc : v === 'old' ? A.created_utc - B.created_utc
      : v === 'images' ? getImages(B).length - getImages(A).length : v === 'random' ? rk(a.id) - rk(b.id) : v === 'savedold' ? a.savedAt - b.savedAt : b.savedAt - a.savedAt; });
  renderWall(r);
  $('#sinfo').textContent = `${r.length} of ${all.length} bookmarked posts shown`;
  $('#rows').innerHTML = r.length ? r.map(x => { const p = x.post, im = getImages(p)[0];
    const hasImage = !!im || p.post_hint === 'image' || !!p.gallery_data || !!p.preview?.images?.length || !!p.media_metadata;
    const thumb = im ? imgTag(im, p, 'itemthumb')
      : `<div class="itemthumb placeholder" title="${hasImage ? 'Image attached; thumbnail unavailable' : 'No image detected'}">${hasImage ? '▧' : '▤'}</div>`;
    return `<div class="item${p.id === st.sel ? ' on' : ''}${picks.has(p.id) ? ' pick' : ''}" data-id="${p.id}"><div class="itemrow">${thumb}<div class="itemcontent">${chk(p.id)}<b class="score">${TRI12} ${p.score ?? '?'}</b> <span class="rk">${sl(p.subreddit)}</span>
      <div class="itemtitle">${marks(p.id)}${esc(p.title)}</div><div class="meta">${mAuthors(p)} · ${fmt(p.created_utc)} · ${p.num_comments ?? '?'} comment${p.num_comments === 1 ? '' : 's'}${fl(x).length ? ' · ' + svgFolder(false) + ' ' + esc(fl(x).join(', ')) : ''}</div></div></div></div>`; }).join('')
    : '<p class="muted">' + (all.length ? 'No bookmarked posts match.' : 'Nothing bookmarked yet. Open a post and press Bookmark or Favourite.') + '</p>';
}
async function changeFolder(from, to) {   // rename (to = new name) or delete (to = '')
  const recs = [...saved.values()].filter(r => fl(r).includes(from));
  recs.forEach(r => { r.folders = [...new Set(fl(r).map(x => x === from ? to : x).filter(Boolean))]; if (!to && !(r.bm || r.fav || r.folders.length)) r.bm = true; });   // posts stay saved when a folder is deleted
  await tx(['posts'], 'readwrite', p => recs.forEach(r => p.put(r))); markDirty();
  updateSaveUi(); $('#ffilter').value = to || '__all'; renderSaved();
}
function updFolderTools() { $('#ftools').hidden = ['', '__all', '__none'].includes($('#ffilter').value); }
function updateBulk() {
  updFolderTools();
  $('#bulk').hidden = !selMode;
  $('#selb').textContent = selMode ? 'Done Selecting' : 'Select Multiple';
  $('#bcount').textContent = `${picks.size} selected`;
  { const mb = $('#mergeb'); if (mb) mb.hidden = !(picks.size >= 2 && [...picks].some(i => { const q = postOf(i); return q && !q.merged; })); }
  { const tb = $('#tbbm'), n = picks.size, all = n > 0 && [...picks].every(id => isBm(saved.get(id))); if (tb) { tb.hidden = $('#tbclr').hidden = !n; tb.textContent = all ? `Remove ${n} bookmark${n === 1 ? '' : 's'}` : `Bookmark ${n}`; } }
  $('#bunsave').hidden = mode !== 'saved'; $('#btag').hidden = $('#bexp').hidden = mode !== 'saved';
  $('#bfolder').innerHTML = `<option value="">Add to Folder…</option><option value="__none">Clear All Folders</option>` + (mode === 'saved' && !['', '__all', '__none'].includes($('#ffilter').value) ? `<option value="__rm">Remove from “${esc($('#ffilter').value)}”</option>` : '') +
    folders().map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('') + '<option value="__new">+ New Folder…</option>';
}
function setPick(el, on) {
  const id = el.dataset.id; on ? picks.add(id) : picks.delete(id);
  document.querySelectorAll(`[data-id="${id}"]`).forEach(x => { x.classList.toggle('pick', on); const c = x.querySelector('.pk'); if (c) c.checked = on; });
}
function togglePick(it, shift) {
  const rows = [...document.querySelectorAll(it.classList.contains('card') ? '#wall .card' : '#rows .item')], i = rows.indexOf(it), on = !picks.has(it.dataset.id);
  if (shift && lastPick >= 0 && lastPick < rows.length) rows.slice(Math.min(lastPick, i), Math.max(lastPick, i) + 1).forEach(el => setPick(el, on));
  else setPick(it, on);
  lastPick = i; updateBulk();
}
async function bulkApply(patch, msg) {
  const ids = [...picks]; if (!ids.length) return status('Select posts first.');
  try {
    const need = ids.filter(id => !saved.has(id) && !full.has(id));
    for (let i = 0; i < need.length; i += 100) {
      status(`Fetching posts… ${Math.min(i + 100, need.length)} of ${need.length}`);
      (await getJSON(`${AS}posts/ids?ids=${need.slice(i, i + 100).join(',')}`)).forEach(p => full.set(p.id, p));
    }
    const snap = new Map(ids.map(id => [id, saved.has(id) ? clone(saved.get(id)) : null]));
    const n = await setFlags(ids, patch, full);
    if (n) toast(`${pl(n, 'post')} updated${msg ? ': ' + msg : ''}`, () => restoreRecs(snap));
    status(ids.length > n ? `${ids.length - n} not in the archive.` : '');
  } catch (e) { return status('Couldn’t update posts: ' + e.message); }
  picks.clear(); if (autoSel) { selMode = false; autoSel = false; } updateSaveUi(); redraw();
}
const bulkMove = name => (name && setLastFolder(name), bulkApply(name ? r => ({ bm: true, folders: [...new Set([...fl(r), name])] }) : { folders: [] }, name ? `added to folder "${name}"` : 'folders cleared'));
const bulkToggle = k => bulkApply({ [k]: [...picks].some(id => { const r = saved.get(id); return k === 'bm' ? !isBm(r) : !(r && r.fav); }) }, k === 'bm' ? 'bookmark changed' : 'favourite changed');
async function bulkUnsave() {
  const ids = [...picks].filter(id => saved.has(id)); if (!ids.length) return;
  if (!await askDlg(`Remove ${pl(ids.length, 'post')} from your bookmarks?`)) return;
  const snap = new Map(ids.map(id => [id, clone(saved.get(id))])), cms = new Map();
  for (const id of ids) { const c0 = await tx(['comments'], 'readonly', st0 => st0.get(id)); if (c0) cms.set(id, c0.data); }
  await tx(['posts', 'comments'], 'readwrite', (p, c) => ids.forEach(id => { p.delete(id); c.delete(id); }));
  ids.forEach(id => saved.delete(id)); markDirty(); idx = null; picks.clear(); if (autoSel) { selMode = false; autoSel = false; } updateSaveUi(); renderSaved();
  toast(`Removed ${pl(ids.length, 'post')} from bookmarks`, () => restoreRecs(snap, cms));
}

function personSlot(rr) {   // searching for a person / tag: the tile opens on the first image it was tagged in (-1 = no image-specific tag)
  if (mode !== 'saved' || !rr || !sfApplied.length) return -1;
  const wp = new Set(sfApplied.filter(c => c.k === 'person' && !c.neg).map(c => c.v.toLowerCase())), wt = new Set(sfApplied.filter(c => c.k === 'tag' && !c.neg).map(c => c.v.toLowerCase()));
  if (!wp.size && !wt.size) return -1;
  let best = -1; const look = (o, want) => Object.entries(o || {}).forEach(([k, ns]) => { if (k === '*' || isNaN(+k)) return; if ((ns || []).some(n => want.has(n.toLowerCase())) && (best < 0 || +k < best)) best = +k; });
  look(rr.people, wp); look(rr.itags, wt); return best;
}
function cardHtml(x) {
  const p = x.post, im = getImages(p), js = personSlot(saved.get(p.id)), jj = js >= 0 ? im.findIndex(y => y.s === js) : -1;
  const k0 = jj >= 0 ? jj : (hmiss() || $('#hdel').checked) ? Math.max(0, im.findIndex(y => !isDelSlot(p.id, y.s))) : 0, f = im[k0];
  const rr = saved.get(p.id), bmOn = isBm(rr), fvOn = !!(rr && rr.fav), fo = fl(rr).join(', '), tOn = hasLinks(rr);
  const gOn = hasTP(rr);
  const act = `<div class="cact"><button class="ca${bmOn ? ' on' : ''}" data-a="bm" title="Bookmark">${bmSvg(bmOn)}</button><button class="ca${fvOn ? ' on' : ''}" data-a="fav" title="Favourite">${svgStar(fvOn)}</button><button class="ca${fo ? ' on' : ''}" data-a="folder" title="${fo ? 'Folder: ' + esc(fo) : 'Add to folder'}">${svgFolder(!!fo)}</button><button class="ca${tOn ? ' on' : ''}" data-a="thumb" title="${tOn ? 'Your own images are set' : 'Upload your own images'}">${SV_UP}</button><button class="ca${gOn ? ' on' : ''}" data-a="tag" title="Tags &amp; people (also bookmarks the post)">${SV_TAGB}</button></div>`;
  const nav = im.length > 1 ? `<button class="cnav l" data-d="-1" title="Previous image">${ico('<path d="M15 5l-7 7 7 7"/>')}</button><button class="cnav r" data-d="1" title="Next image">${ico('<path d="M9 5l7 7-7 7"/>')}</button>` : '';
  const flags = '';   // shown at the right of the bottom bar
  const body = f ? imgTag(f, p)
    : `<div class="nb">${p.selftext && !/^\[(removed|deleted)\]$/.test(p.selftext) ? esc(p.selftext.slice(0, 140)) : esc(p.title)}</div>`;
  return `<div class="card${picks.has(p.id) ? ' pick' : ''}${selMode ? ' sel' : ''}" data-id="${p.id}" data-i="${k0}">${chk(p.id)}<div class="cimg">${body}${nav}${p.merged ? `<span class="cmgb" title="Merged post: ${p.merged.parts.length} posts in one">${p.merged.parts.length} posts</span>` : ''}${bmOn && mode === 'ranked' ? `<span class="cbmb" title="Already bookmarked">${bmSvg(true)}</span>` : ''}</div>
    <div class="ctitle"><div class="wt">${esc(p.title)}</div><div class="wm"><span class="wmk">${marks(p.id)}</span><span class="wi">${TRI12} ${p.score ?? '?'}</span><span class="wi">${SV_CMT} ${p.num_comments ?? '?'}</span>${fo ? `<span class="wi wf">${svgFolder(false)} ${esc(fo)}</span>` : ''}</div></div>
    <div class="cbar">${act}${im.length > 1 ? `<span class="ccount">${k0 + 1} / ${im.length}</span>` : ''}${flags}</div></div>`;
}
let expOn = false; try { expOn = localStorage.getItem('expOn') === '1'; } catch (e) { dbg(e); }
function xCardHtml(p, f, j) {   // exploded view: one tile per image, the title only on hover
  return `<div class="card xp${picks.has(p.id) ? ' pick' : ''}" data-id="${p.id}" data-i="${j}" data-rid="${p.id}:${f.s}"><div class="cimg">${imgTag(f, p)}<div class="xt">${esc(p.title)}</div></div></div>`;
}
function explodeTiles(r) {   // one tile per image; a person / tag search (saved posts) keeps only the pictures they are in
    const pc = mode !== 'saved' ? [] : sfApplied.filter(c => !c.neg && (c.k === 'person' || c.k === 'tag')), lo = a => (a || []).map(z => String(z).toLowerCase());
    const slotsOf = (x, im) => {   // searching for a person / tag: only the images they are actually tagged in (a whole-post tag keeps every image)
      if (!pc.length) return im; const r = saved.get(x.post.id) || x;
      const hitS = (c, s) => { const v = c.v.toLowerCase(); return c.k === 'person' ? lo(r.people && r.people['*']).includes(v) || lo(r.people && r.people[s]).includes(v) : (v === FAV.toLowerCase() && !!r.fav) || lo(r.tags).includes(v) || lo(r.itags && r.itags[s]).includes(v); };
      const ok = s => tfAny || pc.every(c => c.plus) ? pc.some(c => hitS(c, s)) : [...new Set(pc.map(c => c.k))].every(k => { const g = pc.filter(c => c.k === k), pl = g.filter(c => !c.plus), pu = g.filter(c => c.plus); return (pl.length && pl.every(c => hitS(c, s))) || pu.some(c => hitS(c, s)); });
      const keep = im.filter(f => ok(f.s)); return keep.length ? keep : im;
    };
    const tiles = []; r.forEach(x => { const p = x.post, im = getImages(p), keep = slotsOf(x, im); if (!im.length && rgBk(p)) tiles.push(cardHtml(x)); im.forEach((f, j) => { if (keep.includes(f) && !((hmiss() || $('#hdel').checked) && isDelSlot(p.id, f.s))) tiles.push(xCardHtml(p, f, j)); }); });
  return tiles;
}
let matchNote = '';
function noteMatches(n) {   // "12 of 290 posts match." on the status line while a search or filter narrows the list
  const note = n === saved.size ? '' : `${n} of ${pl(saved.size, 'post')} ${n === 1 ? 'matches' : 'match'}.`, shown = $('#status').textContent;
  if (note !== matchNote) { if (note || shown === matchNote) status(note, 'saved'); matchNote = note; }
  else if (note && !shown) status(note, 'saved');
}
const NOMATCH = '<p class="muted">No bookmarked posts match.</p><p><button type="button" class="sec" data-clrs>Clear Search</button></p>';
document.addEventListener('click', e => {
  if (!e.target.closest('[data-clrs]')) return;
  sfChips = []; sfApplied = []; ['#cqin', '#sqin'].forEach(s => { $(s).value = ''; }); ['#cti', '#sti'].forEach(s => $(s).classList.remove('has')); sTI.render();
  $('#fclr').click(); $('#kfilter').value = '__all'; $('#ffilter').value = '__all'; renderSaved();
});
function renderWall(r) {
  setHandleH();
  if ($('#hnoimg').checked) r = r.filter(x => wallOk(x.post));
  wallList = r; $('#expb').classList.toggle('on', expOn);
  $('#wcount').textContent = ''; noteMatches(r.length);
  if (expOn) {
    const tiles = explodeTiles(r);
    $('#cols').innerHTML = tiles.length ? tiles.join('') : NOMATCH; layoutFull(); return;
  }
  $('#cols').innerHTML = r.length ? r.map(cardHtml).join('') : NOMATCH;
  layoutFull();
}
const SVG_GRID = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>';
const SVG_ONE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>';
const SKEL = '<div class="card skel" aria-hidden="true"><div class="cimg"></div><div class="cbar"></div></div>';
function syncSkel() {   // grey tiles exist only while a scan is really running (not once it finished, failed or was stopped)
  const cols = $('#cols'); if (!cols) return;
  const had = cols.querySelectorAll('.card.skel'); had.forEach(e => e.remove());
  const want = wallOn && mode === 'ranked' && (st.scanning || st.loading) ? (cols.querySelector('.card') ? 4 : 12) : 0;
  if (want) cols.insertAdjacentHTML('beforeend', SKEL.repeat(want));
  if (had.length || want) layoutFull();
}
function updScan() {   // thin bar under the header + a status pill in the gallery toolbar while a scan is running
  const on = mode === 'ranked' && !!(st.scanning || st.loading); $('#scanbar').hidden = !on; const p = $('#scanst'); if (!p) return; p.hidden = !on;
  syncSkel();
  if (on) $('#scantxt').textContent = `Scanning… ${st.pool.size} post${st.pool.size === 1 ? '' : 's'}${st.cursor && !isNaN(st.cursor) ? ' · back to ' + fmt(st.cursor) : ''}`;
}
$('#scanstop').onclick = () => { st.stop = true; $('#scantxt').textContent = 'Stopping…'; };
function updOwn() { const o = $('#ownb'); if (!o) return; o.hidden = !(mode === 'ranked' && st.cmUser && st.usr); o.classList.toggle('on', !!st.hideOwn); o.textContent = 'Hide Own Posts: ' + (st.hideOwn ? 'On' : 'Off'); }
function updWall() {
  updScan(); updKw(); updOwn(); requestAnimationFrame(fitTop);
  updRsb();
  $('#wallb').hidden = mode === 'ranked' ? !st.pool.size : mode !== 'saved';
  $('#bar2').classList.toggle('empty', mode === 'ranked' && !wallOn && $('#wallb').hidden); updTop();
  const w = $('#wallb'); w.classList.toggle('on', wallOn); w.innerHTML = wallOn ? SVG_ONE : SVG_GRID;
  w.title = wallOn ? 'Gallery view is on (click for the single-post view)' : 'Open gallery view';
  placeTools();
  document.body.classList.toggle('sv', mode === 'saved'); document.body.classList.toggle('wallon', wallOn); alignWallCtl();   // saved mode: the header shows Return to Search + the saved-post search instead of the archive search
}
function alignWallCtl() { alignSv(); }
function alignSv() {   // the saved-posts search field ends exactly above the right edge of Exploded view
  const sb = document.querySelector('#savbar .sacw'), e = $('#expb'); if (!sb || !e || mode !== 'saved') return;
  const er = e.getBoundingClientRect(); if (!er.width) return; sb.style.flex = '0 1 auto'; sb.style.maxWidth = 'none'; sb.style.minWidth = '200px'; sb.style.width = '0px'; const l = sb.getBoundingClientRect().left; sb.style.width = Math.max(160, Math.min(Math.round(er.right - l), sb.parentElement.clientWidth - 220)) + 'px';   // narrow windows: the comment bar keeps 212 px
}
window.addEventListener('resize', () => alignWallCtl());
if (window.ResizeObserver) { const ro = new ResizeObserver(() => alignWallCtl()); ro.observe($('#wallb')); ro.observe($('#expb')); ro.observe(document.body); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => alignWallCtl());
function placeTools() {   // count / sort / filter / infinite scroll live in the header row while browsing saved posts
  const t = $('#ztl'), inHead = mode === 'saved' || (mode === 'ranked' && wallOn), home = inHead ? $('#savrow') : $('#wall .ztool');
  if (t.parentElement !== home) inHead ? home.append(t) : home.prepend(t);
}
function holdTile() {   // the tile you came from goes back to the same spot on screen, even while the tiles re-arrange themselves
  if (!wallOff) return; const o = wallOff, tok = ++holdTok;
  [30, 120, 300, 650, 1100].forEach(ms => setTimeout(() => { if (tok !== holdTok || !wallOn) return; const w = $('#wall'), c = document.querySelector(`#cols .card[data-id="${CSS.escape(o.id)}"]`); if (!c) return; const d = c.getBoundingClientRect().top - w.getBoundingClientRect().top - o.off; if (Math.abs(d) > 1) w.scrollTop += d; }, ms));
}
['wheel', 'touchstart', 'pointerdown'].forEach(t => $('#wall').addEventListener(t, () => { holdTok++; }, { passive: true }));   // the moment you scroll yourself, stop correcting
function wallAnchor() {   // the tile under the pointer and where in it the pointer is
  const t = mx >= 0 ? document.elementFromPoint(mx, my) : null, c = t && t.closest ? t.closest('#cols .card[data-id]') : null; if (!c) return null;
  const r = c.getBoundingClientRect(); return { id: c.dataset.id, rid: c.dataset.rid || '', frac: r.height ? Math.max(0, Math.min(1, (my - r.top) / r.height)) : .5, y: my };
}
function holdAnchor(a) {   // after the layout changes, scroll so the same tile is still under the pointer
  if (!a) return; const tok = ++holdTok;
  [0, 60, 160, 320, 600].forEach(ms => setTimeout(() => { if (tok !== holdTok) return; const c = document.querySelector(a.rid ? `#cols .card[data-rid="${CSS.escape(a.rid)}"]` : `#cols .card[data-id="${CSS.escape(a.id)}"]`); if (!c) return; const r = c.getBoundingClientRect(), d = (r.top + a.frac * r.height) - a.y; if (Math.abs(d) > .5) $('#wall').scrollTop += d; }, ms));
}
function toggleCom() {   // C: hide / show the comments panel without the tile under the pointer jumping away
  const a = wallOn ? wallAnchor() : null, k = 'c'; if (colW[k]) { colPrev[k] = colW[k]; colW[k] = 0; } else colW[k] = colPrev[k] || colDef(k);
  applyCols(); saveCols(); holdAnchor(a);
}
function flashLast() {   // coming back to the gallery: make sure the tile you were on is in view, and flash it
  if (!lastOpened || !wallOn) return; const c = document.querySelector(`#cols .card[data-id="${CSS.escape(lastOpened)}"]`); if (!c) return;
  const w = $('#wall'), r = c.getBoundingClientRect(), wr = w.getBoundingClientRect();
  if (r.top < wr.top + 50 || r.bottom > wr.bottom - 10) c.scrollIntoView({ block: 'center' });
  c.classList.add('lastopen'); setTimeout(() => c.classList.remove('lastopen'), 1800);
}
function updRsb() { const b = $('#rsb'); if (!b) return; b.hidden = !(mode === 'ranked' && !wallOn && !!cur.id && st.pool && st.pool.size > 0); if (!b.innerHTML) b.innerHTML = HB_BACK + 'Back to Results'; }
function updPv() { const a = $('#app'); a.classList.toggle('pv', !!cur.id && !wallOn); a.classList.toggle('rkm', mode === 'ranked'); a.classList.toggle('blankhome', mode === 'ranked' && !wallOn && !cur.id && !st.pool.size); updRsb(); }   // post view: the left column swaps its list controls for this post's buttons
const modeMem = {}, panelMem = {}, searchCache = new Map(), viewed = new Set(), rkCom = new Map(), comPend = new Map();   // this session only
let curKey = '', panelKeyCur = '', vq = 0;
function comGet(id, tries = 3, fresh = false) {   // one request per post at a time; only answers that succeeded are kept; fresh = a Refresh action, ask again
  if (!fresh && rkCom.has(id)) { const c = rkCom.get(id); rkCom.delete(id); rkCom.set(id, c); return Promise.resolve(c); }
  if (!fresh && comPend.has(id)) return comPend.get(id);
  const pr = getJSON(`${AS}comments/tree?link_id=t3_${id}&limit=9999`, tries).then(c => { rkCom.delete(id); rkCom.set(id, c); if (rkCom.size > 150) rkCom.delete(rkCom.keys().next().value); return c; }).finally(() => { if (comPend.get(id) === pr) comPend.delete(id); });
  comPend.set(id, pr); return pr;
}
const syncViewed = () => document.querySelectorAll('.card[data-id],.item[data-id]').forEach(e => e.classList.toggle('viewed', viewed.has(e.dataset.id) && !(cur.id === e.dataset.id && !wallOn)));   // grey once opened and closed
const qViewed = () => { if (!vq) vq = requestAnimationFrame(() => { vq = 0; syncViewed(); }); };
['#cols', '#rows'].forEach(q => new MutationObserver(qViewed).observe($(q), { childList: true }));
const SUI = ['sortby', 'onlyimg', 'hnoimg', 'sf'];
const skey = o => JSON.stringify([o.sub, o.usr, o.kw, o.ckw, o.after, o.to, o.cmUser ? 'c' : '', o.kwLocal ? 'l' : ''].map(x => String(x || '').toLowerCase()));
function snapSearch() {   // remember how the search we are leaving looked: scroll position and filters
  const e = curKey && searchCache.get(curKey); if (!e || e.st !== st) return;
  e.ui = { wallY: wallOn ? $('#wall').scrollTop : wallY, listY: $('#list').scrollTop, f: Object.fromEntries(SUI.map(i => { const x = $('#' + i); return [i, x.type === 'checkbox' ? x.checked : x.value]; })) };
}
function trimSearch() { while (searchCache.size > 10) { const k = [...searchCache.keys()].find(x => x !== curKey); searchCache.delete(k); } }
function restoreSearch(key, hit) {   // back to a search from earlier in this session: no new request
  if (st !== hit.st) st.stop = true;
  st = hit.st; curKey = key; searchCache.delete(key); searchCache.set(key, hit);
  const u = hit.ui || {}, f = u.f || {};
  syncSort(); Object.entries(f).forEach(([i, v]) => { const x = $('#' + i); if (x) { if (x.type === 'checkbox') x.checked = v; else x.value = v; } }); syncSort();
  $('#subpop').innerHTML = ''; $('#subpop')._sig = ''; qRan = qNow(); rqSave({ ...qObj(), cm: !!st.cmUser });
  cwId = null; wallY = u.wallY || 0; showWall(true); nav('#search'); renderList(); updTop(); summary();
  rstatus('Previous search restored. ' + statusMem.ranked);
  const t = ++holdTok; [0, 80, 250].forEach(ms => setTimeout(() => { if (t === holdTok && wallOn && st === hit.st) { $('#wall').scrollTop = u.wallY || 0; $('#list').scrollTop = u.listY || 0; } }, ms));
  setTimeout(poke, 300);
}
let retView = 'none', retId = null;
function updSavedBtn() {   // saved mode: from one post, "Return to gallery"; plus an orange way back to wherever the archive search was left
  const b = $('#savedb'); if (!b) return; const rb = $('#retb');
  if (mode === 'saved') { b.innerHTML = HB_BACK + 'Back to Gallery'; b.style.display = wallOn ? 'none' : ''; }
  else { b.innerHTML = HB_BM + 'Bookmarked Posts'; b.style.display = ''; }
  b.classList.remove('on', 'rs');
  if (rb) { rb.hidden = !(mode === 'saved' && wallOn); rb.innerHTML = retView === 'post' ? HB_BACK + 'Back to Post' : retView === 'gallery' ? HB_BACK + 'Back to Results' : HB_FIND + 'Search Archive'; }
}
$('#retb').onclick = () => {
  const v = retView, id = retId; goSearch();
  if (v === 'post' && id) openPost(id); else if (v === 'gallery') showWall(true); else { const f = $('#link'); f && f.focus(); }
};
/* the gallery only covers the post view, so anything playing there has to be stopped by hand (the Reddit sound file follows its video's pause) */
function galQuiet() {
  document.querySelectorAll('#gal video, #gal audio').forEach(v => v.pause());
  document.querySelectorAll('#gal iframe[src]').forEach(f => { if (f.getAttribute('src') !== 'about:blank') { f.dataset.back = f.getAttribute('src'); f.src = 'about:blank'; } });
}
function galBack() { document.querySelectorAll('#gal iframe[data-back]').forEach(f => { f.src = f.dataset.back; delete f.dataset.back; }); }
$('#gal').addEventListener('play', e => { if (wallOn) e.target.pause(); }, true);   // a video that only finishes loading after you have left
function showWall(on) {
  const w = $('#wall'); if (!on && wallOn) { wallY = w.scrollTop; const lc = lastOpened && document.querySelector(`#cols .card[data-id="${CSS.escape(lastOpened)}"]`); wallOff = lc ? { id: lastOpened, off: lc.getBoundingClientRect().top - w.getBoundingClientRect().top } : null; }   // remember where the tile you opened sat on screen
  wallOn = on && (mode === 'saved' || mode === 'ranked');
  try { swapComView(); } catch (e) { dbg(e); } qViewed();
  $('#app').classList.toggle('wallmode', wallOn); wallOn ? galQuiet() : galBack(); updPv(); updSavedBtn(); if (!wallOn) cwId = null; else if ((mode === 'saved' || mode === 'ranked') && !cwId) { $('#chead').innerHTML = ''; $('#cbody').innerHTML = '<p class="muted">Hover over a post to see its comments.</p>'; }
  setTimeout(alignSv, 30);
  updWall();
  if (wallOn) { w.scrollTop = wallY; layoutFull(); holdTile(); setTimeout(flashLast, 120); }
}
function setWall(v) {
  wallV = Math.max(0, Math.min(100, v)); try { localStorage.setItem('wallV', wallV); } catch (e) { dbg(e); } { const wp2 = $('#wpct'); if (wp2) wp2.textContent = scalePct(wallV) + '%'; }
  $('#cols').style.setProperty('--cw', Math.round(190 + wallV * 3.2) + 'px'); $('#wz').value = wallV; layoutFull();
}

const QF = ['link', 'sub', 'usr', 'kw', 'ckw', 'from', 'to', 'preset', 'sf'], qStash = {};
function swapQueries(from, to) {   // the Arctic Shift search boxes and the saved-posts search keep what you typed separately
  const k = x => x === 'saved' ? 'saved' : 'search'; if (k(from) === k(to)) return;
  qStash[k(from)] = Object.fromEntries(QF.map(i => [i, $('#' + i) ? $('#' + i).value : '']));
  const o = qStash[k(to)] || {}; QF.forEach(i => { const e = $('#' + i); if (e) { e.value = k(to) === 'saved' ? (o[i] || '') : (o[i] != null ? o[i] : e.value); e.dispatchEvent(new Event('input')); } });
}
function setMode(m) {
  const was = mode; if (was === 'ranked' && m === 'saved') { retView = wallOn ? 'gallery' : (cur.post && cur.id ? 'post' : (st.pool && st.pool.size ? 'gallery' : 'none')); retId = cur.id || null; }
  if (was !== m) { if (was === 'ranked') snapSearch(); modeMem[was] = { sort: $('#sortby').value, y: wallOn ? $('#wall').scrollTop : wallY }; swapQueries(was, m); }
  mode = m; $('#status').textContent = statusMem[m] || ''; picks.clear(); lastPick = -1; if (was !== m) { $('#sortby').value = (modeMem[m] && modeMem[m].sort) || (m === 'saved' ? 'saved' : 'score'); wallY = (modeMem[m] && modeMem[m].y) || 0; } else if (m !== 'saved' && /^saved/.test($('#sortby').value)) $('#sortby').value = 'score';
  syncSort(); { const so = $('#sortby').selectedOptions[0]; if (so && so.disabled) { $('#sortby').value = m === 'saved' ? 'saved' : 'score'; syncSort(); } } $('#sctl').hidden = m !== 'saved'; $('#rtools').hidden = m !== 'ranked';  $('#sent').style.display = m === 'ranked' ? '' : 'none';
  showWall(m === 'saved' || (m === 'ranked' && was === 'ranked' && wallOn)); updateSaveUi(); if (m === 'saved') renderSaved(); else renderList();
  if (m === 'ranked' && qRan === null) $('#wcount').textContent = 'No search yet';
  if (wallOn && was !== m) { const y = wallY, t = ++holdTok; [0, 80, 250].forEach(ms => setTimeout(() => { if (t === holdTok && wallOn && mode === m) $('#wall').scrollTop = y; }, ms)); }
}
const hdb = () => new Promise((res, rej) => { const r = indexedDB.open('av-handles', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const hget = async (k = 'saves') => { try { const db = await hdb(); return await new Promise(res => { const q = db.transaction('h').objectStore('h').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } };
const hset = async (v, k = 'saves') => { const db = await hdb(); return new Promise((res, rej) => { const t = db.transaction('h', 'readwrite'); t.objectStore('h').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
async function pickSaves() { const d = await window.showDirectoryPicker({ mode: 'readwrite', id: 'rav-saves', startIn: 'documents' }); await hset(d); return d; }
const stamp = (d, sec) => { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}${sec ? '-' + z(d.getSeconds()) : ''}`; };
const saveBlob = (posts, comments, meta = { people: pmeta, ageRules, keywords: kwords }) => SF.blob(SF.pack({ exportedAt: new Date().toISOString(), posts, comments, meta }));
function metaFor(posts) {   // ages for an export of some posts: only the people tagged in them, plus the age rules
  const names = new Set(), add = r => r && Object.values(r.people || {}).flat().forEach(n => names.add(String(n).toLowerCase()));
  posts.forEach(r => { add(r); ((r.post && r.post.merged && r.post.merged.parts) || []).forEach(q => add(q.rec)); });
  const keys = new Set([...names].map(n => 'person|' + n)), tags = r => r && [...(r.tags || []), ...Object.values(r.itags || {}).flat()].forEach(t => keys.add(kwKey('tag', t)));
  posts.forEach(r => { tags(r); ((r.post && r.post.merged && r.post.merged.parts) || []).forEach(q => tags(q.rec)); });
  return { people: Object.fromEntries(Object.entries(pmeta).filter(([k]) => names.has(k))), ageRules, keywords: Object.fromEntries(Object.entries(kwords).filter(([k]) => keys.has(k))) };
}
async function exportSaved() {
  const [posts, comments] = await Promise.all([tx(['posts'], 'readonly', s => s.getAll()), tx(['comments'], 'readonly', s => s.getAll())]);
  let out; try { out = await saveBlob(posts, comments); } catch (e) { dbg(e); return status('Couldn’t save: ' + e.message); }
  const data = out.data;
  const name = `saved-reddit-posts_${stamp(new Date(), true)}${out.ext}`;
  if (window.showDirectoryPicker) {
    try {
      let dir = await hget();
      if (dir && (await dir.queryPermission({ mode: 'readwrite' })) !== 'granted' && (await dir.requestPermission({ mode: 'readwrite' })) !== 'granted') dir = null;
      if (!dir) { status('Choose your “saves” folder (one time only).'); dir = await pickSaves(); }
      const w = await (await dir.getFileHandle(name, { create: true })).createWritable(); await w.write(data); await w.close(); clearDirty();
      return status(`Saved ${pl(posts.length, 'post')} to “${dir.name} › ${name}”.`);
    } catch (e) { if (e.name === 'AbortError') return status('Save cancelled.'); if (e.name === 'NotFoundError') { status('Saves folder not found. Choose it again, then press Save.'); checkSavesFolder(); return; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; a.click(); clearDirty();
  status(`Saved ${name} to Downloads. Move it into your saves folder.`);
}
async function importSaved(e) {
  const f = e.target.files[0]; if (!f) return; e.target.name = f.name;
  try {
    const j = SF.unpack(JSON.parse(await SF.text(f)));
    (j.posts || []).forEach(x => { normRec(x); if (!x.folders.length) x.folders = [...fl(saved.get(x.id))]; });
    if (j.meta) { Object.entries(j.meta.people || {}).forEach(([k, v]) => { if (!pmeta[k]) pmeta[k] = v; }); savePmeta(); (j.meta.ageRules || []).forEach(r => { if (!ageRules.some(x => x.name === r.name)) ageRules.push(r); }); saveRules(); Object.entries(j.meta.keywords || {}).forEach(([k, v]) => { if (!kwords[k] && Array.isArray(v)) kwords[k] = v; }); saveKw(); }
    idx = null;
    await tx(['posts', 'comments'], 'readwrite', (p, c) => { (j.posts || []).forEach(x => p.put(x)); (j.comments || []).forEach(x => c.put(x)); });
    await loadSaved(); if (mode === 'saved') renderSaved(); status(`Loaded ${pl((j.posts || []).length, 'post')} from “${e.target.name || 'file'}”.`);
  } catch (err) { status('Load failed: ' + (err instanceof SyntaxError ? 'That save is damaged or cut off.' : err.message)); }
  e.target.value = '';
}

/* ---------- viewer: gallery left, comments right ---------- */
const zpx = v => v >= 100 ? '100%' : Math.round(60 * Math.pow(20, v / 100)) + 'px';
let commentScale = 100;
try { commentScale = +(localStorage.getItem('commentScale') ?? 100); } catch (e) { dbg(e); }
function setCommentScale(v) {
  commentScale = Math.max(60, Math.min(180, v));
  try { localStorage.setItem('commentScale', commentScale); } catch (e) { dbg(e); }
  $('#com').style.setProperty('--comment-scale', commentScale / 100);
}
setCommentScale(commentScale);
const scalePct = v => Math.round(50 * Math.pow(4, v / 100));   // slider ends read 50% and 200%, the middle 100%
function setZoom(v) {
  zoomV = Math.max(0, Math.min(100, v)); { const zp = $('#zpct'); if (zp) zp.textContent = scalePct(zoomV) + '%'; } try { localStorage.setItem('zoomV', zoomV); } catch (e) { dbg(e); }
  document.querySelectorAll('.gal-grid').forEach(g => g.style.setProperty('--zs', zpx(zoomV)));
  layoutGal();
}
let tok = 0;
async function openPost(id, push = true, opts = {}) {
  viewed.add(id);
  lastOpened = id;
  if (push) nav('#post/' + id);
  const my = ++tok; st.sel = id; cur = { id, post: null, comments: null }; cSelMode = false; cSel.clear(); showWall(false);
  document.querySelectorAll('.item').forEach(e => e.classList.toggle('on', e.dataset.id === id));
  $('#gal').innerHTML = '<p class="muted">Loading post…</p>'; $('#chead').innerHTML = ''; $('#cbody').innerHTML = ''; updateSaveUi(); updPv();
  clearFail(); let pe = null, ce = null;
  try {
    const offline = saved.has(id);
    let p = offline ? saved.get(id).post : full.get(id), c = null, src = '';
    if (!offline && opts.reddit && avOn()) {   // pasted link: Reddit first, through the extension
      const t = await avThread(id); if (my !== tok) return;
      if (t) { p = t.post; src = t.src; full.set(id, p); if (t.comments) rkCom.set(id, t.comments); else rkCom.delete(id); }
    }
    if (offline) { const r = await tx(['comments'], 'readonly', s => s.get(id)); c = r ? r.data : null; }
    if (!p) { try { p = (await getJSON(`${AS}posts/ids?ids=${id}`, 2))[0]; if (p) full.set(id, p); } catch (e) { pe = e; } }
    if (my !== tok) return;
    if (!p && !pe) { $('#gal').innerHTML = '<p>That post is not in the Arctic Shift archive.</p>'; return; }
    if (p) { cur.post = p; renderPost(p); updateSaveUi(); } else { $('#gal').innerHTML = ''; showFail(pe, null); }   // post failed: say so now, comments are tried next
    if (c === null) {
      $('#cbody').innerHTML = '<p class="muted">Loading comments…</p>';
      try { c = await comGet(id, 3); } catch (e) { ce = e; }
      if (my !== tok) return;
      if (c && saved.has(id)) { const o = cleanAll(c); c = o.nodes; idx = null; tx(['comments'], 'readwrite', s => s.put({ id, data: c })); setFlags([id], { cdelN: o.st.del }, null, true); }
    }
    cur.cfail = ce;
    if (c) { cur.comments = c; renderComments(c); } else $('#cbody').innerHTML = '';
    if (pe || ce) showFail(pe, ce);
    return src;
  } catch (e) { if (my === tok) $('#gal').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}

let cOP = null, cSelMode = false, cSel = new Set(), cGone = new Set();
let descOpen = true; try { descOpen = localStorage.getItem('descOpen') !== '0'; } catch (e) { dbg(e); }
function renderChead(p) {   // the post's own text lives at the top of the comments column and can be folded away
  const t = p && p.selftext && !/^\[(removed|deleted)\]$/.test(p.selftext) ? p.selftext : '';
  $('#chead').innerHTML = t ? `<a href="#" id="dtog" class="dtog" title="Show / hide the post description">${descOpen ? '▾' : '▸'} Post description</a>${descOpen ? `<div class="body">${esc(t)}</div>` : ''}` : '';
}
const SV_DOTS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
function pmHtml() {   // the ⋯ menu in the middle panel (same actions as the left bar)
  const rec = cur.id && saved.get(cur.id), bm = isBm(rec), fv = !!(rec && rec.fav), nf = fl(rec).length;
  const row = (a, ic, t, on, extra) => `<button type="button" class="sec pmi${on ? ' on' : ''}${extra || ''}" data-pm="${a}">${ic}<span>${t}</span></button>`;
  return row('save', bmSvg(bm), bm ? 'Bookmarked' : 'Bookmark', bm) + row('fav', svgStar(fv), 'Favourite', fv) + row('folder', svgFolder(nf > 0), nf ? `Folders (${nf})` : 'Folder', nf > 0, ' fbtn') + row('thumb', SV_UP, 'Upload image', hasLinks(rec)) + row('note', SV_NOTE, hasNote(rec) ? 'Edit note' : 'Add note', hasNote(rec)) + (rec && rec.post && rec.post.merged ? row('split', SV('<path d="M12 21v-7M12 14L5.5 6.5M12 14l6.5-7.5M5.5 6.5v4M5.5 6.5h4M18.5 6.5v4M18.5 6.5h-4"/>'), 'Split post') : '');
}
function ageBtnHtml() {   // the cake button next to ⋯: one click shows / hides every age and birthday under the images
  const r = cur.id && saved.get(cur.id); if (!r) return '';
  const ns = [...new Set(Object.values(r.people || {}).flat())].filter(n => bdayOf(n)); if (!ns.length) return '';
  const on = ns.some(n => !(pmeta[n.toLowerCase()] || {}).h);
  return `<button type="button" id="pmage" class="circ${on ? ' on' : ''}" title="${on ? 'Hide' : 'Show'} ages and birthdays" aria-pressed="${on}">${SV_CAKE.replace(/width="13" height="13"/, 'width="17" height="17"')}</button>`;
}
function tagBtnHtml() {   // tags & people button between the cake and the dots
  const r = cur.id && saved.get(cur.id);
  return `<button type="button" id="gtagb" class="circ${hasTP(r) ? ' on' : ''}" title="Tags &amp; people" aria-label="Tags and people">${SV_TAGB.replace(/width="\d+" height="\d+"/, 'width="17" height="17"')}</button>`;
}
function updPm() { const pop = $('#pmpop'); if (pop) pop.innerHTML = pmHtml(); }

/* ===== merged posts: several posts saved as one =====
   post.merged = { parts: [{ id, title, author, subreddit, score, created_utc, permalink, post, rec, comments }], order }
   Every image / clip keeps a permanent slot (its position in mergedRaw); post.merged.order is the order it is SHOWN in.
   The order of usernames and comments follows the order of the images. */
function mOrdered(p, out) {
  const pos = new Map((p.merged.order || []).map((s, i) => [s, i]));
  return out.map((x, i) => [x, i]).sort((a, b) => (pos.has(a[0].s) ? pos.get(a[0].s) : 1e6 + a[1]) - (pos.has(b[0].s) ? pos.get(b[0].s) : 1e6 + b[1])).map(a => a[0]);
}
function mPartOrder(p) {   // posts in the order their first image appears
  const raw = getImagesRaw(p), byId = new Map(p.merged.parts.map(q => [q.id, q])), seen = [];
  for (const x of getImages(p)) { const q = raw[x.s] && byId.get(raw[x.s].part); if (q && !seen.includes(q)) seen.push(q); }
  p.merged.parts.forEach(q => { if (!seen.includes(q)) seen.push(q); });
  return seen;
}
const uniq = (arr, key) => { const seen = new Set(); return arr.filter(x => { const k = String(key(x) || '').toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };   // first appearance wins, case-insensitive
const mSubs = p => uniq(mPartOrder(p), q => q.subreddit).map(q => q.subreddit);
const mAuthors = p => p.merged ? uniq(mPartOrder(p), q => q.author).map(q => ul(q.author, q.subreddit)).join(', ') : ul(p.author, p.subreddit);
const mAuthorsText = p => (p.merged ? p.merged.parts.map(q => q.author).join(' ') : p.author || '').toLowerCase();
const mLink = q => 'https://www.reddit.com' + (q.permalink || `/comments/${q.id}/`);
const mTitleRow = q => q ? `<div class="gtt"><a href="${esc(mLink(q))}" target="_blank" rel="noopener" title="Open the original post on Reddit">${esc(q.title)}</a></div>` : '';
const mCmp = (a, b) => (b.score ?? 0) - (a.score ?? 0) || (a.created_utc ?? 0) - (b.created_utc ?? 0) || String(a.title).localeCompare(String(b.title));   // score, then date (oldest first), then A-Z
function mBuildComments(p) {   // post by post in image order; inside each post: score, then date, then name
  const out = [];
  for (const q of mPartOrder(p)) {
    const roots = (q.comments || []).filter(n => n.kind !== 'more' && n.data && n.data.body != null)
      .sort((a, b) => (b.data.score ?? 0) - (a.data.score ?? 0) || (a.data.created_utc ?? 0) - (b.data.created_utc ?? 0) || String(a.data.author).localeCompare(String(b.data.author)));
    out.push({ kind: 'mpart', data: { id: q.id, title: q.title, author: q.author, subreddit: q.subreddit, n: roots.length } }, ...roots);
  }
  return out;
}
function clipOverlay(q, x) {   // a RedGifs clip inside a merged post: player laid over the clip's preview picture (the tile is sized like an image)
  const id = x.rg, dead = rgDead.has(id), rv = rdVid(q.post), ar = x.w && x.h ? x.w / x.h : 16 / 9, useRd = !!rv && (dead || rgPref.has(id));
  const media = useRd ? `<video class="rg" data-rd="1" data-rg="${id}" data-ar="${ar}" src="${esc(rv)}" controls loop muted playsinline autoplay></video>` : `<iframe class="rg" data-rg="${id}" data-ar="${ar}" src="https://www.redgifs.com/ifr/${id}" allowfullscreen loading="lazy"></iframe>`;
  const tog = rv ? `<button type="button" class="sec rgtog" title="${useRd ? 'Back to the RedGifs version (with sound)' : 'Play the copy Reddit kept (no sound)'}">${useRd ? (dead ? 'Retry RedGifs' : 'Play RedGifs') : 'Play Reddit’s copy'}</button>` : '';
  return tog + media;
}
let tgMergeIds = null;
async function doMerge(ids, name, d) {
  status('Merging…'); const parts = [], oldIds = [];
  for (const id of ids) {
    const p = postOf(id); if (!p) continue; const r = saved.get(id); if (r) oldIds.push(id);
    if (p.merged) { mSplitRecs(r).forEach((rr, i) => { const q = p.merged.parts[i]; if (!parts.some(z => z.id === q.id)) parts.push({ ...q, rec: rr, comments: q.comments }); }); continue; }   // a merged post joins as the posts it was made from
    if (parts.some(z => z.id === id)) continue;   // the same post twice (e.g. a search tile of a post that is already inside a merged one)
    let c = null;
    if (r) { try { const x = await tx(['comments'], 'readonly', s0 => s0.get(id)); c = x ? x.data : null; } catch (e) { dbg(e); } }
    if (!c) c = rkCom.get(id) || null;
    if (!c) { status(`Merging… fetching comments (${parts.length + 1}/${ids.length})`); try { c = await comGet(id, 2); } catch (e) { c = []; } }
    parts.push({ id, title: p.title, author: p.author, subreddit: p.subreddit, score: p.score, created_utc: p.created_utc, permalink: p.permalink, post: p, rec: r ? clone(r) : null, comments: c });
  }
  if (parts.length < 2) return status('Nothing to merge.');
  parts.sort(mCmp);
  const mid = 'mg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), strip = r => { if (!r) return null; const c = clone(r); delete c.post; return c; };
  const SP = { id: mid, title: name || parts[0].title, subreddit: parts[0].subreddit || '', author: parts[0].author, created_utc: Math.min(...parts.map(q => +q.created_utc || Date.now() / 1000)), score: parts.reduce((a, q) => a + (+q.score || 0), 0), num_comments: parts.reduce((a, q) => a + (+(q.post && q.post.num_comments) || 0), 0), permalink: '', url: '', selftext: '',
    merged: { v: 1, order: null, parts: parts.map(q => ({ id: q.id, title: q.title, author: q.author, subreddit: q.subreddit, score: q.score, created_utc: q.created_utc, permalink: q.permalink, post: q.post, rec: strip(q.rec), comments: q.comments })) } };
  const folders = [...new Set(parts.flatMap(q => (q.rec && q.rec.folders) || []))];
  const rec = { id: mid, post: SP, savedAt: Date.now(), bm: true, fav: false, folders, tags: [...(d.tags || [])], people: mergePeople({}, d.people || {}), itags: {}, pdate: d.pdate || '', idates: {}, note: '', pins: [...new Set(parts.flatMap(q => (q.rec && q.rec.pins) || []))] }; normRec(rec);
  const snap = new Map([[mid, null], ...oldIds.map(i => [i, clone(saved.get(i))])]), cms = new Map();
  for (const i of oldIds) { try { const x = await tx(['comments'], 'readonly', s0 => s0.get(i)); if (x) cms.set(i, x.data); } catch (e) { dbg(e); } }
  try { await tx(['posts', 'comments'], 'readwrite', (pp, cc) => { pp.put(rec); cc.put({ id: mid, data: mBuildComments(SP) }); oldIds.forEach(i => { pp.delete(i); cc.delete(i); }); }); } catch (e) { return status('Couldn’t merge: ' + e.message); }
  saved.set(mid, rec); oldIds.forEach(i => saved.delete(i)); markDirty(); idx = null; nameCnt = null; updateSaveUi();
  $('#bnone').click(); redraw();
  status(''); toast(`Merged ${parts.length} posts into one`, () => restoreRecs(snap, cms));
}
function mSplitRecs(rec) {   // the individual records, as if each post had been saved normally
  const p = rec.post, raw = getImagesRaw(p), out = [], un = (a, b) => [...new Set([...(a || []), ...(b || [])])];
  p.merged.parts.forEach((q, qi) => {
    const r = q.rec ? clone(q.rec) : { id: q.id, savedAt: Date.now(), bm: true, fav: false, folders: [], tags: [], people: {}, itags: {}, pdate: '', idates: {} };
    r.id = q.id; r.post = q.post; r.bm = true; r.savedAt = Date.now(); normRec(r);
    r.tags = un(r.tags, rec.tags); r.folders = un(r.folders, rec.folders); r.fav = !!(r.fav || rec.fav); r.pins = un(r.pins, rec.pins);
    r.people = clone(r.people || {}); if ((rec.people['*'] || []).length) r.people['*'] = un(r.people['*'], rec.people['*']);
    if (!r.pdate && rec.pdate) r.pdate = rec.pdate; r.itags = clone(r.itags || {}); r.idates = clone(r.idates || {}); r.links = [...(r.links || [])];
    raw.forEach((x, s) => {   // tags / people / dates given to one image go back onto that image of its own post
      if (x.part !== q.id) return; const k = x.pk;
      if ((rec.itags || {})[s]) r.itags[k] = un(r.itags[k], rec.itags[s]); if ((rec.people || {})[s]) r.people[k] = un(r.people[k], rec.people[s]);
      if ((rec.idates || {})[s]) r.idates[k] = rec.idates[s]; if ((rec.links || [])[s]) r.links[k] = rec.links[s];
    });
    if (qi === 0) { const own = getImagesRaw(q.post).length; (rec.links || []).forEach((l, s) => { if (l && s >= raw.length) r.links[own + (s - raw.length)] = l; }); if (rec.note) r.note = [r.note, rec.note].filter(Boolean).join('\n\n'); }
    while (r.links.length && !r.links[r.links.length - 1]) r.links.pop(); if (!r.links.length) delete r.links;
    out.push(r);
  });
  return out;
}
async function splitMerged(id) {
  const rec = saved.get(id); if (!rec || !rec.post.merged) return; const recs = mSplitRecs(rec), parts = rec.post.merged.parts, cdata = mBuildComments(rec.post);
  try { await tx(['posts', 'comments'], 'readwrite', (pp, cc) => { pp.delete(id); cc.delete(id); recs.forEach((r, i) => { pp.put(r); if (parts[i].comments) cc.put({ id: r.id, data: parts[i].comments }); }); }); } catch (e) { return status('Couldn’t split: ' + e.message); }
  saved.delete(id); recs.forEach(r => saved.set(r.id, r)); markDirty(); idx = null; nameCnt = null;
  showWall(true); updateSaveUi(); redraw();
  toast(`Split into ${recs.length} posts, each bookmarked`, async () => {
    try { await tx(['posts', 'comments'], 'readwrite', (pp, cc) => { recs.forEach(r => { pp.delete(r.id); cc.delete(r.id); }); pp.put(rec); cc.put({ id, data: cdata }); }); } catch (e) { return status('Couldn’t undo: ' + e.message); }
    recs.forEach(r => saved.delete(r.id)); saved.set(id, rec); markDirty(); idx = null; updateSaveUi(); redraw(); status('Undone.');
  });
}
async function applyMergedImages(vals, files) {   // Upload images window of a merged post: the order of the rows is the order of the images
  const id = thId, p = postOf(id), r0 = saved.get(id), raw = getImagesRaw(p), rows = [...$('#throws').children];
  for (let i = 0; i < files.length; i++) if (files[i]) { try { vals[i] = await fileToData(files[i]); } catch (e) { vals[i] = ''; } }
  let next = Math.max(raw.length, ((r0 && r0.links) || []).length); const L = [], order = [];
  rows.forEach((d, i) => { let sl0 = d._mi; if (sl0 == null) { if (!vals[i]) return; sl0 = next++; } order.push(sl0); if (vals[i]) L[sl0] = vals[i]; });
  for (let i = 0; i < L.length; i++) if (L[i] === undefined) L[i] = ''; while (L.length && !L[L.length - 1]) L.pop();
  const old = (r0 && r0.links) || [], changed = []; for (let i = 0; i < Math.max(old.length, L.length); i++) if ((old[i] || '') !== (L[i] || '')) changed.push(i);
  $('#thdlg').close();
  for (const s0 of changed) { const o = locOf(id, s0); if (o && imgDir) { await imgDir.removeEntry(o.name).catch(() => {}); URL.revokeObjectURL(o.url); localImgs.get(id).delete(s0); } const v = delSlots.get(id); if (v) { v.delete(s0); saveDel(); } }
  badImg.delete(id); saveBad(); p.merged.order = order;
  await setFlags([id], { links: L, post: p }, null, true); const cd = mBuildComments(p);
  try { await tx(['comments'], 'readwrite', c => c.put({ id, data: cd })); } catch (e) { dbg(e); }
  if (cur.id === id) { cur.comments = cd; renderPost(p); renderComments(cd); updateSaveUi(); }
  status('Image order saved.');
}
$('#mergeb').onclick = () => {
  const ids = [...picks].filter(i => postOf(i)); if (ids.length < 2) return;
  const first = ids.map(postOf).flatMap(p => p.merged ? p.merged.parts : [p]).sort(mCmp)[0];
  tgMergeIds = ids; openTagDlg(null, null, ids);
  $('#tgname').value = first ? first.title : ''; $('#tgname').focus(); $('#tgname').select();
};
$('#tgdlg').addEventListener('close', () => { tgMergeIds = null; });

function renderPost(p) {
  const every = getImages(p).filter(x => x.vl || !(hmiss() && isDelSlot(p.id, x.s))), im = every.filter(x => !x.tbo), rawN = getImagesRaw(p).length, link = 'https://www.reddit.com' + (p.permalink || `/comments/${p.id}/`);
  const ext = p.url && !/reddit\.com|redd\.it/.test(p.url) ? ` · <a href="${esc(p.url)}" target="_blank" rel="noopener">linked page</a>` : '';
  const pm = pvMem.get(p.id);   // a post you have already sized this session comes back as you left it; a new one opens auto-fitted
  if (pm) { galManual = pm.manual; galMode = pm.mode; galBest = pm.best; if (pm.manual) zoomV = pm.zoom; } else { galManual = false; galMode = 1; galBest = true; }
  if (SET.alwaysEq && !eqOn) { eqOn = true; try { localStorage.setItem('eqH2', '1'); } catch (e) { dbg(e); } }
  gClear(); $('#gal').scrollTop = 0; renderChead(p);
  const M = !!p.merged, rawL = M ? getImagesRaw(p) : null, byId = M ? new Map(p.merged.parts.map(q => [q.id, q])) : null, partOf = x => M && rawL[x.s] ? byId.get(rawL[x.s].part) : null;
  const ages = im.map(x => ageText(p, x.s)), caps = im.some(x => x.c), bars = M || caps || ages.some(Boolean), wrap = bars || im.some(x => x.s >= rawN);   // captions / ages get a black bar under every image; images you added get a little badge
  const r0 = saved.get(p.id), when = r0 && r0.pdate ? `<span title="Originally published ${isoFmt(r0.pdate)} (you set this; posted on Reddit ${fmt(p.created_utc)})">${isoFmt(r0.pdate)}</span>` : fmt(p.created_utc);
  const clip = x => M && x.rg && !(rgDead.has(x.rg) && !rdVid(partOf(x).post)), pv = playOf(p), rgs = M ? { html: '', noGrid: false } : pv ? { html: `<div class="rgbox"><div class="rgin"><video class="rg nv" data-ar="${p.media?.reddit_video?.width / p.media?.reddit_video?.height || (im[0]?.w / im[0]?.h) || 16 / 9}" src="${esc(pv.u)}" controls loop playsinline></video></div>${ageText(p, 0)}</div>`, noGrid: true } : rgPost(p, im);
  // every video (the post's own, Turbo, RedGifs, a video file) is an ordinary tile in the order of "Upload media": the player sits over a picture of its shape, like a clip in a merged post
  const mainVid = !M && !!rgs.noGrid, tileMode = mainVid && (every.some(x => x.vl) || im.length > 1), items = []; let first = true;
  if (tileMode && !im.length) items.push({ kind: 'main' });
  every.forEach(x => {
    if (!x.tbo) { if (tileMode && first) items.push({ kind: 'main', x }); else if (!mainVid || tileMode) items.push({ kind: 'img', x, i: im.indexOf(x) }); first = false; }
    if (x.vl) items.push({ kind: 'vl', x });
  });
  const showGrid = items.length > 0 && (!mainVid || tileMode), anyV = items.some(t => t.kind !== 'img');
  const vtile = it => {
    const x = it.x, vl = x && x.vl, ar = it.kind === 'main' ? (postAr(p) || (x && x.w && x.h ? x.w / x.h : 16 / 9)) : ((vl.k === 'turbo' && turboArs.get(vl.id)) || postAr(p) || 16 / 9), w = Math.round(ar * 1000), h = 1000; let media;
    if (it.kind === 'main') media = pv ? `<video class="rg nv" data-ar="${ar}" src="${esc(pv.u)}" controls loop playsinline></video>` : clipOverlay({ post: p }, { rg: rgIdOf(p), w, h });
    else if (vl.k === 'turbo') media = turboFrame(vl.id, 'rg').replace('<iframe ', `<iframe data-tb="${vl.id}" `);
    else if (vl.k === 'rg') media = clipOverlay({ post: {} }, { rg: vl.id, w, h });
    else media = `<video class="rg vf" data-ar="${ar}" src="${esc(vl.u)}" controls loop playsinline></video>`;
    return `<figure class="gi nobar"><div class="gimg" style="--ar:${w}/${h}"><img src="${phSrc(ar)}" alt="" data-p="${esc(p.id)}" data-w="${w}" data-h="${h}" style="aspect-ratio:auto ${w}/${h}">${media}</div></figure>`;
  };
  $('#gal').innerHTML = `<div class="ptop"><div class="pleft"><h2 class="ptitle">${esc(p.title)}</h2>`
    + `<div class="ghead"><div class="gmeta"><div class="gm1"><b class="score">${TRI12} ${p.score ?? '?'}</b><span class="wi ccn" title="Comments">${SV_CMT} ${p.num_comments ?? '?'}</span> · ${M ? `<span>${mSubs(p).map(sl).join(', ')}</span>` : sl(p.subreddit)} · ${M ? `<span>${mAuthors(p)}</span>` : ul(p.author, p.subreddit)} · ${when}${M ? '' : ` · <a href="${esc(link)}" id="rlink" target="_blank" rel="noopener" title="Ctrl-click to copy link">reddit</a>${ext}${rgInfo(p)}`}</div></div>`
    + `<div class="gctl">${showGrid ? `<span class="meta">${items.length} ${anyV ? 'item' : 'image'}${items.length > 1 ? 's' : ''}</span><span class="meta scl">Scale: <b id="zpct">${scalePct(zoomV)}%</b></span><button id="zminus" class="zb sec" title="Smaller">−</button><button id="zplus" class="zb sec" title="Larger">+</button><button id="zauto" class="sec zpill" title="Fit the images to the screen automatically">Auto Size</button>` : ''}${ageBtnHtml()}${tagBtnHtml()}<details class="menu pmore" id="pmore"><summary title="Actions for this post" aria-label="Actions for this post">${SV_DOTS}</summary><div class="pop" id="pmpop">${pmHtml()}</div></details></div></div><div id="gtags" class="gtags"></div></div></div>`
    + `${tileMode ? '' : rgs.html}${showGrid ? `<div class="gal-grid${eqOn ? ' eq' : ''}">`
      + items.map(it => { if (it.kind !== 'img') return vtile(it); const x = it.x, i = it.i; const t = imgTag(x, p).replace('<img ', `<img data-o="${esc(x.o || '')}" style="${x.w && x.h ? `aspect-ratio:auto ${x.w}/${x.h}` : ''}" `);
          if (!wrap && !anyV) return t;
          const bar = bars ? `<figcaption class="gcap" title="${esc(x.c || '')}">${M ? mTitleRow(partOf(x)) : ''}${ages[i] || ''}${caps ? `<div class="gcr"><span class="gct">${esc(x.c || '')}</span><span class="ccount">${i + 1} / ${im.length}</span></div>` : ''}</figcaption>` : '';
          return `<figure class="gi${bars ? '' : ' nobar'}"><div class="gimg" style="--ar:${x.w && x.h ? x.w + '/' + x.h : '3/4'}">${t}${M && clip(x) ? clipOverlay(partOf(x), x) : ''}${x.s >= rawN ? `<span class="addm" title="Added by you: this image was not in the original post">${SV_UP}</span>` : ''}</div>${bar}</figure>`; }).join('') + '</div>'
      : (rgs.html ? '' : '<p class="muted">No images found in this post.</p>')}`;
  renderPtags(); layoutGal(); rgNative(p);
  document.querySelectorAll('#gal .gimg video.rg').forEach(v => v.addEventListener('loadedmetadata', () => setTileAr(v.closest('.gimg'), v.videoWidth, v.videoHeight), { once: true }));
  document.querySelectorAll('#gal iframe[data-tb]').forEach(f => learnTurbo(f.dataset.tb));
  const nv = $('#gal video.nv');
  if (nv) {
    nv.addEventListener('error', () => { if (nv.isConnected) { vidDead.add(p.id); renderPost(p); } }, { once: true });
    if (p.media?.reddit_video?.has_audio !== false) addSound(nv, nv.parentElement);
    nv.play().catch(e => { if (e && e.name === 'NotAllowedError') { nv.muted = true; nv.play().catch(() => {}); } });
  }
}

const kids = n => (n.data.replies?.data?.children || []).filter(k => k.kind !== 'more' && k.data && k.data.body != null)
  .sort((a, b) => (b.data.score ?? 0) - (a.data.score ?? 0));

/* ---------- delete comments from a saved post (and put them back later) ---------- */
const cRec = () => cur.id ? saved.get(cur.id) : null;
function cMeta(total) { const n = (cRec() || {}).cdelN || 0; return `<div class="meta">${total} archived comment${total === 1 ? '' : 's'}${n ? ` · ${n} deleted/removed hidden` : ''} · <a href="#" id="exp">Expand All</a> · <a href="#" id="colp">Collapse All</a></div>`; }
const cEmpty = what => { const rec = cRec(); return `<p class="muted">${rec && rec.cdel ? `The comments of ${what} were deleted. Use Restore Information in the left panel.` : `No comments archived for ${what}.`}</p>`; };
const cRoots = () => (cur.comments || []).filter(n => n.kind !== 'mpart' && n.kind !== 'more' && n.data && n.data.body != null);
function cEff() {   // every comment that would be deleted: the ticked ones and everything under them. A ticked child alone leaves its parent in place.
  const eff = new Set(), walk = (nodes, inh) => nodes.forEach(n => { const on = inh || cSel.has(n.data.id); if (on) eff.add(n.data.id); walk(kids(n), on); }); walk(cRoots(), false); return eff;
}
function cAllIds() { const ids = [], walk = nodes => nodes.forEach(n => { ids.push(n.data.id); walk(kids(n)); }); walk(cRoots()); return ids; }
function cPrune(nodes, gone) {   // a copy of the tree without the removed comments (replies go with their comment)
  return (nodes || []).filter(n => !(n.data && gone.has(n.data.id))).map(n => {
    const ch = n.data && n.data.replies && n.data.replies.data && n.data.replies.data.children; if (!ch || !ch.length) return n;
    return { ...n, data: { ...n.data, replies: { ...n.data.replies, data: { ...n.data.replies.data, children: cPrune(ch, gone) } } } };
  });
}
const ICO_SEL = SV('<path d="M4 6.5l2 2 3.5-4M4 15.5l2 2 3.5-4M13 7h7M13 16h7"/>'), ICO_ALL = SV('<path d="M3.5 12.5l4 4 6-8.5M11.5 16.5l1.5 1.5 7.5-9.5"/>'), ICO_DEL = SV('<path d="M5 7h14M10 7V4.8h4V7M7 7l.9 12.2h8.2L17 7M10.5 11v5M13.5 11v5"/>'), ICO_RST = SV('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4.5v4h4"/>');
function updCSel() {   // the left-panel buttons: shown for a saved post that still has comments
  const rec = cRec(), has = !!rec && !wallOn && cRoots().length > 0, b = $('#cselb'); if (!b) return; if (!has && cSelMode) cSelMode = false;
  b.hidden = !has; b.innerHTML = ICO_SEL + (cSelMode ? ' Cancel Selecting' : ' Select Comments to Delete'); b.classList.toggle('on', cSelMode); $('#cselall').hidden = $('#cseldel').hidden = !(has && cSelMode);
}
function toggleSel() { cSelMode = !cSelMode; cSel.clear(); const y = $('#com').scrollTop; renderComments(cur.comments || []); $('#com').scrollTop = y; cRefresh(); }
function cRefresh() {   // update the ticks / strike-through in place (no re-render, nothing jumps)
  cGone = cEff(); const n = cGone.size;
  document.querySelectorAll('#cbody .c[data-cid]').forEach(el => { const id = el.dataset.cid, g = cGone.has(id), ck = el.querySelector(':scope > .ch > .cck'); el.classList.toggle('cgone', g); if (ck) { ck.checked = g; ck.disabled = g && !cSel.has(id); } });
  const d = $('#cseldel'); if (d) { d.disabled = !n; d.innerHTML = `${ICO_DEL} Delete selected (${n})`; d.classList.toggle('danger', !!n); }
  const a = $('#cselall'); if (a) a.innerHTML = ICO_ALL + (cSel.size && cSel.size >= cAllIds().length ? ' Deselect All' : ' Select All Comments');
}
async function deleteSelectedComments() {
  const id = cur.id, rec = saved.get(id); if (!rec || !cSelMode) return; const eff = cEff(); if (!eff.size) return;
  const p = rec.post, oldFlag = !!rec.cdel; let oldC, oldParts;
  try {
    if (p.merged) { oldParts = p.merged.parts.map(q => q.comments); p.merged.parts.forEach(q => { q.comments = cPrune(q.comments, eff); }); var nc = mBuildComments(p); }
    else { oldC = cur.comments; nc = cPrune(cur.comments, eff); }
    await tx(['comments'], 'readwrite', t => t.put({ id, data: nc }));
    await setFlags([id], p.merged ? { cdel: true, post: p } : { cdel: true }, null, true);
  } catch (e) { return status('Couldn’t delete comments: ' + e.message); }
  idx = null; cSelMode = false; cSel.clear(); if (cur.id === id) { cur.comments = nc; renderComments(nc); updateSaveUi(); }
  toast(`Deleted ${eff.size} comment${eff.size === 1 ? '' : 's'} from this bookmarked post`, async () => {
    if (p.merged) { p.merged.parts.forEach((q, i) => { q.comments = oldParts[i]; }); nc = mBuildComments(p); } else nc = oldC;
    await tx(['comments'], 'readwrite', t => t.put({ id, data: nc })); await setFlags([id], p.merged ? { cdel: oldFlag, post: p } : { cdel: oldFlag }, null, true);
    idx = null; if (cur.id === id) { cur.comments = nc; renderComments(nc); updateSaveUi(); }
  });
}
async function restoreInfo() {   // ask Arctic Shift for the comments again (every post of a merged one) and put them back
  const id = cur.id, rec = saved.get(id); if (!rec || !rec.cdel) return; const p = rec.post; let nc; status('Restoring comments…');
  try {
    if (p.merged) { let i = 0; for (const q of p.merged.parts) { status(`Restoring comments… (${++i}/${p.merged.parts.length})`); q.comments = await comGet(q.id, 3, true); } nc = mBuildComments(p); }
    else nc = await comGet(id, 3, true);
    await tx(['comments'], 'readwrite', t => t.put({ id, data: nc })); await setFlags([id], p.merged ? { cdel: false, post: p } : { cdel: false }, null, true);
  } catch (e) { return status('Couldn’t restore comments: ' + e.message); }
  idx = null; if (cur.id === id) { cur.comments = nc; renderComments(nc); updateSaveUi(); } status(`Comments restored (${countC(nc)}).`);
}
$('#cbody').addEventListener('click', e => {
  const t = e.target;
  const mw = t.closest('.modw button'); if (mw) { e.stopPropagation(); const cid = mw.closest('.c').dataset.cid; mw.dataset.mw === 'yes' ? delOne(cid) : dismissMod(cid); return; }
  const dx = t.closest('.cdx'); if (dx) { e.stopPropagation(); delOne(dx.closest('.c').dataset.cid); return; }
  const pb = t.closest('.cpin'); if (pb) { e.stopPropagation(); togglePin(pb.dataset.pin); return; }
  if (t.closest('.cck')) { e.stopPropagation(); const id = t.closest('.c').dataset.cid; if (t.checked) cSel.add(id); else cSel.delete(id); cRefresh(); return; }
  if (t.id === 'cinfo') { e.preventDefault(); e.stopPropagation(); restoreInfo(); }
});
$('#rstinfo').innerHTML = ICO_RST + ' Restore Information'; $('#cselall').innerHTML = ICO_ALL + ' Select All Comments'; $('#cseldel').innerHTML = ICO_DEL + ' Delete Selected (0)'; $('#rstinfo').onclick = restoreInfo; $('#cselb').onclick = toggleSel; $('#cseldel').onclick = deleteSelectedComments;
$('#cselall').onclick = () => { const all = cAllIds(); if (cSel.size >= all.length) cSel.clear(); else all.forEach(i => cSel.add(i)); cRefresh(); };

const live = n => n.data && n.data.ph ? 0 : 1;   // hidden placeholders are not comments
const countAll = n => kids(n).reduce((s, k) => s + live(k) + countAll(k), 0);
function cHtml(n, d, root) {
  const pins = (cRec() || {}).pins || [], top = root || n.data.id, on = pins.includes(top);
  const pin = d && on ? '' : `<button type="button" class="cpin${on ? ' on' : ''}" data-pin="${esc(top)}" title="${on ? 'Unpin thread' : 'Pin thread'}" aria-pressed="${on}">${PIN(on)}</button>`;
  const c = n.data, k = kids(n), rc = countAll(n);
  if (c.ph) return `<div class="c ph" data-cid="${esc(c.id)}"><div class="ck">${k.map(x => cHtml(x, d, d ? top : undefined)).join('')}</div></div>`;
  const rec = cRec(), mod = !wallOn && isModName(c.author) && !modSess.has(c.id) && !((rec && rec.modOk) || []).includes(c.id);
  const modw = mod ? `<div class="modw"><b>Suspected Moderator Comment. Delete?</b><button type="button" data-mw="no" title="Keep it">${XI}</button><button type="button" data-mw="yes" title="Delete it">${OKI}</button></div>` : '';
  const delb = wallOn ? '' : `<button type="button" class="cpin cdx" title="Delete this comment and its replies">${XI}</button>`;
  const gone = cSelMode && cGone.has(c.id), ck = cSelMode && !wallOn ? `<input type="checkbox" class="cck" ${gone ? 'checked' : ''} ${gone && !cSel.has(c.id) ? 'disabled' : ''} title="Delete this comment and everything under it">` : '';
  return `<div class="c${gone ? ' cgone' : ''}${!d && on ? ' pinned' : ''}${mod ? ' modc' : ''}" data-cid="${esc(c.id)}"><div class="cthr" title="Collapse Comment"></div>${modw}<div class="ch">${ck}<b class="au">${ul(c.author, cur.post && cur.post.subreddit)}</b>${c.author === (cOP != null ? cOP : cur.post && cur.post.author) ? ' <span class="mk">OP</span>' : ''} · <b class="score">${TRI} ${c.score ?? '?'}</b><span class="cdt"> · ${fmt(c.created_utc)}</span>${pin}${delb}</div><div class="rc">${rc ? `${rc} repl${rc === 1 ? 'y' : 'ies'} hidden` : 'No replies hidden'}</div>
    <div class="cb">${esc(c.body).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')}</div><div class="ck">${k.map(x => cHtml(x, d + 1, top)).join('')}</div></div>`;
}
function renderComments(data) { clearFail(); cGone = cSelMode && !wallOn ? cEff() : new Set(); renderCommentsBase(data); updCSel(); }
function renderCommentsBase(data) {
  if (data.some(n => n.kind === 'mpart')) {   // merged post: a section per original post
    const groups = []; let g = null;
    for (const n of data) { if (n.kind === 'mpart') groups.push(g = { head: n.data, roots: [] }); else if (g && n.kind !== 'more' && n.data && n.data.body != null) g.roots.push(n); }
    const total = groups.reduce((a, x) => a + x.roots.reduce((b, r) => b + live(r) + countAll(r), 0), 0); $('#com').scrollTop = 0;
    const pins = (cRec() || {}).pins || [], isPin = r => pins.includes(r.data.id);
    const first = groups.map(x => { cOP = x.head.author; const h = x.roots.filter(isPin).map(r => `<div class="pfrom">From “${esc(x.head.title)}”</div>` + cHtml(r, 0)).join(''); cOP = null; return h; }).join('');
    $('#cbody').innerHTML = (total ? cMeta(total) + first : cEmpty('these posts'))
      + groups.map(x => { cOP = x.head.author; const h = `<div class="mpart"><b>${esc(x.head.title)}</b><br>${ul(x.head.author, x.head.subreddit)} · ${x.roots.length} top-level comment${x.roots.length === 1 ? '' : 's'}</div>` + x.roots.filter(r => !isPin(r)).map(r => cHtml(r, 0)).join(''); cOP = null; return h; }).join('');
    return;
  }
  const roots = data.filter(n => n.kind !== 'more' && n.data && n.data.body != null)
    .sort((a, b) => (b.data.score ?? 0) - (a.data.score ?? 0));
  const pins = (cRec() || {}).pins || []; roots.sort((a, b) => pins.includes(b.data.id) - pins.includes(a.data.id));
  const total = roots.reduce((s, r) => s + live(r) + countAll(r), 0);
  $('#com').scrollTop = 0;
  $('#cbody').innerHTML = total
    ? cMeta(total) + roots.map(r => cHtml(r, 0)).join('')
    : cEmpty('this post');
}

(() => { const AL = { link: 'Reddit post link', sqin: 'Search bookmarked posts, tags or people', cqin: 'Search comments of bookmarked posts', sub: 'Subreddit', usr: 'Username', kw: 'Title keyword', ckw: 'Comment keyword', from: 'From date', to: 'To date', preset: 'Quick date ranges', pages: 'Posts per search step', sortby: 'Sort order', wsort: 'Sort order', kfilter: 'Filter bookmarks by type', impf: 'Choose a save file to load' };
  Object.entries(AL).forEach(([i, t]) => { const e = document.getElementById(i); if (e && !e.getAttribute('aria-label')) e.setAttribute('aria-label', t); }); })();
$('#ver').onclick = (() => { let n = 0, t = 0; return () => { const now = Date.now(); n = now - t > 3000 ? 1 : n + 1; t = now; if (n >= 5) { n = 0; window.__avDebug = !window.__avDebug; try { localStorage.setItem('avDebug', window.__avDebug ? '1' : '0'); } catch (e) { dbg(e); } status('Debug logging ' + (window.__avDebug ? 'on' : 'off') + ' (see the browser console).'); } }; })();
/* ---------- fullscreen ---------- */
const SV_FS = SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), SV_FSX = SV('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>');
function updFsBtn() { const on = !!document.fullscreenElement, b = $('#fsbtn'); b.innerHTML = on ? SV_FSX : SV_FS; b.title = b.ariaLabel = on ? 'Exit fullscreen' : 'Fullscreen'; }
document.addEventListener('fullscreenchange', updFsBtn);   // also follows Escape and the slideshow's own fullscreen
$('#fsbtn').onclick = () => fsToggle(document.documentElement);
updFsBtn();

/* ---------- events ---------- */
function parseId(v) {
  const m = v.match(/comments\/([a-z0-9]+)/i) || v.match(/redd\.it\/([a-z0-9]+)/i) || v.trim().match(/^(?:t3_)?([a-z0-9]{4,8})$/i);
  return m ? m[1].toLowerCase() : null;
}
const clearFields = ids => ids.forEach(i => { const e = $('#' + i); if (e && e.value) { e.value = ''; e.dispatchEvent(new Event('input')); } });
function openFromLink() {
  const v = $('#link').value, id = parseId(v);
  if (!id && avOn() && AV_SHARE.test(v)) {   // /s/ share link: the extension follows it to the real post
    status('Resolving share link…');
    return void avCall('share', v).then(r => { if ($('#link').value !== v) return; if (!r.ok) return status('Couldn’t resolve the share link: ' + r.why); $('#link').value = r.url; openFromLink(); });
  }
  if (!id) return status('No post ID found. Paste a post link or ID.');
  clearFields(['sub', 'usr', 'kw', 'ckw']); updTop();   // a link search starts from the link alone
  status(`Opening post ${id}…`); openPost(id, true, { reddit: true }).then(src => status(`Post ${id} loaded${src === 'as' ? ' (from Arctic Shift)' : ''}.`));
}
$('#open').onclick = openFromLink;
// last search + recent searches (kept between visits)
const qObj = () => ({ sub: $('#sub').value.trim(), usr: $('#usr').value.trim(), kw: $('#kw').value.trim(), ckw: $('#ckw').value.trim(), from: $('#from').value, to: $('#to').value, pages: $('#pages').value });
const rqLoad = () => { try { return JSON.parse(localStorage.getItem('recentQ')) || []; } catch (e) { return []; } };
const rqKey = q => JSON.stringify([q.sub, q.usr, q.kw, q.ckw, q.from, q.to, q.cm ? 'c' : ''].map(x => String(x || '').toLowerCase()));
function rqSave(q) { try { localStorage.setItem('lastQ', JSON.stringify(q)); const a = rqLoad().filter(x => rqKey(x) !== rqKey(q)); a.unshift(q); localStorage.setItem('recentQ', JSON.stringify(a.slice(0, 8))); } catch (e) { dbg(e); } rqRender(); }
const rqLabel = q => [q.sub && 'r/' + q.sub, q.usr && (q.cm ? 'comments by u/' : 'u/') + q.usr, q.kw && '“' + q.kw + '”', q.ckw && 'comments: “' + q.ckw + '”', (q.from || q.to) && (q.from || '…') + ' → ' + (q.to || '…')].filter(Boolean).join(' · ') || 'Everything';
function rqRender() { const h = $('#recentq'); if (!h) return; const a = rqLoad(); h.innerHTML = a.length ? '<div class="slab">Recent searches</div>' + a.map((q, i) => `<button type="button" class="sec rqb" data-i="${i}" title="${esc(rqLabel(q))}">${esc(rqLabel(q))}</button>`).join('') + '<a href="#" id="rqclr" class="meta">Clear history</a>' : ''; }
function rqFill(q) { for (const [id, v] of [['sub', q.sub], ['usr', q.usr], ['kw', q.kw], ['ckw', q.ckw], ['from', q.from], ['to', q.to]]) { $('#' + id).value = v || ''; $('#' + id).dispatchEvent(new Event('input')); } if (q.pages) $('#pages').value = q.pages; $('#preset').value = ''; updTop(); }
document.addEventListener('click', e => {
  const b = e.target.closest('#recentq .rqb'), c = e.target.closest('#rqclr');
  if (c) { e.preventDefault(); try { localStorage.removeItem('recentQ'); } catch (x) { dbg(x); } rqRender(); }
  else if (b) { const q = rqLoad()[+b.dataset.i]; if (!q) return; const d = b.closest('details'); if (d) d.open = false; rqFill(q); startTop(q.cm ? { cmUser: true } : undefined); }
});
// narrow windows: Date range, Clear all and Options fold into one "More" menu, then the two keyword boxes into a "Keywords" menu, so the top row stays on one line
let fitBusy = false;
function fitTop() {
  if (fitBusy) return; fitBusy = true;
  try {
    const bar = document.querySelector('header .bar'), more = $('#moremenu'), pop = $('#morepop'), dr = $('#drmenu'), ca = $('#clearall'), op = $('#optmenu');
    if (!bar || !more || mode !== 'ranked' || !bar.offsetParent) return;
    const rows = () => new Set([...bar.querySelectorAll(':scope > *, #arc > *')].filter(e => e.offsetParent && !e.classList.contains('spacer') && e.getBoundingClientRect().width > 20).map(e => Math.round(e.getBoundingClientRect().top / 8))).size;
    // unfold first, then fold only if the row would wrap
    const wasOpen = more.open, topc = $('#topc'); bar.classList.remove('nolab', 'narrow'); if (topc.parentElement === pop) $('#top').after(topc);
    const kwm = $('#kwmenu'), kwp = $('#kwpop'), kwF = ['#kw', '#ckw'].map(q => $(q).closest('.fld') || $(q)), kwOpen = kwm.open;
    if (!fitTop.mk) fitTop.mk = kwF.map(e => { const m = document.createComment('kw'); e.before(m); return m; });
    if (kwF[0].parentElement === kwp) fitTop.mk.forEach((m, i) => m.after(kwF[i]));
    kwm.hidden = true; kwm.open = false;
    if (dr.parentElement === pop) { $('#top').before(dr); $('#topc').after(ca); more.before(op); }
    more.hidden = true; more.open = false;
    if (rows() > 1) { more.hidden = false; pop.append(dr, ca, op); more.open = wasOpen; }
    if (rows() > 1) { kwm.hidden = false; kwp.append(...kwF); kwm.open = kwOpen; }
    if (rows() > 1) pop.append(topc);   // Search Comments joins More
    if (rows() > 1) bar.classList.add('nolab');   // then the r/ and u/ labels go
    if (rows() > 1) bar.classList.add('narrow');   // then the fields get narrower
  } finally { fitBusy = false; }
}
new ResizeObserver(() => requestAnimationFrame(fitTop)).observe(document.querySelector('header'));
window.addEventListener('resize', () => requestAnimationFrame(fitTop));
// one button does it all: Search link (a Reddit link is in the link box) · Scan more (same search, nothing new typed) · Search
const qNow = () => [$('#sub').value.trim().toLowerCase(), $('#usr').value.trim().replace(/^\/?u\//i, '').toLowerCase(), $('#kw').value.trim(), $('#ckw').value.trim(), $('#from').value, $('#to').value].join('\u0001');
let qRan = null;   // the fields as they were when the current search started
const linkIn = () => /reddit\.com|redd\.it|\/comments\/[a-z0-9]+/i.test($('#link').value);
function topKind() { return linkIn() ? 'link' : (mode === 'ranked' && !st.cmUser && qRan !== null && qRan === qNow() && (st.sub || st.usr)) ? 'more' : 'search'; }
function updTop() {
  const b = $('#top'), k = topKind(); b.textContent = k === 'link' ? 'Search Link' : k === 'more' ? 'Scan More' : 'Search';
  b.title = k === 'link' ? 'Open the post this link points to' : k === 'more' ? 'Look further back in the date range' : 'Search the archive (Shift-click: search again, ignoring what is remembered from this session)';
  b.disabled = k === 'more' && !!st.done && !st.scanning && st.shown >= st.pool.size;
  if (k === 'more' && b.disabled) b.title = 'The whole date range has been scanned';
  const dr = $('#drdot'); if (dr) dr.hidden = !($('#from').value || $('#to').value);
  const kd = $('#kwdot'); if (kd) kd.hidden = !($('#kw').value || $('#ckw').value);
  const c = $('#topc'), more = mode === 'ranked' && !!st.cmUser && qRan !== null && qRan === qNow() && !linkIn();   // same fields as the running comment search: continue it
  c.textContent = more ? 'More Comments' : 'Search Comments'; c.title = more ? 'Look further back for this user’s comments' : 'Find the posts this user has commented on (the subreddit is optional)'; c.disabled = more && !!st.done && !st.scanning && st.shown >= st.pool.size;
}
$('#topc').onclick = () => { if (mode === 'ranked' && st.cmUser && qRan !== null && qRan === qNow()) { st.err = false; scan(+$('#pages').value); } else startTop({ cmUser: true }); };
function topGo() { const k = topKind(); if (k === 'link') openFromLink(); else if (k === 'more') { st.err = false; scan(+$('#pages').value); } else startTop(); }
$('#top').onclick = e => { if (e.shiftKey && !linkIn()) startTop({ fresh: true }); else topGo(); };
$('#link').addEventListener('keydown', e => { if (e.key === 'Enter') openFromLink(); });
['sub', 'usr', 'kw', 'ckw'].forEach(i => $('#' + i).addEventListener('keydown', e => { if (e.key === 'Enter') topGo(); }));
['link', 'sub', 'usr', 'kw', 'ckw', 'from', 'to'].forEach(i => { $('#' + i).addEventListener('input', updTop); $('#' + i).addEventListener('change', updTop); });
$('#preset').addEventListener('change', () => setTimeout(updTop, 0));
$('#drclr').onclick = e => { e.preventDefault(); $('#from').value = ''; $('#to').value = ''; $('#preset').value = ''; updTop(); };
$('#clearall').onclick = () => { for (const i of ['link', 'sub', 'usr', 'kw', 'ckw', 'from', 'to']) $('#' + i).value = ''; $('#preset').value = ''; updTop(); $('#sub').focus(); };
$('#stop').onclick = () => { st.stop = true; };
$('#sortby').onchange = () => { syncSort(); if (mode === 'saved') renderSaved(); else { renderList(); if (st.sub || st.usr) summary(); } };

$('#savedb').onclick = () => { if (mode !== 'saved') { setMode('saved'); nav('#saved'); status(''); } else if (!wallOn) $('#wallb').click(); };
function goSearch() {
  const fresh = !st.pool.size && !st.sub && !st.usr;   // no search yet this session: go back to the blank start screen
  setMode('ranked'); nav('#search');
  if (fresh) {
    tok++; cur = { id: null, post: null, comments: null }; st.sel = null;
    $('#gal').innerHTML = '<p class="muted">Images will appear here.</p>'; $('#chead').innerHTML = ''; $('#cbody').innerHTML = '<p class="muted">Comments will appear here.</p>';
    updateSaveUi(); updPv(); status('Paste a post link, or enter a subreddit or username.');
  }
}

$('#ffilter').onchange = $('#kfilter').onchange = () => { renderSaved(); updateBulk(); };
$('#fren').onclick = async () => {
  const f = $('#ffilter').value; if (!f || f === '__all' || f === '__none') return status('Pick a folder first.');
  const n = await askText(`New name for folder “${f}”`, f, 'Rename'); if (n && n !== f) await changeFolder(f, n);
};
$('#fdel').onclick = async () => {
  const f = $('#ffilter').value; if (!f || f === '__all' || f === '__none') return status('Pick a folder first.');
  if (await askDlg(`Delete the folder "${f}"? The posts stay bookmarked, they just become unfiled.`)) await changeFolder(f, '');
};
$('#exbtn').onclick = exportSaved;
$('#imbtn').onclick = async () => {   // the file picker opens where the last one did (your saves folder to begin with)
  $('#iesum').parentElement.open = false;
  if (window.showOpenFilePicker) {
    try { const sd = await hget(); const [h] = await window.showOpenFilePicker({ id: 'rav-load', startIn: sd || 'documents', types: [{ description: 'Saved posts', accept: { 'application/json': ['.json'], 'application/gzip': ['.gz'] } }] }); await importSaved({ target: { files: [await h.getFile()], value: '' } }); }
    catch (e) { if (e && e.name !== 'AbortError') $('#impf').click(); }
    return;
  }
  $('#impf').click();
};
$('#relinkb').onclick = async () => {
  $('#iesum').parentElement.open = false;
  try { const sd = await hget(); const d = await window.showDirectoryPicker({ mode: 'readwrite', id: 'rav-images', startIn: sd || 'documents' }); await hset(d, 'images'); imgDir = null; imgPending = d; if (await ensureImgDir(true)) { status(`Images folder: “${imgDir.name}”.`); if (cur.post && !wallOn) renderPost(cur.post); updateSaveUi(); } } catch (e) { dbg(e); }
};
if (!window.showDirectoryPicker) $('#relinkb').hidden = true;
$('#impf').onchange = importSaved;
async function route() {   // makes the browser Back/Forward buttons and bookmarks work
  const h = location.hash.replace(/^#\/?/, ''), m = h.match(/^post\/([a-z0-9]+)$/i);
  if (m) { const id = m[1].toLowerCase(); if (saved.has(id) && mode !== 'saved' && !(st.pool && st.pool.size)) setMode('saved'); return openPost(id, false); }
  if (h === 'saved') { if (mode !== 'saved') setMode('saved'); showWall(true); return; }
  if (mode !== 'ranked') setMode('ranked');
  tok++;
  if (st.pool && st.pool.size) { cwId = null; if (!$('#cols').children.length) renderList(); showWall(true); return; }   // Back from a post: the results as you left them
  cur = { id: null, post: null, comments: null };
  $('#gal').innerHTML = '<p class="muted">Images will appear here.</p>'; $('#chead').innerHTML = ''; $('#cbody').innerHTML = '<p class="muted">Comments will appear here.</p>'; updateSaveUi(); updPv();
}
window.addEventListener('popstate', route);
const savedReady = loadSaved(); savedReady.then(() => { if (location.hash) route(); });
async function pickClick(e, selector) {
  const it = e.target.closest(selector); if (!it) return;
  const multi = e.shiftKey || e.ctrlKey || e.metaKey || e.altKey;
  if (!selMode && !multi) return openPost(it.dataset.id);
  if (!selMode) {   // first Shift/Ctrl-click: switch select mode on and tick this post
    const id = it.dataset.id; selMode = true; autoSel = true; lastPick = -1; await redraw();
    return togglePick(document.querySelector(`${selector}[data-id="${id}"]`), false);
  }
  togglePick(it, e.shiftKey);   // Ctrl-click toggles one post; Shift-click ticks everything from the last one clicked to this one
  if (autoSel && !picks.size) { selMode = false; autoSel = false; redraw(); updateBulk(); }
}
document.addEventListener('click', e => {   // gallery view: a click anywhere that is not a tile / the selection bar / a menu ends the multi-select
  if (!selMode || !wallOn) return;
  const path = e.composedPath(); if (path.some(n => n.matches && n.matches('.card,.item,#bulk,#ltool,dialog,.fpop,#toast,.hdt'))) return;
  const w = $('#wall'); if (path[0] === w && e.clientX > w.getBoundingClientRect().left + w.clientWidth) return;   // the scroll bar
  picks.clear(); selMode = false; autoSel = false; lastPick = -1; redraw(); updateBulk();
});
$('#rows').addEventListener('click', e => pickClick(e, '.item'));
$('#wall').addEventListener('click', e => pickClick(e, '.card'));
$('#expb').onclick = () => { expOn = !expOn; try { localStorage.setItem('expOn', expOn ? '1' : '0'); } catch (e) { dbg(e); } redraw(); };
$('#wall').addEventListener('contextmenu', e => {   // exploded view: right-click an image = tag just that image, like in post view
  const c = e.target.closest('.card.xp'); if (!c) return; e.preventDefault(); openTagDlg(c.dataset.id, null, null, [String(getImages(postOf(c.dataset.id))[+c.dataset.i].s)]);
});
$('#rsb').onclick = () => { showWall(true); renderList(); nav('#search'); };
$('#wallb').onclick = () => { if (wallOn) showWall(false); else { showWall(true); if (mode === 'saved') nav('#saved'); else renderList(); } };
$('#wz').addEventListener('input', e => setWall(+e.target.value));
$('#wall').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); setWall(wallV + (e.deltaY < 0 ? 4 : -4)); }, { passive: false });
setWall(wallV);
$('#selb').onclick = () => { selMode = !selMode; autoSel = false; picks.clear(); lastPick = -1; redraw(); updateBulk(); };
$('#ball').onclick = () => { document.querySelectorAll('#rows .item').forEach(el => setPick(el, true)); updateBulk(); };
$('#bnone').onclick = () => { picks.clear(); if (autoSel) { selMode = false; autoSel = false; } redraw(); updateBulk(); };
$('#bunsave').onclick = bulkUnsave;
$('#bfolder').onchange = async () => {
  let v = $('#bfolder').value; if (v === '') return;
  if (v === '__new') { v = await askText('Name for the new folder', '', 'Create'); if (!v) return updateBulk(); }
  if (v === '__rm') { const cf = $('#ffilter').value; return bulkApply(r => ({ folders: fl(r).filter(x => x !== cf) }), `removed from "${cf}"`); }
  await bulkMove(v === '__none' ? '' : v);
};
$('#gal').addEventListener('click', e => { if (e.target.closest('#gtagb') && cur.id) openTagDlg(cur.id, null, null, gSel.size ? [...gSel] : undefined); });
$('#gal').addEventListener('input', e => { if (e.target.id === 'zoom') { galManual = true; setZoom(+e.target.value); } });
$('#gal').addEventListener('click', e => {
  const t = e.target.closest('#zminus,#zplus,#zauto'); if (!t) return;
  if (t.id === 'zauto') {   // cycles: your own size -> fit to the screen -> fit two rows on the screen (only when two rows are possible) -> your own size
    const g = document.querySelector('#gal .gal-grid'), imgs = g ? [...g.querySelectorAll(':scope > img, :scope > .gi img')] : [], cur0 = galManual ? 0 : galMode;
    const av = k => { const t = g ? rowsH(g, imgs, k) : 0; return t > 0 && Math.abs(t - galH1) > 3; };   // only offered when it really changes the layout
    const nx = cur0 === 0 ? (av(3) ? 3 : av(2) ? 2 : 1) : cur0 === 3 ? (av(2) ? 2 : 1) : cur0 === 2 ? 1 : 0; galBest = false;
    if (nx === 0) { goManual(); } else { galManual = false; galMode = nx; if (!eqOn) { eqOn = true; try { localStorage.setItem('eqH2', '1'); } catch (e) { dbg(e); } } }   // Auto Size always means equal heights
    return layoutGal();
  }
  goManual(); setZoom(zoomV + (t.id === 'zplus' ? 5 : -5));
});
$('#gal').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); goManual(); setZoom(zoomV + (e.deltaY < 0 ? 4 : -4)); }, { passive: false });
const SCS = [0, 25, 50, 75, 100];
$('#wminus').onclick = () => setWall(wallV - 4); $('#wplus').onclick = () => setWall(wallV + 4);
$('#wll').onclick = () => setWall([...SCS].reverse().find(x => x < wallV - 1) ?? 0); $('#wrr').onclick = () => setWall(SCS.find(x => x > wallV + 1) ?? 100);
$('#com').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); setCommentScale(commentScale + (e.deltaY < 0 ? 4 : -4)); }, { passive: false });
$('#com').addEventListener('click', e => {
  if (e.target.id === 'colp') { e.preventDefault(); document.querySelectorAll('#com .c').forEach(c => c.classList.add('col')); return; }
  if (e.target.id === 'exp') { e.preventDefault(); document.querySelectorAll('#com .c.col').forEach(c => c.classList.remove('col')); return; }
  const cl = e.target.closest('.cthr'); if (cl) { cl.parentElement.classList.toggle('col'); return; }   // the thread line, as on Reddit
  const h = e.target.closest('.ch'); if (h && h.parentElement.classList.contains('col') && !e.target.closest('a, .cck, .cpin')) h.parentElement.classList.remove('col');   // a collapsed comment opens again from its header
});

let lbZ = { s: 1, x: 0, y: 0 }, lbMoved = false, lbDrag = null, lbClickT = 0;
const lbApply = () => { $('#lb img').style.transform = `translate(${lbZ.x}px,${lbZ.y}px) scale(${lbZ.s})`; $('#lb').classList.toggle('zoomed', lbZ.s > 1); };
function lbZoom(ns, cx, cy) {
  ns = Math.max(1, Math.min(8, ns)); const r = $('#lb').getBoundingClientRect(), dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  lbZ.x = dx - (dx - lbZ.x) * ns / lbZ.s; lbZ.y = dy - (dy - lbZ.y) * ns / lbZ.s; lbZ.s = ns; if (ns === 1) lbZ.x = lbZ.y = 0; lbApply();
}
$('#lb').onclick = e => {
  if (lbMoved) { lbMoved = false; return; }
  if (e.target.closest('#lbplay')) return void lbAuto(!lbPlay);
  const b = e.target.closest('.lbn'); if (b) return void lbShow(lbI + (b.id === 'lbprev' ? -1 : 1));
  const k = e.target.closest('#lbstrip img'); if (k) return void lbShow(+k.dataset.k);
  if (e.target.closest('#lbstrip')) return;
  if (lbZ.s > 1 && e.target.tagName === 'IMG') return;
  clearTimeout(lbClickT); lbClickT = setTimeout(() => { $('#lb').style.display = 'none'; }, e.target.tagName === 'IMG' ? 260 : 0);   // a short wait so a double-click can zoom instead
};
$('#lb').addEventListener('dblclick', e => { if (e.target.tagName !== 'IMG' || e.target.closest('#lbstrip')) return; clearTimeout(lbClickT); lbZ.s > 1 ? lbZoom(1, e.clientX, e.clientY) : lbZoom(2.5, e.clientX, e.clientY); });
$('#lb').addEventListener('wheel', e => { e.preventDefault(); lbZoom(lbZ.s * (e.deltaY < 0 ? 1.25 : .8), e.clientX, e.clientY); }, { passive: false });
$('#lb').addEventListener('mousedown', e => { if (lbZ.s > 1 && e.target.tagName === 'IMG' && !e.target.closest('#lbstrip')) { lbDrag = { x: e.clientX - lbZ.x, y: e.clientY - lbZ.y }; e.preventDefault(); } });
window.addEventListener('mousemove', e => { if (!lbDrag) return; lbZ.x = e.clientX - lbDrag.x; lbZ.y = e.clientY - lbDrag.y; lbMoved = true; lbApply(); });
window.addEventListener('mouseup', () => { lbDrag = null; });


// ===== Quality-of-life additions =====
// Search boxes: select-all on click (paste replaces), clear button, paste anywhere
['link', 'sub', 'usr', 'kw', 'ckw', 'sf'].forEach(id => {
  const i = $('#' + id), w = document.createElement('span'); w.className = 'fld'; i.before(w); w.append(i);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.title = 'Clear'; w.append(x);
  if (id === 'link') { w.classList.add('lk'); const g = document.createElement('span'); g.className = 'lsg'; g.title = 'Search link'; g.innerHTML = SG_ICO; w.prepend(g); g.onclick = () => topGo(); }
  const sync = () => w.classList.toggle('has', !!i.value); i.addEventListener('input', sync); sync();
  i.addEventListener('mousedown', () => { i._sel = document.activeElement !== i; });
  i.addEventListener('focus', () => i.select());
  i.addEventListener('mouseup', e => { if (i._sel) { e.preventDefault(); i._sel = false; } });
  x.onclick = () => { i.value = ''; i.dispatchEvent(new Event('input')); i.focus(); };
});
document.addEventListener('paste', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const v = (e.clipboardData.getData('text') || '').trim(); if (!v) return;
  $('#link').value = v; $('#link').dispatchEvent(new Event('input')); openFromLink();
});
function clearFilters() { ['kw', 'ckw', 'from', 'to'].forEach(k => { $('#' + k).value = ''; $('#' + k).dispatchEvent(new Event('input')); }); }   // a new subreddit / user search starts clean
// Click a username: search that user (in the post's subreddit; Shift = all subreddits)
document.addEventListener('click', e => {
  const a = e.target.closest('.ulink'); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  if (e.ctrlKey || e.metaKey) return void window.open('https://www.reddit.com/user/' + encodeURIComponent(a.dataset.u), '_blank', 'noopener');
  clearFilters(); $('#link').value = ''; $('#link').dispatchEvent(new Event('input'));
  $('#usr').value = a.dataset.u; $('#sub').value = e.shiftKey ? '' : (a.dataset.s || $('#sub').value);
  ['usr', 'sub'].forEach(k => $('#' + k).dispatchEvent(new Event('input')));
  startTop();
}, true);
document.addEventListener('mouseover', e => { const l = e.target.closest && e.target.closest('.cthr'); if (l) l.title = l.parentElement.classList.contains('col') ? 'Expand Comment' : 'Collapse Comment'; });
document.addEventListener('click', e => document.querySelectorAll('details.menu[open]').forEach(d => { if (!d.contains(e.target) && !e.target.closest('.sddpop')) d.open = false; }));
// Date presets, last search, recent subreddits
$('#preset').onchange = () => { const v = $('#preset').value; if (!v) return;
  $('#to').value = ''; $('#from').value = v === 'all' ? '' : new Date(Date.now() - v * 864e5).toISOString().slice(0, 10); $('#preset').value = ''; };
function rememberSearch() {
  try { const L = {}; ['sub', 'usr', 'kw', 'ckw', 'from', 'to'].forEach(k => L[k] = $('#' + k).value); localStorage.setItem('lastSearch', JSON.stringify(L)); } catch (e) { dbg(e); }
}
const getHist = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
function addHistory(sub, usr) {   // called only after a search actually returned posts, so typos never get in
  try { [['recentSubs', sub], ['recentUsers', usr]].forEach(([k, v]) => { if (v) localStorage.setItem(k, JSON.stringify([v, ...getHist(k).filter(x => x.toLowerCase() !== v.toLowerCase())].slice(0, 300))); }); fillSubs(); } catch (e) { dbg(e); }
}
function fillSubs() { $('#subs').innerHTML = getHist('recentSubs').map(x => `<option value="${esc(x)}">`).join(''); $('#users').innerHTML = getHist('recentUsers').map(x => `<option value="${esc(x)}">`).join(''); }
fillSubs();
$('#onlyimg').onchange = () => { if (mode === 'ranked') renderList(); };
// Resizable columns (drag; dragging past the minimum snaps a side column shut; click or double-click the bar to reopen)
const colDef = k => { const w = $('#app').clientWidth || innerWidth; return k === 'l' ? Math.max(220, Math.round(w * 320 / 1920)) : Math.max(300, Math.round(w * 480 / 1920)); };   // proportions of a 1920-wide screen: 320 and 480
const colW = { l: 0, c: 0 }, colPrev = { l: 0, c: 0 }; let colInit = false;
function applyCols() {
  const a = $('#app'); if (!colInit) { colInit = true; colW.l = 0; colPrev.l = colDef('l'); colW.c = colPrev.c = colDef('c'); }   // left panel starts closed; comments start open (post view)   // every session starts from the same proportions
  a.style.setProperty('--wl', colW.l + 'px'); a.style.setProperty('--wc', colW.c + 'px');
  a.classList.toggle('lc', !colW.l); a.classList.toggle('cc', !colW.c);
  const CL = '<path d="M15 5l-7 7 7 7"/>', CR = '<path d="M9 5l7 7-7 7"/>'; $('#h1t').innerHTML = ico(colW.l ? CL : CR); $('#h2t').innerHTML = ico(colW.c ? CR : CL); $('#h2t').title = colW.c ? 'Hide Comments' : 'Show Comments';
}
[['#h1t', 'l'], ['#h2t', 'c']].forEach(([sel, k]) => {   // one click to hide / show a side column
  const b = $(sel); b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('dblclick', e => e.stopPropagation());
  b.addEventListener('click', e => { e.stopPropagation(); if (colW[k]) { colPrev[k] = colW[k]; colW[k] = 0; } else colW[k] = colPrev[k] || colDef(k); applyCols(); saveCols(); });
});
function swapComView() {   // the left and the comments column are remembered per mode (search / bookmarks) and per view (gallery / post)
  if (!colInit) applyCols();
  const k = mode + (wallOn ? 'g' : 'p'); if (k === panelKeyCur) return;
  if (panelKeyCur) panelMem[panelKeyCur] = { l: colW.l, lp: colPrev.l, c: colW.c, cp: colPrev.c };
  const m = panelMem[k], d = colDef('c');
  if (m) { colW.l = m.l; colPrev.l = m.lp; colW.c = m.c; colPrev.c = m.cp; } else { colW.c = wallOn ? 0 : d; colPrev.c = d; }   // gallery: comments start closed; post view: open
  panelKeyCur = k; applyCols();
}
const saveCols = () => { try { localStorage.setItem('colW', JSON.stringify(colW)); } catch (e) { dbg(e); } };
[['#h1', 'l', 1, 300], ['#h2', 'c', -1, null]].forEach(([sel, k, dir, def]) => {
  const h = $(sel), reset = () => { colW[k] = colDef(k); colPrev[k] = colW[k]; applyCols(); saveCols(); }, reopen = () => { colW[k] = colPrev[k] || colDef(k); applyCols(); saveCols(); };
  h.addEventListener('dblclick', reset);
  h.addEventListener('pointerdown', e => {
    e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('drag');
    const x0 = e.clientX, w0 = colW[k]; let moved = false;
    if (w0) colPrev[k] = w0;
    const mv = ev => { moved = true; const o = colW[k === 'l' ? 'c' : 'l'];
      let w = Math.max(0, Math.min($('#app').clientWidth - o - 180, w0 + dir * (ev.clientX - x0))); colW[k] = w < 70 ? 0 : Math.max(w, 140); applyCols(); };
    const up = () => { h.classList.remove('drag'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); if (!moved && !colW[k]) reopen(); saveCols(); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
  });
});
applyCols();
// Post actions: bookmark / favourite / folder / pull from Reddit / refresh comments
$('#pview').addEventListener('click', e => {
  const b = e.target.closest('#save,#fav,#rfc,#rdp,#folder,#lastf,#tags,#note');
  if (b && cur.post) {
    if (b.id === 'save') flagUndo([cur.id], bmPatch, false, 'Bookmarked');
    else if (b.id === 'fav') flagUndo([cur.id], r => ({ fav: !r.fav }), false, 'Favourite updated');
    else if (b.id === 'folder') openFolderMenu(b, cur.id);
    else if (b.id === 'rdp') pullReddit();
    else if (b.id === 'rfc') refreshComments();
    else if (b.id === 'lastf') toggleFolder(cur.id, lastFolder, !fl(saved.get(cur.id)).includes(lastFolder));
    else if (b.id === 'tags') openTagDlg(cur.id, null, null, gSel.size ? [...gSel] : undefined);   // images ticked in the gallery: tag just those
    else if (b.id === 'note') openNoteDlg(cur.id);
  }
});
const selKeys = e => document.body.classList.toggle('selk', !!(e.ctrlKey || e.metaKey || e.shiftKey));   // holding Ctrl/Shift = selecting, so no magnifier
document.addEventListener('keydown', selKeys); document.addEventListener('keyup', selKeys); window.addEventListener('blur', () => document.body.classList.remove('selk'));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && gSel.size && !document.querySelector('dialog[open]') && $('#lb').style.display !== 'flex') { gClear(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener('click', e => { if (gSel.size && !e.target.closest('#gal .gal-grid img, #pview, #pmore, dialog, #tgdlg') && !(e.ctrlKey || e.metaKey || e.shiftKey)) gClear(); });   // clicking away ends the selection
let gLast = -1;
const gClear = () => { gLast = -1; gSel.clear(); document.querySelectorAll('#gal .gsel').forEach(x => x.classList.remove('gsel')); };
$('#gal').addEventListener('click', e => {
  if (e.target.tagName !== 'IMG' || !e.target.closest('.gal-grid')) return;
  if ((e.ctrlKey || e.metaKey || e.shiftKey) && document.querySelectorAll('#gal .gal-grid img').length < 2) return;   // one image: nothing to pick
  if (e.ctrlKey || e.metaKey || e.shiftKey) {   // Ctrl-click ticks one image, Shift-click ticks every image from the last one to this one
    const L = [...document.querySelectorAll('#gal .gal-grid img')], i = L.indexOf(e.target), s = e.target.dataset.s;
    if (e.shiftKey && gLast >= 0 && gLast < L.length) L.slice(Math.min(gLast, i), Math.max(gLast, i) + 1).forEach(im => { gSel.add(im.dataset.s); im.classList.add('gsel'); });
    else { gSel.has(s) ? gSel.delete(s) : gSel.add(s); e.target.classList.toggle('gsel', gSel.has(s)); }
    gLast = i; return;
  }
  gClear(); lbL = [...document.querySelectorAll('#gal .gal-grid img')]; lbShow(lbL.indexOf(e.target));
});
$('#gal').addEventListener('contextmenu', e => {   // right-click an image (or the ticked ones): tag just those images
  const img = e.target.closest('.gal-grid img'); if (!img || !cur.post) return; e.preventDefault();
  if (document.querySelectorAll('#gal .gal-grid img').length < 2) { gClear(); return openTagDlg(cur.id); }
  if (!gSel.has(img.dataset.s)) { gClear(); gSel.add(img.dataset.s); img.classList.add('gsel'); }
  openTagDlg(cur.id, null, null, [...gSel]);
});
$('#tbbm').onclick = () => bulkToggle('bm'); $('#tbclr').onclick = () => $('#bnone').click();
$('#bbm').onclick = () => bulkToggle('bm'); $('#bfav').onclick = () => bulkToggle('fav');
// Lightbox with arrow-key navigation
let lbL = [], lbI = 0, lbPlay = false, lbTimer = null;
const LB_PLAY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none"><path d="M7 4.5v15l12-7.5z"/></svg>', LB_PAUSE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/></svg>';
function lbAuto(on) {   // autoplay: next image every "seconds per image" (Settings), round and round
  lbPlay = on; clearInterval(lbTimer); const b = $('#lbplay'); b.classList.toggle('on', on); b.innerHTML = on ? LB_PAUSE + ' Pause' : LB_PLAY + ' Autoplay';
  if (on) lbTimer = setInterval(() => { if ($('#lb').style.display !== 'flex') return lbAuto(false); if (lbZ.s > 1) return; lbShow(lbI + 1); }, Math.max(1, +SET.ssSpeed || 4) * 1000);
}
function lbFit() {   // small pictures and gifs grow to fill the window (up to 4x), big ones shrink to fit
  const im = $('#lb > img'); if (!im || !im.naturalWidth) return; const k = Math.min(innerWidth * .96 / im.naturalWidth, innerHeight * .82 / im.naturalHeight, 4);
  im.style.maxWidth = im.style.maxHeight = 'none'; im.style.width = Math.round(im.naturalWidth * k) + 'px'; im.style.height = Math.round(im.naturalHeight * k) + 'px';
}
window.addEventListener('resize', () => { if ($('#lb').style.display === 'flex') lbFit(); });
function lbShow(i) {
  if (!lbL.length) return; if ($('#lb').style.display !== 'flex') lbAuto(false); else if (lbPlay) lbAuto(true); lbI = (i + lbL.length) % lbL.length; lbZ = { s: 1, x: 0, y: 0 }; lbApply();
  { const im = $('#lb > img'); im.onload = lbFit; im.src = lbL[lbI].currentSrc || lbL[lbI].src; if (im.complete) lbFit(); } $('#lbcap').textContent = lbL[lbI].dataset.c || '';
  $('#lbstrip').innerHTML = lbL.length > 1 ? lbL.map((m, k) => `<img src="${esc(m.currentSrc || m.src)}" data-k="${k}" class="${k === lbI ? 'on' : ''}" alt="">`).join('') : '';
  $('#lbprev').hidden = $('#lbnext').hidden = $('#lbplay').hidden = lbL.length < 2; if ($('#lbplay').hidden) lbAuto(false); else if (!$('#lbplay').innerHTML) lbAuto(lbPlay); $('#lb').style.display = 'flex';
}
// Bookmark every scanned post that has images into a folder
const imgPosts = () => [...st.pool.values()].filter(p => getImages(p).length);
function bdFolderUi() { $('#bdn').hidden = $('#bdf').value !== '__new'; }
$('#bdf').onchange = bdFolderUi;
$('#bmall').onclick = () => {
  if (mode !== 'ranked' || !st.pool.size) return status('Run a search first.');
  $('#bdinfo').textContent = `${imgPosts().length} of ${st.pool.size} scanned posts have images${st.sub ? ' in r/' + st.sub : ''}.`;
  $('#bdf').innerHTML = folders().map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('') + '<option value="__new">+ New Folder…</option>';
  $('#bdf').value = folders().length ? folders()[0] : '__new'; $('#bdn').value = ''; $('#bdscan').checked = false; bdFolderUi(); $('#bmdlg').showModal();
};
$('#bdcancel').onclick = () => $('#bmdlg').close();
$('#bdgo').onclick = async () => {
  const name = ($('#bdf').value === '__new' ? $('#bdn').value : $('#bdf').value).trim();
  if (!name) return $('#bdinfo').textContent = 'Type a name for the new folder.';
  const all = $('#bdscan').checked; $('#bmdlg').close();
  if (all) while (!st.done && !st.stop && !st.err && mode === 'ranked') { while (st.scanning) await new Promise(r => setTimeout(r, 300)); await scan(+$('#pages').value); }
  const ps = imgPosts(); if (!ps.length) return status('No posts with images found.');
  setLastFolder(name);
  const n = await setFlags(ps.map(p => p.id), r => ({ bm: true, folders: [...new Set([...fl(r), name])] }), st.pool);
  status(`Bookmarked ${pl(n, 'post')} into “${name}”.`);
};
// Keyboard: ←/→ previous/next post (or image, in the lightbox), B bookmark, F favourite, Esc closes the lightbox
document.addEventListener('keydown', e => { if (e.altKey && (e.key === 'g' || e.key === 'G')) { e.preventDefault(); document.body.classList.toggle('gridov'); } });   // layout grid overlay: 4 px lines, bold every 8 px
document.addEventListener('keydown', e => {   // Esc in post view: back to the gallery (only when nothing else is open that Esc should close first)
  if (e.key !== 'Escape' || wallOn || !cur.id || (mode !== 'saved' && mode !== 'ranked')) return;
  if (document.querySelector('dialog[open]') || $('#lb').style.display === 'flex' || gSel.size || ssOpen() || document.querySelector('.sddpop,details.menu[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
  const b = mode === 'saved' ? $('#savedb') : $('#rsb'); if (b && !b.hidden) setTimeout(() => b.click(), 0);
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') $('#lb').style.display = 'none';
  if ($('#lb').style.display === 'flex') { if (e.key === '+' || e.key === '=') lbZoom(lbZ.s * 1.4, innerWidth / 2, innerHeight / 2); else if (e.key === '-') lbZoom(lbZ.s / 1.4, innerWidth / 2, innerHeight / 2); else if (e.key === '0') lbZoom(1, 0, 0); }
  if ($('#lb').style.display === 'flex' && lbL.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) return lbShow(lbI + (e.key === 'ArrowRight' ? 1 : -1));
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const rows = [...document.querySelectorAll('#rows .item')], i = rows.findIndex(r => r.classList.contains('on')), t = rows[e.key === 'ArrowRight' ? i + 1 : Math.max(i - 1, 0)];
    if (t) { e.preventDefault(); openPost(t.dataset.id); t.scrollIntoView({ block: 'nearest' }); }
  }
  if (e.key === 'b' && $('#save')) $('#save').click();
  if (e.key === 'f' && $('#fav')) $('#fav').click();
  if (e.key === 'c' && !document.querySelector('dialog[open]') && $('#lb').style.display !== 'flex') toggleCom();
});

// RedGifs: official embed, with Reddit's own video copy as a backup when the post has one
function rgInfo(p) {   // sits on the subreddit / user line
  const m = /redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i.exec(p.url_overridden_by_dest || p.url || ''); if (!m) return '';
  return ` · <a href="https://www.redgifs.com/watch/${m[1].toLowerCase()}" target="_blank" rel="noopener">Open on RedGifs ↗</a>`;
}
function rgPost(p, im) {   // RedGifs post: the embed, with the caption / date bar right under it. If RedGifs failed: Reddit's own copy (with a note), else the preview image
  const id = rgIdOf(p); if (!id) return { html: '', noGrid: false };
  const src = p.preview?.images?.[0]?.source, ar = src && src.width && src.height ? src.width / src.height : 16 / 9, dead = rgDead.has(id), rv = rdVid(p), x0 = im[0];
  const useRd = !!rv && (dead || rgPref.has(id)), age = ageText(p, x0 ? x0.s : 0), cap = x0 && x0.c ? `<div class="gcr"><span class="gct">${esc(x0.c)}</span></div>` : '', bar = age || cap ? `<figcaption class="gcap">${age}${cap}</figcaption>` : '';
  if (dead && !rv) return { html: '<div class="rgnote">RedGifs failed to load this clip (it may have been deleted) and Reddit has no video copy, so the preview image is shown instead.</div>', noGrid: false };
  const media = useRd ? `<video class="rg" data-rd="1" data-rg="${id}" data-ar="${ar}" src="${esc(rv)}" controls loop muted playsinline autoplay></video>`
    : `<iframe class="rg" data-rg="${id}" data-ar="${ar}" style="aspect-ratio:${ar}" src="https://www.redgifs.com/ifr/${id}" allowfullscreen loading="lazy"></iframe>`;
  const tog = rv ? `<button type="button" class="sec rgtog" title="${useRd ? 'Back to the RedGifs version (with sound)' : 'Play the copy Reddit kept (no sound)'}">${useRd ? (dead ? 'Retry RedGifs' : 'Play RedGifs') : 'Play Reddit’s copy'}</button>` : '';
  return { html: `${dead ? '<div class="rgnote">RedGifs failed to load this clip, so Reddit’s own copy is shown (it has no sound).</div>' : ''}<div class="rgbox"><div class="rgin${bar ? ' hasbar' : ''}">${tog}${media}${bar}</div></div>`, noGrid: true };
}
const rgPref = new Set();   // posts where you chose Reddit's copy over RedGifs
$('#gal').addEventListener('click', e => {   // the grey button on the video: RedGifs <-> Reddit's copy
  const b = e.target.closest('.rgtog'); if (!b || !cur.post) return; const rgEl = b.parentElement && b.parentElement.querySelector('.rg'), id = (rgEl && rgEl.dataset.rg) || rgIdOf(cur.post);
  if (rgPref.has(id) || rgDead.has(id)) { rgPref.delete(id); rgDead.delete(id); } else rgPref.add(id);
  const g = $('#gal'), y = g.scrollTop; renderPost(cur.post); g.scrollTop = y;
});
// Imgur serves a tiny "removed" picture for deleted images instead of an error; treat it as a failed load
document.addEventListener('load', e => {
  const i = e.target; if (i.tagName !== 'IMG') return;
  if (/^(blob|data):/.test(i.currentSrc || i.src)) { noteRatio(i); return; }   // your own / local copies are never mistaken for a deleted-image stand-in
  if (isPH(i)) { markDel(i); noteRatio(i); if (hmiss() && i.closest('#gal .gal-grid')) { (i.closest('.gi') || i).remove(); scheduleGal(); } return; }   // Reddit's "probably deleted" picture
  const gone = imgurStandIn(i);   // imgur's "removed" / region-blocked picture
  const w = +i.dataset.w || 0, tiny = w >= 400 && i.naturalWidth > 0 && i.naturalWidth <= 250 && i.naturalWidth < w * 0.3;   // a small stand-in where a large image was expected
  if (gone || tiny) return fb(i);
  noteRatio(i);
}, true);

// Ctrl+scroll over the left list scales the preview images; infinite scroll for the results gallery
let listV = 0; try { listV = +(localStorage.getItem('listV') ?? 0); } catch (e) { dbg(e); }
function setListZoom(v) {
  listV = Math.max(0, Math.min(100, v)); try { localStorage.setItem('listV', listV); } catch (e) { dbg(e); }
  const px = Math.round(54 + listV * 1.7);
  $('#list').style.setProperty('--tw', px + 'px'); $('#list').classList.toggle('bigthumb', px >= 110); $('#lz').value = listV;
}
$('#list').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); setListZoom(listV + (e.deltaY < 0 ? 5 : -5)); }, { passive: false });
$('#lz').addEventListener('input', e => setListZoom(+e.target.value));
setListZoom(listV);
$('#subpop').addEventListener('change', e => { const c = e.target; if (!c.dataset.s) return; c.checked ? st.skip.delete(c.dataset.s) : st.skip.add(c.dataset.s); st.shown = 30; renderList(); });
$('#subpop').addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  if (a.dataset.all) st.skip.clear(); else st.pool.forEach(p => st.skip.add(p.subreddit));
  st.shown = 30; updateSubf(true); renderList();
});
new IntersectionObserver(es => { if (es[0].isIntersecting) more(); }, { root: $('#wall'), rootMargin: '300px' }).observe($('#wsent'));

// Swipe between a post's images on gallery cards (all image data is already in the downloaded record: no extra requests)
$('#wall').addEventListener('click', e => {
  const b = e.target.closest('.cnav'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const card = b.closest('.card'); card.dataset.manual = '1';   // once you swipe a card by hand it is never auto-removed or re-shaped
  const id = card.dataset.id, p = (saved.get(id) || {}).post || st.pool.get(id) || full.get(id); if (!p) return;
  const im = getImages(p); if (im.length < 2) return;
  let i = ((+card.dataset.i || 0) + +b.dataset.d + im.length) % im.length;
  if (hmiss()) for (let n = 0; n < im.length && isDelSlot(id, im[i].s); n++) i = (i + +b.dataset.d + im.length) % im.length;   // flick past missing-image stand-ins
  showCardImg(card, im, i);
}, true);
function showCardImg(card, im, i) {
  card.dataset.i = i;
  const box = card.querySelector('.cimg'), tk = box._tk = (box._tk || 0) + 1, cc = card.querySelector('.ccount');
  if (cc) cc.textContent = `${i + 1} / ${im.length}`;
  box.classList.add('busy');
  const t = new Image(), place = () => {
    if (box._tk !== tk) return;   // a newer click superseded this one
    box.classList.remove('busy');
    const n = document.createElement('img'); n.alt = ''; n.src = im[i].u; n.dataset.f = im[i].f || ''; n.dataset.w = im[i].w || ''; n.dataset.h = im[i].h || ''; n.dataset.p = card.dataset.id; n.dataset.s = im[i].s ?? i; n.setAttribute('onerror', 'fb(this)');
    box.firstElementChild.replaceWith(n);
  };
  t.onload = t.onerror = place; t.src = im[i].u;
}
// Refresh comments from the archive (one request, only when you press the button)
const countC = d => (d || []).filter(n => n.kind !== 'more' && n.data && n.data.body != null).reduce((t, r) => t + 1 + countAll(r), 0);
async function refreshComments() {
  if (!cur.post) return; const id = cur.id, my = tok, before = countC(cur.comments);
  status('Refreshing comments…'); if (!cur.comments) $('#cbody').innerHTML = '<p class=muted>Loading comments…</p>';
  try {
    let c = await comGet(id, 3, true); if (my !== tok) return;   // Refresh: always asks again
    if (saved.has(id)) { const o = cleanAll(c); c = o.nodes; await setFlags([id], { cdelN: o.st.del }, null, true); }
    cur.comments = c; renderComments(c);
    if (saved.has(id)) { idx = null; await tx(['comments'], 'readwrite', t => t.put({ id, data: c })); markDirty(); if (saved.get(id).cdel) { await setFlags([id], { cdel: false }, null, true); updateSaveUi(); } }
    const after = countC(c);
    status(after > before ? `${after - before} new comment${after - before === 1 ? '' : 's'} (${after} total).` + (saved.has(id) ? ' Bookmarked copy updated.' : '')
      : `No new comments in the archive (${after} in total). Arctic Shift may not have newer ones yet.`);
  } catch (e) { status('Couldn’t refresh comments: ' + e.message); if (my === tok) { cur.cfail = e; $('#cbody').innerHTML = ''; showFail(null, e); } }
}

// Gallery card quick actions: bookmark / favourite / folder
function syncCard(id) {
  const r = saved.get(id), bm = isBm(r), fv = !!(r && r.fav), fo = fl(r).join(', ');
  document.querySelectorAll(`#wall .card[data-id="${id}"]`).forEach(c => {
    const [b1, b2, b3, b4, b5] = c.querySelectorAll('.ca'); if (!b1) return;
    if (b5) b5.classList.toggle('on', hasTP(r));
    if (b4) b4.classList.toggle('on', hasLinks(r));
    b1.classList.toggle('on', bm); b1.innerHTML = bmSvg(bm); b2.classList.toggle('on', fv); b2.innerHTML = svgStar(fv);
    b3.classList.toggle('on', !!fo); b3.innerHTML = svgFolder(!!fo); b3.title = fo ? 'Folder: ' + fo : 'Add to folder';
    const w = c.querySelector('.wmk'); if (w) w.innerHTML = marks(id);
  });
  const t = document.querySelector(`#rows .item[data-id="${id}"] .itemtitle`);
  if (t) { const m = t.querySelector(':scope > .mk'); if (m) m.remove(); t.insertAdjacentHTML('afterbegin', marks(id)); }
}
async function flagUndo(ids, patch, quiet, label) {   // one change, with an Undo in the toast (removals already show their own)
  const snap = new Map(ids.map(id => [id, saved.has(id) ? clone(saved.get(id)) : null])), n = await setFlags(ids, patch, null, quiet);
  if (ids.every(id => saved.has(id))) toast(typeof label === 'function' ? label() : label, () => restoreRecs(snap)); return n;
}
const cardFlag = (id, patch) => flagUndo([id], patch, mode === 'ranked', () => (patch === bmPatch ? 'Bookmarked' : 'Favourite updated'));
const toggleFolder = (id, name, on) => { if (on) setLastFolder(name); return toggleFolder0(id, name, on); };
const closeFpop = () => { const m = $('#fpop'); if (m) m.remove(); };
const UNBM = { bm: false, fav: false, folders: [], tags: [], people: {}, itags: {}, pdate: '', idates: {}, note: '', links: [], pins: [], cdelN: 0, atg: [], atx: [] };   // removing the bookmark removes the post from every folder and deletes all of its tags, dates and notes
const bmPatch = r => isBm(r) ? UNBM : { bm: true };
const toggleFolder0 = (id, name, on) => setFlags([id], r => { const t = new Set(fl(r)); on ? t.add(name) : t.delete(name); return on ? { bm: true, folders: [...t] } : { folders: [...t] }; }, null, mode === 'ranked');
const toggleFolderMany = (ids, name, on) => { if (on) setLastFolder(name); return setFlags(ids, r => { const t = new Set(fl(r)); on ? t.add(name) : t.delete(name); return on ? { bm: true, folders: [...t] } : { folders: [...t] }; }, null, mode === 'ranked'); };
const pickTargets = id => selMode && picks.has(id) && picks.size > 1 ? [...picks] : [id];   // with several posts ticked, a button on one of them acts on all
function openFolderMenu(btn, id, ids) {
  ids = ids || [id]; closeFpop(); const recs = ids.map(i => fl(saved.get(i))), cf = folders().filter(f => recs.every(a => a.includes(f))), m = document.createElement('div'); m.className = 'fpop'; m.id = 'fpop';
  m.innerHTML = (folders().map(f => `<label><input type="checkbox" data-f="${esc(f)}" ${cf.includes(f) ? 'checked' : ''}> ${svgFolder(false)} ${esc(f)}</label>`).join('') || '<span class="meta">No folders yet</span>') + '<button class="sec" data-new="1">+ New Folder…</button>';
  document.body.append(m); const b = btn.getBoundingClientRect(); m._btn = btn;
  m.style.left = Math.max(4, Math.min(b.left, innerWidth - 220)) + 'px'; m.style.top = Math.max(4, Math.min(b.bottom + 4, innerHeight - m.offsetHeight - 8)) + 'px';
  m.onchange = e => { const c = e.target; if (c.dataset.f) ids.length > 1 ? toggleFolderMany(ids, c.dataset.f, c.checked) : toggleFolder(id, c.dataset.f, c.checked); };
  m.onclick = async e => {
    if (!e.target.closest('[data-new]')) return; closeFpop(); const v = await askText('Name for the new folder', '', 'Create');
    if (v) await (ids.length > 1 ? toggleFolderMany(ids, v, true) : toggleFolder(id, v, true));
  };
}
$('#wall').addEventListener('click', e => {
  const b = e.target.closest('.ca'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const id = b.closest('.card').dataset.id, ids = pickTargets(id), many = ids.length > 1;
  if (b.dataset.a === 'folder') openFolderMenu(b, id, ids); else if (b.dataset.a === 'thumb') openThumbDlg(id); else if (b.dataset.a === 'tag') (many ? openTagDlg(null, null, ids) : openTagDlg(id, cardSlot(b.closest('.card'))));
  else if (many) bulkToggle(b.dataset.a === 'bm' ? 'bm' : 'fav'); else cardFlag(id, b.dataset.a === 'bm' ? bmPatch : r => ({ fav: !r.fav }));
}, true);
document.addEventListener('click', e => { if (!e.target.closest('#fpop,.fbtn')) closeFpop(); });
// Popup menus (folder picker, Options, Filter, Import / Export, Subreddits) close shortly after the pointer leaves them.
// This tracks where the pointer is instead of relying on hover events, so crossing the gap between a button and its menu is fine.
let mx = -1, my = -1, lastMove = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; lastMove = Date.now(); }, { passive: true });
const near = (el, pad = 10) => { if (!el) return false; const r = el.getBoundingClientRect(); return mx >= r.left - pad && mx <= r.right + pad && my >= r.top - pad && my <= r.bottom + pad; };
setInterval(() => {
  const now = Date.now(), list = [...document.querySelectorAll('details.menu[open]')].map(d => ({ el: d, parts: [d, d.querySelector('.pop')], close: () => { d.open = false; } }));
  const fp = $('#fpop'); if (fp) list.push({ el: fp, parts: [fp, fp._btn], close: closeFpop });
  list.forEach(it => {
    const a = document.activeElement, busy = a && a.tagName === 'SELECT' && it.el.contains(a);
    if (!it.el._seen) it.el._seen = now;
    if (busy || it.parts.some(x => near(x)) || lastMove < it.el._seen) { it.el._out = 0; return; }   // pointer inside, a dropdown is open, or the pointer has not moved since it opened
    if (!it.el._out) it.el._out = now; else if (now - it.el._out > 400) { it.close(); it.el._out = 0; it.el._seen = 0; }
  });
}, 120);
// Gallery: hide posts without images (remembered)
try { $('#hnoimg').checked = localStorage.getItem('hnoimg') !== '0'; } catch (e) { dbg(e); }
$('#hnoimg').onchange = () => { try { localStorage.setItem('hnoimg', $('#hnoimg').checked ? '1' : '0'); } catch (e) { dbg(e); } redraw(); };
// History starts clean once: older entries may include typos that never returned a real subreddit
try { if (localStorage.getItem('histV') !== '2') { localStorage.removeItem('recentSubs'); localStorage.setItem('histV', '2'); } } catch (e) { dbg(e); }
fillSubs();
if (!window.showDirectoryPicker) $('#dirbtn').hidden = true;
$('#dirbtn').onclick = async () => { try { const d = await pickSaves(); status(`Saves folder: “${d.name}”.`); } catch (e) { dbg(e); } };

// Pull the live post from Reddit (only works if the post is still up and Reddit allows the request)
async function pullReddit(auto) {
  if (!cur.post) return; const id = cur.id, my = tok; status(auto ? 'Image didn’t load. Checking Reddit…' : 'Checking Reddit…');
  const urls = [`https://www.reddit.com/comments/${id}.json?raw_json=1&limit=1`, `https://api.reddit.com/api/info/?id=t3_${id}&raw_json=1`];
  let live = null, why = '';
  for (const u of urls) {
    try {
      const r = await fetch(u); if (!r.ok) { why = `Reddit answered ${r.status}`; continue; }
      const j = await r.json(), d = Array.isArray(j) ? j[0]?.data?.children?.[0]?.data : j?.data?.children?.[0]?.data;
      if (d && d.id === id) { live = d; break; } why = 'Reddit did not return this post';
    } catch (e) { why = 'the browser could not reach Reddit (blocked or offline)'; }
  }
  if (my !== tok) return;
  if (!live) return status(`Reddit request failed: ${why}. Try the “reddit” link.`);
  const P = cur.post;
  ['preview', 'media_metadata', 'gallery_data', 'is_gallery', 'thumbnail', 'url', 'url_overridden_by_dest', 'post_hint', 'media', 'secure_media', 'crosspost_parent_list', 'score', 'num_comments'].forEach(k => { if (live[k] !== undefined) P[k] = live[k]; });
  if (saved.has(id)) { await tx(['posts'], 'readwrite', t => t.put(saved.get(id))); markDirty(); }
  renderPost(P); updateSaveUi(); redraw();
  status(`Updated from Reddit: ${getImages(P).length} image${getImages(P).length === 1 ? '' : 's'}.` + (live.removed_by_category ? ' The post was removed.' : '') + (saved.has(id) ? ' Bookmarked copy updated.' : ''));
}

// Click a subreddit name to search that subreddit
const sl = sub => sub ? `<a href="#" class="slink" data-s="${esc(sub)}" title="Search all posts in r/${esc(sub)} (Ctrl-click: open it on Reddit)">r/${esc(sub)}</a>` : '';
document.addEventListener('click', e => {
  const a = e.target.closest('.slink'); if (!a) return; e.preventDefault(); e.stopPropagation();
  if (e.ctrlKey || e.metaKey) return void window.open('https://www.reddit.com/r/' + encodeURIComponent(a.dataset.s), '_blank', 'noopener');
  clearFilters(); $('#link').value = ''; $('#link').dispatchEvent(new Event('input'));
  $('#sub').value = a.dataset.s; $('#usr').value = '';
  ['sub', 'usr'].forEach(k => $('#' + k).dispatchEvent(new Event('input'))); startTop();
}, true);

// ===== Image links, local copies, deleted-image detection, hiding, titles, sorting, tidy/full view =====
const badImg = new Set(); try { JSON.parse(localStorage.getItem('badImg') || '[]').forEach(x => badImg.add(x)); } catch (e) { dbg(e); }
const saveBad = () => { while (badImg.size > 5000) badImg.delete(badImg.values().next().value); try { localStorage.setItem('badImg', JSON.stringify([...badImg])); } catch (e) { dbg(e); } };
const delSlots = new Map();   // post id -> Set of image numbers that Reddit answered with its "probably deleted" picture
try { Object.entries(JSON.parse(localStorage.getItem('delSlots') || '{}')).forEach(([k, v]) => delSlots.set(k, new Set(v))); } catch (e) { dbg(e); }
const saveDel = () => { while (delSlots.size > 5000) delSlots.delete(delSlots.keys().next().value); try { localStorage.setItem('delSlots', JSON.stringify(Object.fromEntries([...delSlots].map(([k, v]) => [k, [...v]])))); } catch (e) { dbg(e); } };
const isDelSlot = (id, s) => { const v = delSlots.get(id); return !!v && v.has(s); };
const isDelPost = p => { const im = getImages(p); return im.length > 0 && im.every(x => isDelSlot(p.id, x.s)); };
const localImgs = new Map();   // post id -> Map(image number -> { name, url }) for files found in the images folder
let imgDir = null, imgPending = null, dlRun = false, dlStop = false, dlKind = '';
const hasOverride = id => !!(localImgs.get(id) && localImgs.get(id).size) || hasLinks(saved.get(id));
const slotOverride = (id, s) => !!locOf(id, s) || !!(((saved.get(id) || {}).links || [])[s]);
const rgBk = p => !!p && !!((rgId(p) && rdVid(p)) || playOf(p));   // a RedGifs post Reddit itself has a copy of still counts as having something to show
const wallOk = p => { if (rgBk(p)) return !($('#hdel').checked && isDelPost(p)); const im = getImages(p); return im.length && (!badImg.has(p.id) || hasOverride(p.id)) && !($('#hdel').checked && isDelPost(p)); };
const postOf = id => (saved.get(id) || {}).post || st.pool.get(id) || full.get(id);
let ubq = 0; const updBadSoon = () => { if (!ubq) ubq = requestAnimationFrame(() => { ubq = 0; updBad(); }); };

// Reddit answers a removed image with a small 130x60 "if you are looking for an image, it was probably deleted" picture (HTTP 200, so it never "fails")
const hmiss = () => SET.hideMissing !== false;   // setting: skip Reddit's 130x60 "missing image" stand-in
const isPHsize = (w, h) => w === 130 && h === 60;
const isImgur = i => { try { return /(^|\.)imgur\.com$/i.test(new URL(i.currentSrc || i.src).hostname); } catch (e) { return false; } };
const IMGUR_STANDINS = ['161x81'];   // sizes of the pictures Imgur sends instead of a removed image (HTTP 200, so no error); add any new one here
const imgurStandIn = i => {   // loaded "fine" but it is Imgur's removed / "Content not available in your region" picture, not the post's image
  if (!isImgur(i) || !i.naturalWidth) return false;
  if (IMGUR_STANDINS.includes(i.naturalWidth + 'x' + i.naturalHeight)) return true;
  const w = +i.dataset.w, h = +i.dataset.h;   // the size the archive records for it: a very different shape, or much smaller, means a stand-in
  return !!(w && h && (Math.abs(i.naturalWidth / i.naturalHeight - w / h) / (w / h) > .25 || i.naturalWidth < w * .5));
};
const isPH = i => isPHsize(i.naturalWidth, i.naturalHeight) && /(^|\.)redd\.it$/i.test((() => { try { return new URL(i.currentSrc || i.src).hostname; } catch (e) { return ''; } })());
function markDelSlot(id, slot) {
  let v = delSlots.get(id); if (!v) delSlots.set(id, v = new Set());
  if (!v.has(slot)) { v.add(slot); saveDel(); }
  updBadSoon();
}
function markDel(i) {
  const id = i.dataset.p, slot = +i.dataset.s; if (!id || isNaN(slot)) return;
  markDelSlot(id, slot);
  const card = i.closest('#wall .card'); if (card) { if ($('#hdel').checked) cardFailed(card, 'del'); else if (hmiss()) cardSkip(card); }
}

// A card whose image cannot load (or is Reddit's "deleted" picture): try its other images, otherwise drop the card from the gallery
function cardFailed(card, kind) {
  if (card.dataset.manual) return false;
  const id = card.dataset.id, p = postOf(id); if (!p) return false;
  const im = getImages(p), cur = +card.dataset.i || 0;
  if (im[cur] && slotOverride(id, im[cur].s)) return false;   // your own link or local copy: leave it visible
  const bad = new Set((card.dataset.bad || '').split(',').filter(Boolean).map(Number)); bad.add(cur);
  const next = im.findIndex((x, k) => !bad.has(k) && !isDelSlot(id, x.s));
  if (next >= 0) { card.dataset.bad = [...bad].join(','); showCardImg(card, im, next); return true; }
  if (![...bad].every(k => im[k] && isDelSlot(id, im[k].s))) { badImg.add(id); saveBad(); }
  card.remove();
  $('#wcount').textContent = $('#wcount').textContent.replace(/^\d+/, n => Math.max(0, n - 1)); updBadSoon(); scheduleFull();
  return true;
}
function cardSkip(card) {   // setting on: a tile showing Reddit's missing-image stand-in moves on to the post's next real image
  if (card.dataset.manual) return; const id = card.dataset.id, p = postOf(id); if (!p) return;
  const im = getImages(p), cu = +card.dataset.i || 0; if (im[cu] && slotOverride(id, im[cu].s)) return;
  const bad = new Set((card.dataset.bad || '').split(',').filter(Boolean).map(Number)); bad.add(cu);
  const next = im.findIndex((x, k) => !bad.has(k) && !isDelSlot(id, x.s)); if (next >= 0) { card.dataset.bad = [...bad].join(','); showCardImg(card, im, next); }
}
function updBad() {
  const a = $('#badretry'); a.hidden = !badImg.size || !$('#hnoimg').checked; a.textContent = `${badImg.size} hidden for broken images · retry`;
  let n = 0; delSlots.forEach((_, id) => { const p = postOf(id); if (p && isDelPost(p)) n++; });
  $('#delcount').textContent = n ? `(${n} found)` : '';
}
$('#badretry').onclick = e => { e.preventDefault(); badImg.clear(); saveBad(); updBad(); redraw(); };
$('#hnoimg').addEventListener('change', updBad);
try { $('#hdel').checked = localStorage.getItem('hdel') !== '0'; } catch (e) { dbg(e); }
$('#hdel').onchange = () => { try { localStorage.setItem('hdel', $('#hdel').checked ? '1' : '0'); } catch (e) { dbg(e); } redraw(); };
updBad();

// Show post titles under gallery images (remembered)
try { $('#showt').checked = localStorage.getItem('showTitles') === '1'; } catch (e) { dbg(e); }
const applyTitles = () => { $('#cols').classList.toggle('titles', $('#showt').checked); scheduleFull(); };
$('#showt').onchange = () => { try { localStorage.setItem('showTitles', $('#showt').checked ? '1' : '0'); } catch (e) { dbg(e); } applyTitles(); };
applyTitles();

// Sort box in the gallery bar mirrors the one in Options
$('#wsort').innerHTML = $('#sortby').innerHTML;
function syncSort() {
  document.querySelectorAll('#sortby option[data-s],#wsort option[data-s]').forEach(o => { o.hidden = mode !== 'saved'; o.disabled = mode !== 'saved'; });
  document.querySelectorAll('#sortby option[data-c],#wsort option[data-c]').forEach(o => { const on = mode === 'ranked' && !!st.cmUser; o.hidden = !on; o.disabled = !on; });
  $('#wsort').value = $('#sortby').value;
}
$('#wsort').onchange = () => { $('#sortby').value = $('#wsort').value; $('#sortby').onchange(); };
syncSort();

// Infinite scroll on/off (when off, a Load more button appears at the bottom instead)
function setInf(v) {
  infOn = v; try { localStorage.setItem('infOn2', v ? '1' : '0'); } catch (e) { dbg(e); }
  $('#infb').classList.toggle('on', v); $('#infb').textContent = '∞ Infinite scroll: ' + (v ? 'on' : 'off'); updMore(); if (v) setTimeout(poke, 100);
}
$('#infb').onclick = () => setInf(!infOn);
$('#ownb').onclick = () => { st.hideOwn = !st.hideOwn; st.shown = Math.max(st.shown, 30); renderList(); };
$('#lmore').onclick = $('#wmore').onclick = () => more(true);
function updMore() {
  const ranked = mode === 'ranked' && (st.sub || st.usr), left = ranked ? rankedShown().length > st.shown : false;
  const show = ranked && !infOn && (left || !st.done);
  for (const [id, on] of [['#lmore', !wallOn], ['#wmore', wallOn]]) { const b = $(id); b.hidden = !(show && on); b.disabled = !!st.scanning; b.textContent = st.scanning ? 'Scanning…' : left ? 'Load More Posts' : 'Scan Further Back'; }
}
setInf(infOn);

// ----- Tidy / Full view for the gallery
function setView(v) {
  viewMode = v; try { localStorage.setItem('wallView2', v); } catch (e) { dbg(e); }
  $('#vtidy').classList.toggle('on', v === 'tidy'); $('#vfull').classList.toggle('on', v === 'full'); layoutFull();
}
$('#vtidy').onclick = () => setView('tidy'); $('#vfull').onclick = () => setView('full');
function scheduleFull() { if (viewMode === 'full' && !fq) fq = requestAnimationFrame(() => { fq = 0; layoutFull(); }); }
function unwrapRows(cols) { cols.querySelectorAll(':scope > .frow').forEach(r => { while (r.firstChild) cols.insertBefore(r.firstChild, r); r.remove(); }); }
function layoutFull() {   // justified rows: every tile keeps its picture's shape, rows are scaled to fill the width
  const cols = $('#cols'); cols.classList.toggle('full', viewMode === 'full');
  if (viewMode !== 'full') { unwrapRows(cols); cols.querySelectorAll(':scope > .card').forEach(c => { c.style.width = ''; const b = c.querySelector('.cimg'); if (b) b.style.height = ''; }); return; }
  const cards = [...cols.querySelectorAll('.card')]; if (!cards.length) return;
  const cs = getComputedStyle(cols), W = cols.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2; if (W < 80) return;
  const gap = SET.density === 'compact' ? 4 : 8, cw = parseFloat(cols.style.getPropertyValue('--cw')) || 200, n = cards.length;
  const clampA = a => Math.max(.2, Math.min(5, a));
  const ar = cards.map(c => { const r0 = ratio.get(c.dataset.rid || c.dataset.id); if (r0) return clampA(r0); const im = c.querySelector('img'), w = +(im && im.dataset.w), h = +(im && im.dataset.h); return clampA(w && h ? w / h : .75); });
  const f0 = cards[0].querySelector('img'), known = ratio.get(cards[0].dataset.rid || cards[0].dataset.id) || (f0 && +f0.dataset.w && +f0.dataset.h);
  if (!fullRatio && known) { fullRatio = Math.max(.6, Math.min(1.8, 1 / ar[0])); try { localStorage.setItem('fullRatio2', fullRatio); } catch (e) { dbg(e); } }   // taken from the first tile once, then kept: sorting or filtering never rescales the rows
  cards.forEach((c, k) => { if (c.classList.contains('skel')) ar[k] = clampA(1 / (fullRatio || 1.33)); });   // a placeholder has the shape of a normal tile
  const H = cw * (fullRatio || 1.33), TOL = 1.4;
  ar.forEach((a, i) => { if (!cards[i].classList.contains('xp')) ar[i] = Math.max(a, 150 / H); });   // a tile is never narrower than its button row needs; the picture is cropped to fit   // target row height = the first tile's height; a row never gets taller than 140% of it
  const rows = []; let i = 0;
  while (i < n) {
    let j = i, sum = 0;
    while (j < n) { const w = H * ar[j]; if (j > i && sum + w + (j - i) * gap > W) break; sum += w; j++; }
    let end = j, s = (W - (j - i - 1) * gap) / sum;   // option A: stop here (row is stretched up)
    if (j < n) { const sB = (W - (j - i) * gap) / (sum + H * ar[j]); if (sB > 0 && Math.abs(Math.log(sB)) < Math.abs(Math.log(s))) { end = j + 1; s = sB; } }   // option B: squeeze one more in
    if (s > 1 && (s > TOL || end >= n)) s = 1;   // too tall, or the last row: keep natural size and align left
    rows.push({ from: i, end, hh: H * s }); i = end;
  }
  const want = rows.map(r => cards.slice(r.from, r.end)), have = [...cols.children].map(el => el.classList.contains('frow') ? [...el.children] : null);
  const same = have.length === want.length && have.every((h, k) => h && h.length === want[k].length && h.every((c, j) => c === want[k][j]));
  if (!same) {
    unwrapRows(cols);
    want.forEach(ws => { const row = document.createElement('div'); row.className = 'frow'; cols.insertBefore(row, ws[0]); ws.forEach(c => row.append(c)); });
  }
  rows.forEach(r => { for (let k = r.from; k < r.end; k++) { cards[k].style.width = Math.floor(r.hh * ar[k]) + 'px'; const b = cards[k].querySelector('.cimg'); if (b) b.style.height = Math.round(r.hh) + 'px'; } });
}
const noteRatio = i => {
  if (i.closest('.gal-grid')) { const gi = i.closest('.gi'); if (gi && i.naturalWidth) gi.querySelector('.gimg').style.setProperty('--ar', i.naturalWidth + '/' + i.naturalHeight); scheduleGal(); }
  const c = i.closest('#cols .card'); if (!c || !i.naturalWidth || c.dataset.manual) return;
  const rk = c.dataset.rid || c.dataset.id, a = i.naturalWidth / i.naturalHeight, o = ratio.get(rk); ratio.set(rk, a);
  if (viewMode === 'full' && (!o || Math.abs(o - a) / o > .02)) scheduleFull();
};
new ResizeObserver(() => { scheduleFull(); scheduleGal(); }).observe($('#wall'));
new ResizeObserver(() => scheduleGal()).observe($('#gal'));

// ----- post view: images auto-fitted to the screen, centred; optional equal heights; manual size via - / +
const AUTO_MAX = Infinity;   // every post can be auto-fitted, however many images it has
function goManual() {   // first manual change starts from the size you are looking at
  if (!galManual) {
    const g = document.querySelector('#gal .gal-grid'), i = g && g.querySelector('img');
    if (i && g.clientWidth > 61) { zoomV = Math.max(0, Math.min(100, Math.round(100 * Math.log(Math.max(60, i.getBoundingClientRect().width) / 60) / Math.log(g.clientWidth / 60)))); try { localStorage.setItem('zoomV', zoomV); } catch (e) { dbg(e); } }
    galManual = true;
  }
}
function syncZpct() {   // the Scale % always matches what is on screen, also after Auto Size (x1 / x2 / x3)
  const z = $('#zpct'), g = document.querySelector('#gal .gal-grid'); if (!z || !g) return;
  if (galManual) { z.textContent = scalePct(zoomV) + '%'; return; }
  const i = g.querySelector('img'), W = g.clientWidth, w = i ? i.getBoundingClientRect().width : 0; if (!w || !W) return;
  z.textContent = scalePct(Math.max(0, Math.min(100, 100 * Math.log(Math.max(60, w) / 60) / Math.log(Math.max(61, W) / 60)))) + '%';
}
function scheduleGal() { if (!gq) gq = requestAnimationFrame(() => { gq = 0; layoutGal(); }); }
function fitRg() {   // RedGifs / video embeds keep their own shape, plus a little width for RedGifs' side buttons, and never run off the bottom
  const gal = $('#gal'); gal.querySelectorAll('.rg').forEach(f => {
    if (f.closest('.gimg')) return;   // clips inside a merged post's grid are sized by their tile
    const box = f.closest('.rgbox') || f.parentElement, inn = f.closest('.rgin'), bar = inn && inn.querySelector('.gcap');
    const ar = +f.dataset.ar || 16 / 9, extra = f.tagName === 'IFRAME' ? 64 : 0, W = (box.clientWidth || gal.clientWidth) - 2;
    const top = f.getBoundingClientRect().top - gal.getBoundingClientRect().top + gal.scrollTop, avail = gal.clientHeight - top - 44 - (bar ? bar.offsetHeight : 0);
    const h = Math.max(140, Math.min(avail, (W - extra) / ar)); f.style.aspectRatio = 'auto'; f.style.maxHeight = 'none'; f.style.height = Math.round(h) + 'px'; f.style.width = Math.round(h * ar + extra) + 'px';
    if (inn) inn.style.width = Math.round(h * ar + extra) + 'px';   // the caption bar follows the embed's width
  });
}
function rowsH(g, imgs, k) {   // the biggest picture height at which everything sits in k rows that all fit on screen (0 = not possible)
  const n = imgs.length, gal = $('#gal'), W = g.clientWidth, gap = 8; if (n < k || !W) return 0;
  const nat = imgs.map(i => i.naturalWidth && i.naturalHeight ? [i.naturalWidth, i.naturalHeight] : (+i.dataset.w && +i.dataset.h ? [+i.dataset.w, +i.dataset.h] : null)), ar = nat.map(x => x ? x[0] / x[1] : 1.33);
  const top = g.getBoundingClientRect().top - gal.getBoundingClientRect().top + gal.scrollTop, vh = gal.clientHeight, avail = Math.max(160, vh - top - 14 - (g.querySelector('.gcap') ? 40 : 0));
  const cap = nat.every(Boolean) ? 2 * Math.max(...nat.map(x => x[1])) : 1e9, wOf = (h, i) => Math.min(W, h * ar[i]);
  const rowsOf = h => { let rows = 1, x = 0; for (let i = 0; i < n; i++) { const w = wOf(h, i); if (i && x + gap + w > W + .5) { rows++; x = w; } else x = i ? x + gap + w : w; } return rows; };
  const hmax = Math.min((avail - gap * (k - 1)) / k, cap); return hmax < 60 || rowsOf(hmax) < k ? 0 : hmax;   // half the screen-fit height; not offered when that would just make one row
}
let galBest = true, galH1 = 0;
function setHandleH() {   // side-panel pills keep one height; their middle sits halfway between the top of the post title and the bottom of the tags row
  const g = $('#gal'), ti = cur.post && !wallOn && g.querySelector('.ptitle'), h = ti && g.querySelector('.ghead'); let v = 46;
  if (ti && h && g.scrollTop < 2) { const gt = g.querySelector('#gtags'), gb = gt && gt.children.length ? gt.getBoundingClientRect().bottom : h.getBoundingClientRect().bottom, gr = g.getBoundingClientRect(); v = Math.max(46, Math.round((ti.getBoundingClientRect().top + gb) / 2 - gr.top)); }
  $('#app').style.setProperty('--hbc', v + 'px');
}
const pvMem = new Map();
function layoutGal() {
  fitRg(); setHandleH();
  const g = document.querySelector('#gal .gal-grid'); if (!g) return;
  { const i0 = g.querySelector('img'); if (!wallOn && cur.id && i0 && i0.dataset.p === cur.id) pvMem.set(cur.id, { manual: galManual, mode: galMode, best: galBest, zoom: zoomV }); }
  setTimeout(syncZpct, 0);
  const W = g.clientWidth; if (!W) return; const gap = 8, gal = $('#gal');
  const imgs = [...g.querySelectorAll(':scope > img, :scope > .gi img')], n = imgs.length;   // (a post with captions wraps each image in a .gi box)
  const auto = !galManual && n > 0 && n <= AUTO_MAX && (n === 1 || eqOn);
  const ab = $('#zauto'); if (ab) { ab.classList.toggle('on', auto); ab.textContent = auto && galMode >= 2 ? 'Auto Size ×' + galMode : 'Auto Size'; ab.title = 'Fit the images to the screen'; }
  g.classList.toggle('auto', auto);
  if (auto) {   // biggest size where the first row is fully on screen and, if there is a second row, a strip of it peeks out below
    g.classList.remove('eq');
    const nat = imgs.map(i => i.naturalWidth && i.naturalHeight ? [i.naturalWidth, i.naturalHeight] : (+i.dataset.w && +i.dataset.h ? [+i.dataset.w, +i.dataset.h] : null));
    const ar = nat.map(x => x ? x[0] / x[1] : 1.33);
    const top = g.getBoundingClientRect().top - gal.getBoundingClientRect().top + gal.scrollTop, vh = gal.clientHeight;
    const avail = Math.max(160, vh - top - 14 - (g.querySelector('.gcap') ? 40 : 0)), peek = Math.max(28, Math.min(72, vh * .07));
    const cap = nat.every(Boolean) ? 2 * Math.max(...nat.map(x => x[1])) : 1e9;   // never blow small pictures up past 2x
    const wOf = (h, i) => Math.min(W, h * ar[i]);
    const rowsOf = h => { let rows = 1, x = 0; for (let i = 0; i < n; i++) { const w = wOf(h, i); if (i && x + gap + w > W + .5) { rows++; x = w; } else x = i ? x + gap + w : w; } return rows; };
    let lo = 40, hi = Math.max(40, Math.min(avail, cap));
    if (rowsOf(hi) === 1) lo = hi; else while (hi - lo > 1) { const mid = (lo + hi) / 2; if (rowsOf(mid) === 1) lo = mid; else hi = mid; }
    let h = lo; const hp = Math.min(avail - gap - peek, cap);
    if (n > 1 && hp >= 40 && rowsOf(hp) > 1) h = hp;   // stacking bigger beats squeezing side by side
    if (n > 1) { const h2 = (W - gap) / (ar[0] + ar[1]); const he = Math.min(h, W / Math.max(ar[0], ar[1])); if (he > h2 && h2 >= Math.max(150, he * .45)) h = h2; }   // at least two pictures side by side, unless that would make them tiny (very wide pictures)
    galH1 = h;
    if (galBest) { galMode = 1; for (const k of [3, 2]) { const t = rowsH(g, imgs, k); if (t && Math.abs(t - h) > 3) { galMode = k; break; } } }
    if (galMode >= 2) { const tk = rowsH(g, imgs, galMode); if (tk) h = tk; else galMode = 1; }
    if (ab) { ab.textContent = galMode >= 2 ? 'Auto Size ×' + galMode : 'Auto Size'; ab.title = galMode >= 2 ? `Fitting ${galMode} rows on the screen (click for the next size)` : 'Fit the images to the screen (click again for more rows, when possible)'; }
    imgs.forEach((im, i) => { const w = wOf(h, i), f = im.closest('.gi'); if (f) { f.style.width = Math.floor(w) + 'px'; f.querySelector('.gimg').style.height = Math.round(w / ar[i]) + 'px'; } else { im.style.width = Math.floor(w) + 'px'; im.style.height = Math.round(w / ar[i]) + 'px'; } });
    return;
  }
  imgs.forEach(i => { i.style.width = ''; i.style.height = ''; const f = i.closest('.gi'); if (f) { f.style.width = ''; f.querySelector('.gimg').style.height = ''; } });
  g.classList.toggle('eq', eqOn);
  const mc = Math.min(W, Math.round(60 * Math.pow(Math.max(W, 61) / 60, zoomV / 100)));   // slider runs from 60px up to the full width
  const cols = Math.max(1, Math.floor((W + gap) / (mc + gap))), cw = Math.floor((W - (cols - 1) * gap) / cols);
  g.style.setProperty('--cw', cw + 'px');
  if (eqOn) {
    const f = g.querySelector('img'); let h = 300;
    if (f) { const nw = f.naturalWidth || +f.dataset.w, nh = f.naturalHeight || +f.dataset.h; if (nw && nh) h = mc * nh / nw; }   // equal heights: size follows the slider smoothly, not in whole columns
    g.style.setProperty('--eh', Math.round(Math.max(80, Math.min(h, innerHeight * .85))) + 'px');
  }
}

// ----- images folder (File System Access API: Chrome / Edge)
const canDir = !!window.showDirectoryPicker;
const safeName = s => String(s || '').replace(/[^A-Za-z0-9_-]/g, '') || 'unknown';
const MIMEX = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'image/avif': 'avif', 'image/bmp': 'bmp' };
const FILE_RE = /^(.+?)_([a-z0-9]{4,8})(?:_(\d{1,3}))?\.(jpe?g|png|gif|webp|avif|bmp)$/i;   // older naming: subreddit_postid.jpg / subreddit_postid_2.jpg (still recognised)
const EXT_RE = /\.(jpe?g|png|gif|webp|avif|bmp)$/i;
// New naming: subreddit_username_post-title_1.jpg  (image number last; the title is shortened, and a post id is added only if two saved posts would get the same name)
const slug = (t, max) => {
  let o = String(t || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  if (o.length > max) { o = o.slice(0, max); const k = o.lastIndexOf('-'); if (k > max * .5) o = o.slice(0, k); o = o.replace(/-+$/, ''); }
  return o;
};
const baseOf = p => `${safeName(p.subreddit)}_${safeName(p.author)}_${slug(p.title, 50) || 'untitled'}`;
const baseCounts = () => { if (!nameCnt) { nameCnt = new Map(); saved.forEach(r => { const b = baseOf(r.post).toLowerCase(); nameCnt.set(b, (nameCnt.get(b) || 0) + 1); }); } return nameCnt; };
const fileBase = (p, id) => baseCounts().get(baseOf(p).toLowerCase()) > 1 ? `${baseOf(p)}-${id}` : baseOf(p);
const fileNameFor = (p, id, slot, ext) => `${fileBase(p, id)}_${slot + 1}.${ext}`;
async function ensureImgDir(ask) {
  if (!canDir) { if (ask) status('Saving images needs Chrome or Edge.'); return null; }
  try {
    let d = imgDir || imgPending || await hget('images');
    if (d && (await d.queryPermission({ mode: 'readwrite' })) !== 'granted') {
      if (!ask) { imgPending = d; return null; }
      if ((await d.requestPermission({ mode: 'readwrite' })) !== 'granted') d = null;
    }
    if (!d && ask) { status('Choose your “downloaded images” folder (one time only).'); d = await window.showDirectoryPicker({ mode: 'readwrite', id: 'rav-images' }); await hset(d, 'images'); }
    if (!d) return null;
    const fresh = d !== imgDir; imgDir = d; imgPending = null; if (fresh) await scanLocal();
    return d;
  } catch (e) { if (e.name !== 'AbortError') status('Images folder problem: ' + e.message); return null; }
}
async function scanLocal() {   // the folder itself is the record of what is downloaded, so nothing is ever downloaded twice
  if (!imgDir) return;
  await savedReady;
  const keys = new Map();   // file name without extension -> [post id, image slot]
  saved.forEach(r => { const n = Math.max(slotCount(r), 1); for (let i = 0; i < n; i++) keys.set(`${fileBase(r.post, r.id)}_${i + 1}`.toLowerCase(), [r.id, i]); });
  const m = new Map(), jobs = [];
  for await (const [name, h] of imgDir.entries()) {
    if (h.kind !== 'file' || !EXT_RE.test(name)) continue;
    let hit = keys.get(name.replace(EXT_RE, '').toLowerCase());
    if (!hit) { const k = FILE_RE.exec(name); if (!k || (k[3] && +k[3] < 2)) continue; hit = [k[2].toLowerCase(), k[3] ? +k[3] - 1 : 0]; }
    const [id, slot] = hit;
    jobs.push(h.getFile().then(f => { if (!m.has(id)) m.set(id, new Map()); const o = locOf(id, slot); m.get(id).set(slot, o && o.name === name && o.size === f.size && o.mod === f.lastModified ? o : { name, size: f.size, mod: f.lastModified, url: URL.createObjectURL(f) }); }).catch(() => {}));
  }
  await Promise.all(jobs);
  const keepU = new Set(); m.forEach(mm => mm.forEach(v => keepU.add(v.url))); let gone = false;   // reuse unchanged files' URLs: revoking a URL that is still on screen is what made local images fail to load
  localImgs.forEach(mm => mm.forEach(v => { if (!keepU.has(v.url)) { URL.revokeObjectURL(v.url); gone = true; } })); localImgs.clear(); m.forEach((v, k) => localImgs.set(k, v));
  updDlInfo(); redraw(); if (cur.post) { updThumbNote(); if (gone) renderPost(cur.post); }
}
const srcOf = (p, r, s) => { const raw = getImagesRaw(p)[s], link = ((r && r.links) || [])[s]; return link && !vlink(link) ? [link] : raw ? [raw.o, raw.f, raw.u].filter(Boolean) : []; };
const slotCount = r => Math.max(getImagesRaw(r.post).length, ((r.links) || []).length);
const slotsToGet = (r, first) => { const out = [], n = first ? 1 : slotCount(r); for (let i = 0; i < n; i++) if (srcOf(r.post, r, i).length && !locOf(r.id, i) && !isDelSlot(r.id, i)) out.push(i); return out; };
function updDlInfo() {
  const el = $('#dlinfo'); if (!el) return;
  $('#imgdir').hidden = !canDir;
  $('#imgdir').innerHTML = svgFolder(false) + ' ' + (imgDir ? esc(imgDir.name) + ' ' + SV('<path d="M5 12.5l4.5 4.5L19 7"/>') : imgPending ? 'Reconnect images folder' : 'Choose images folder…');
  let all = 0, have = 0; const seenU = new Set();
  saved.forEach(r => { const a = slotsToGet(r, false).filter(sl => { const u = srcOf(r.post, r, sl)[0]; if (seenU.has(u)) return false; seenU.add(u); return true; }); all += a.length; const m = localImgs.get(r.id); if (m) have += m.size; });
  const uniqAll = all;
  $('#dlimgs').innerHTML = dlRun && dlKind === 'all' ? 'Stop Downloading' : `${SV('<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>')} Download All ${uniqAll} remaining image${uniqAll === 1 ? '' : 's'}`;
  $('#dlimgs').disabled = !canDir;
  el.textContent = !canDir ? 'Saving images to a folder needs Chrome or Edge.' : imgDir ? `${have} image${have === 1 ? '' : 's'} from your bookmarked posts ${have === 1 ? 'is' : 'are'} in your images folder; ${all} still to download.` : 'Not connected to your images folder yet.';
}
$('#imgdir').onclick = async () => {
  if (imgDir || !(imgPending || await hget('images'))) { try { const d = await window.showDirectoryPicker({ mode: 'readwrite', id: 'rav-images' }); await hset(d, 'images'); imgDir = null; imgPending = d; } catch (e) { return; } }
  if (await ensureImgDir(true)) status(`Images folder: “${imgDir.name}”.`);
};

async function sniffType(b) {   // some hosts label a gif "application/octet-stream" or similar: look at the file itself
  if (/^image\//.test(b.type)) return b.type;
  const u = new Uint8Array(await b.slice(0, 12).arrayBuffer()), t = String.fromCharCode(...u);
  if (t.startsWith('GIF8')) return 'image/gif'; if (u[0] === 0x89 && t.slice(1, 4) === 'PNG') return 'image/png'; if (u[0] === 0xFF && u[1] === 0xD8) return 'image/jpeg';
  if (t.startsWith('RIFF') && t.slice(8, 12) === 'WEBP') return 'image/webp';
  return '';
}
async function fetchSlot(p, r, s) {   // returns { blob } or { why }
  const c = srcOf(p, r, s); if (!c.length) return { why: 'none' };
  let why = 'gone', ph = false, vid = false;
  for (const u of [...new Set(c)]) {
    try {
      const res = await fetch(u, { mode: 'cors', referrerPolicy: 'no-referrer' });
      if (!res.ok) continue;
      let b = await res.blob(); if (!b.size) continue;
      const t = await sniffType(b); if (!t) { if (/^video\//.test(b.type)) vid = true; continue; }
      if (t !== b.type) b = b.slice(0, b.size, t);
      let dead = false; try { const bm = await createImageBitmap(b); dead = isPHsize(bm.width, bm.height); bm.close && bm.close(); } catch (e) { dbg(e); }
      if (dead) { ph = true; continue; }
      return { blob: b };
    } catch (e) { why = 'blocked'; }   // network error or the host does not allow this page to read it
  }
  if (ph) markDelSlot(p.id, s);
  return { why: ph ? 'deleted' : vid ? 'video' : why };
}
async function writeSlot(id, slot, blob) {
  const p = postOf(id), name = fileNameFor(p, id, slot, MIMEX[blob.type] || 'jpg'), old = locOf(id, slot);
  const w = await (await imgDir.getFileHandle(name, { create: true })).createWritable(); await w.write(blob); await w.close();
  if (old) { URL.revokeObjectURL(old.url); if (old.name !== name) await imgDir.removeEntry(old.name).catch(() => {}); }
  if (!localImgs.has(id)) localImgs.set(id, new Map());
  localImgs.get(id).set(slot, { name, url: URL.createObjectURL(blob) }); badImg.delete(id);
}
const tally = () => ({ ok: 0, blocked: 0, gone: 0, deleted: 0, none: 0, video: 0 });
function tallyText(t, total) {
  const bad = t.blocked + t.gone;
  return `Saved ${t.ok} new image${t.ok === 1 ? '' : 's'}` + (total != null ? `; ${total} already downloaded were skipped` : '') + (t.none ? `; ${t.none} have no image` : '') + (t.deleted ? `; ${t.deleted} were deleted on Reddit` : '') + (t.video ? `; ${t.video} ${t.video === 1 ? 'is a video clip (mp4)' : 'are video clips (mp4)'} and cannot be saved as an image` : '') +
    (bad ? `; ${bad} could not be fetched (${t.blocked} blocked by the image host, ${t.gone} removed or expired). Run it again later to retry those.` : '.');
}
async function downloadSlots(id, only, force) {   // every image of one post (or just the given image numbers)
  const r = saved.get(id), p = r && r.post; if (!p) return status('Bookmark or favourite this post first.');
  if (!(await ensureImgDir(true))) return;
  const slots = (only || [...Array(slotCount(r)).keys()]).filter(s => srcOf(p, r, s).length && (force || (!locOf(id, s) && !isDelSlot(id, s)))), t = tally();
  if (!slots.length) return status('This post’s images are already saved.');
  for (let i = 0; i < slots.length; i++) {
    status(`Saving image ${i + 1} of ${slots.length}…`);
    const res = await fetchSlot(p, r, slots[i]);
    if (res.blob) { try { await writeSlot(id, slots[i], res.blob); t.ok++; } catch (e) { t.gone++; } } else t[res.why] = (t[res.why] || 0) + 1;
  }
  saveBad(); redraw(); if (cur.id === id) { renderPost(cur.post); updateSaveUi(); } updDlInfo();
  status(tallyText(t, null).replace(/^Saved 0 new images; /, 'Nothing new saved; '));
}
async function downloadAll() {
  if (dlRun) { dlStop = true; return; }
  if (!(await ensureImgDir(true))) return;
  await scanLocal();   // re-read the folder first, so existing images are skipped
  const todo = []; let have = 0;
  const seenU = new Set(); saved.forEach(r => { slotsToGet(r, false).forEach(s => { const u = srcOf(r.post, r, s)[0]; if (seenU.has(u)) return; seenU.add(u); todo.push([r, s]); }); const n = slotCount(r); for (let i = 0; i < n; i++) if (locOf(r.id, i)) have++; });
  if (!todo.length) return status(`All images are already saved (${have}).`);
  dlRun = true; dlStop = false; dlKind = 'all'; updDlInfo(); const t = tally();
  for (let i = 0; i < todo.length && !dlStop; i++) {
    const [r, s] = todo[i]; status(`Downloading images… ${i + 1} of ${todo.length} (${t.ok} saved)`);
    const res = await fetchSlot(r.post, r, s);
    if (res.blob) { try { await writeSlot(r.id, s, res.blob); t.ok++; } catch (e) { t.gone++; } } else t[res.why] = (t[res.why] || 0) + 1;
    await sleep(120);
  }
  dlRun = false; dlKind = ''; saveBad(); updDlInfo(); redraw(); if (cur.post) { renderPost(cur.post); updateSaveUi(); }
  status((dlStop ? 'Stopped. ' : '') + tallyText(t, have));
}
$('#dlimgs').onclick = () => downloadAll();
// pick up images you drop into the folder by hand as soon as you come back to this tab
let lastScan = 0;
document.addEventListener('visibilitychange', async () => { if (document.hidden || !imgDir || dlRun || Date.now() - lastScan < 3000) return; lastScan = Date.now(); try { await scanLocal(); } catch (e) { dbg(e); } });

// per-post note (post view): suggests keeping local copies
function updThumbNote() {
  const n = $('#thnote'); if (!n || !cur.post) return;
  const r = saved.get(cur.id), rcHtml = r && canDir && !imgDir && imgPending ? '<span class="muted">' + SV('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>') + ' Your local image copies are not loaded (the images folder needs to be reconnected), so images come from the web.</span>' : '';
  if (!r || !canDir) { n.innerHTML = ''; return; }
  const im = getImages(cur.post), tot = im.length, done = im.filter(x => locOf(cur.id, x.s)).length, left = slotsToGet(r, false).length;
  n.innerHTML = !tot ? '' : !left && done ? `<button id="dlthumb" class="done" data-force="1" title="Click to download again">✓ ${done === 1 ? 'Image saved' : 'Images saved'}</button>`
    : left ? `<span class="muted">${left === tot ? (tot === 1 ? 'This image is' : 'These ' + tot + ' images are') : left + ' of ' + tot + ' images are'} not saved on your computer.</span><button id="dlthumb">⤓ Save ${left > 1 ? 'all ' + left + ' images' : 'image'} to images folder</button>` : '';
  n.innerHTML = rcHtml + n.innerHTML;
}
$('#pview').addEventListener('click', e => {
  const d = e.target.closest('#dlthumb');
  if (d) downloadSlots(cur.id, null, d.dataset.force === '1');
  else if (e.target.closest('#thumb') && cur.post) openThumbDlg(cur.id);
});
$('#gal').addEventListener('click', e => {
});

// ----- image dialog: rows of link / uploaded file, drag to reorder, duplicate hints, match original order
let thId = null, thTarget = null, thSnap = '';
const directLink = v => { const m = /^https?:\/\/(?:www\.)?imgur\.com\/([A-Za-z0-9]{5,8})\/?$/.exec(v); return m ? `https://i.imgur.com/${m[1]}.jpg` : v; };   // imgur.com/abc123 is a web page; the picture lives on i.imgur.com
const okLink = v => /^https?:\/\//i.test(v) || /^data:image\//i.test(v);
const thMsg = t => { $('#thmsg').textContent = t || ''; };
const rowVal = d => d._file ? '' : (d._data || directLink(d.querySelector('.thin').value.trim()));
const rowKey = d => d._file ? 'file:' + d._file.name + ':' + d._file.size : d._data ? 'data:' + d._data.length + d._data.slice(-40) : directLink(d.querySelector('.thin').value.trim());
function thDupes() {   // identical link / file = duplicate; same pixel size = might be one
  const rows = [...$('#throws').children];
  rows.forEach((d, i) => {
    const w = d.querySelector('.thwarn'), k = rowKey(d); let msg = '', kind = '';
    if (k) for (let j = 0; j < i && !msg; j++) if (rowKey(rows[j]) === k) { msg = `Duplicate image: the same ${d._file ? 'file' : 'link'} as Image ${j + 1}`; kind = 'dup'; }
    if (k && !msg && d._dim) for (let j = 0; j < i && !msg; j++) { const e = rows[j]._dim; if (e && e[0] === d._dim[0] && e[1] === d._dim[1]) { msg = `? Might be a duplicate of Image ${j + 1} (same size, ${e[0]}×${e[1]})`; kind = 'maybe'; } }
    const old = w.textContent; w.hidden = !msg; w.textContent = msg; w.className = 'thwarn ' + kind;
    if (msg && msg !== old) { void w.offsetWidth; w.classList.add('fl'); }
  });
}
function thRenumber() {
  const p = thId && postOf(thId), raw = p ? getImagesRaw(p) : [];
  [...$('#throws').children].forEach((d, i) => {
    const x = d._mi != null ? raw[d._mi] : raw[i], mq = p && p.merged && x ? p.merged.parts.find(q => q.id === x.part) : null; d.querySelector('b').textContent = `Image ${i + 1}`; d.title = mq ? `${mq.title} · u/${mq.author}` : '';
    d.querySelector('.thin').placeholder = d._file ? d._file.name : d._data ? 'Uploaded image (saved with the post)' : x ? 'Original: ' + (x.o || x.f || x.u) : 'https://… link to an image (e.g. i.imgur.com/abc.jpg)';
  });
  thDupes();
}
function thPv(d) {
  const im = d.querySelector('.thpv'), v = d._file ? d._fileUrl : (d._data || directLink(d.querySelector('.thin').value.trim()));
  d._dim = null; thMsg('');
  if (!v || !(okLink(v) || /^blob:/.test(v))) { im.hidden = true; thDupes(); return; }
  im.hidden = false;
  im.onload = () => { d._dim = [im.naturalWidth, im.naturalHeight]; thDupes(); };
  im.onerror = () => { im.hidden = true; d._dim = null; thMsg(`${d.querySelector('b').textContent}: that link does not load as an image (it may be a web page rather than a direct image link). You can still save it.`); thDupes(); };
  im.src = v; thDupes();
}
function setRowFile(d, f) {
  if (d._fileUrl) URL.revokeObjectURL(d._fileUrl);
  d._file = f || null; d._fileUrl = f ? URL.createObjectURL(f) : ''; if (f) { d._data = null; d.querySelector('.thin').value = ''; }
  thRenumber(); thPv(d);
}
function addThRow(v = '') {
  const d = document.createElement('div'); d.className = 'throw';
  if (/^data:image\//i.test(v)) { d._data = v; v = ''; }
  d.innerHTML = `<b></b><input type="text" class="thin" value="${esc(v)}"><img class="thpv" alt="" hidden><button type="button" class="sec thfile" title="Upload an image from your computer">${SV_UP}</button><button type="button" class="sec thx" title="Clear this row">✕</button><span class="thh" title="Drag to reorder">${SV_GRIP}</span><div class="thwarn" hidden></div>`;
  $('#throws').append(d); thRenumber(); thPv(d); return d;
}
function thAddFiles(files, target) {
  const fs = [...files].filter(f => /^image\//.test(f.type)); if (!fs.length) return thMsg('That was not an image file.');
  fs.forEach((f, k) => {
    let d = k === 0 && target ? target : [...$('#throws').children].find(x => !x._file && !x._data && !x.querySelector('.thin').value.trim());
    if (!d) d = addThRow(''); setRowFile(d, f);
  });
}
function openThumbDlg(id) {
  const p = postOf(id), r = saved.get(id); if (!p) return status('Open a post first.');
  thId = id; $('#thinfo').textContent = p.title; thMsg(''); $('#throws').innerHTML = '';
  const L = (r && r.links) || [];
  if (p.merged) { $('#thinfo').textContent = p.title + ' · drag ≡ to reorder: the usernames and comments follow the images'; getImages(p).forEach(x => { addThRow(L[x.s] || '')._mi = x.s; }); thRenumber(); }
  else for (let i = 0; i < Math.max(1, L.length); i++) addThRow(L[i] || '');
  $('#thdl').checked = canDir; $('#thdl').parentElement.hidden = !canDir; $('#thclear').hidden = !hasLinks(r); thSnap = thVals(); $('#thgo').classList.remove('flash'); $('#thdlg').showModal(); $('#throws .thin').focus();
}
$('#thadd').onclick = () => addThRow('').querySelector('.thin').focus();
$('#thfile').onclick = () => { thTarget = null; $('#thfiles').multiple = true; $('#thfiles').click(); };
$('#thfiles').onchange = e => { thAddFiles(e.target.files, thTarget); thTarget = null; e.target.value = ''; };
$('#throws').addEventListener('input', e => {
  if (!e.target.classList.contains('thin')) return; const d = e.target.closest('.throw');
  if (d._file) { URL.revokeObjectURL(d._fileUrl); d._file = null; d._fileUrl = ''; } d._data = null; thRenumber(); thPv(d);
});
$('#throws').addEventListener('click', e => {
  const f = e.target.closest('.thfile'); if (f) { thTarget = f.closest('.throw'); $('#thfiles').multiple = false; $('#thfiles').click(); return; }
  const x = e.target.closest('.thx'); if (!x) return; const d = x.closest('.throw'), rows = $('#throws').children;
  d.querySelector('.thin').value = ''; d._data = null; setRowFile(d, null); if (rows.length > 1 && d === rows[rows.length - 1]) { d.remove(); thRenumber(); }
});
$('#throws').addEventListener('pointerdown', e => {   // drag a row by its ≡ handle
  const h = e.target.closest('.thh'); if (!h) return; e.preventDefault();
  const row = h.closest('.throw'), box = $('#throws'); row.classList.add('dragging');
  const mv = ev => { const t = [...box.children].filter(x => x !== row).find(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; }); if ((t || null) !== row.nextElementSibling) box.insertBefore(row, t || null); };
  const up = () => { row.classList.remove('dragging'); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); thRenumber(); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);   // on document: moving the row in the DOM would drop a pointer capture
});
{   // drag and drop image files (or an image dragged from another tab) onto the dialog
  const dlg = $('#thdlg'), clearDrop = () => { dlg.classList.remove('drag'); dlg.querySelectorAll('.throw.drop').forEach(x => x.classList.remove('drop')); };
  dlg.addEventListener('dragover', e => {
    if (!e.dataTransfer || ![...e.dataTransfer.types].some(t => t === 'Files' || t === 'text/uri-list')) return;
    e.preventDefault(); dlg.classList.add('drag'); const r = e.target.closest('.throw'); dlg.querySelectorAll('.throw.drop').forEach(x => x !== r && x.classList.remove('drop')); if (r) r.classList.add('drop');
  });
  dlg.addEventListener('dragleave', e => { if (!dlg.contains(e.relatedTarget)) clearDrop(); });
  dlg.addEventListener('drop', e => {
    e.preventDefault(); const row = e.target.closest('.throw'); clearDrop();
    if (e.dataTransfer.files && e.dataTransfer.files.length) return thAddFiles(e.dataTransfer.files, row);
    const u = (e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain') || '').split('\n')[0].trim();
    if (/^https?:\/\//i.test(u)) { const d = row || [...$('#throws').children].find(x => !x._file && !x._data && !x.querySelector('.thin').value.trim()) || addThRow(''); setRowFile(d, null); d._data = null; d.querySelector('.thin').value = directLink(u); thRenumber(); thPv(d); }
  });
}
$('#thorder').onclick = () => {   // the archive keeps each original image's size even when the picture is gone: match yours to those shapes
  const p = postOf(thId); if (!p) return; const raw = getImagesRaw(p), rows = [...$('#throws').children];
  const items = rows.map((d, i) => ({ d, i })).filter(x => x.d._dim && (x.d._file || x.d._data || x.d.querySelector('.thin').value.trim()));
  const slots = raw.map((x, i) => ({ i, a: x.w && x.h ? x.w / x.h : 0 })).filter(x => x.a);
  if (!slots.length) return thMsg('The archive did not keep the original image sizes for this post, so the order cannot be matched.');
  if (items.length < 2) return thMsg('Add at least two images and wait for their previews to appear first.');
  if (slots.length > 14) return thMsg('That gallery is too large to match automatically.');
  const cost = (it, sl) => Math.abs(Math.log((it.d._dim[0] / it.d._dim[1]) / sl.a)), S = slots.length, SKIP = 4;
  let memo = new Map();   // best total cost for items[k..] given which slots are already used
  const best = (k, used) => {
    if (k === items.length) return [0, []]; const key = k * 65536 + used; if (memo.has(key)) return memo.get(key);
    let r = (() => { const t = best(k + 1, used); return [t[0] + SKIP, [-1, ...t[1]]]; })();
    for (let j = 0; j < S; j++) if (!(used & (1 << j))) { const t = best(k + 1, used | (1 << j)), c = cost(items[k], slots[j]) + t[0]; if (c < r[0]) r = [c, [j, ...t[1]]]; }
    memo.set(key, r); return r;
  };
  const pick = best(0, 0)[1], placed = new Map(); pick.forEach((j, k) => { if (j >= 0) placed.set(slots[j].i, items[k].d); });
  const used = new Set(placed.values()), rest = rows.filter(d => !used.has(d)), order = [];
  for (let pos = 0; pos < rows.length; pos++) order.push(placed.get(pos) || rest.shift() || null);
  const left = [...placed.entries()].filter(([pos]) => pos >= rows.length).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const final = order.map(d => d || left.shift()).filter(Boolean).concat(rest, left);
  const same = rows.every((d, i) => d === final[i]); final.forEach(d => $('#throws').append(d)); thRenumber();
  thMsg(same ? 'Your images already match the original order.' : `Reordered to follow the original image shapes (${placed.size} matched). Check the result: similar shapes can be swapped.`);
};
const thVals = () => [...$('#throws').children].map(d => (d._mi != null ? d._mi + '|' : '') + (d._file ? 'file:' + d._file.name + d._file.size : d._data ? 'data:' + d._data.length : d.querySelector('.thin').value.trim())).join('\n');
function flashSave() { const b = $('#thgo'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); }
$('#thcancel').onclick = () => $('#thdlg').close();
$('#thdlg').addEventListener('click', e => {   // click outside: close if nothing changed, otherwise nudge towards Save
  if (e.target !== $('#thdlg')) return; const r = $('#thdlg').getBoundingClientRect();
  if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
  if (thVals() === thSnap) $('#thdlg').close(); else flashSave();
});
$('#thdlg').addEventListener('cancel', e => { if (thVals() !== thSnap) { e.preventDefault(); flashSave(); } });
async function shrink(f) {   // huge photos are scaled down (not gifs) so the saved list stays a sensible size
  if (f.type === 'image/gif' || f.size < 3e6) return f;
  try { const bm = await createImageBitmap(f), k = Math.min(1, 2400 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(b => r(b || f), 'image/jpeg', .92)); } catch (e) { return f; }
}
const fileToData = async f => { const b = await shrink(f); return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); }); };
async function applyLinks(vals, files = []) {
  const id = thId, p = postOf(id), r0 = saved.get(id), raw = getImagesRaw(p), dl = $('#thdl').checked && canDir;
  if (dl && !imgDir) await ensureImgDir(true);   // asked while the click is still fresh, so the folder picker is allowed to open
  for (let i = 0; i < files.length; i++) if (files[i]) { try { vals[i] = await fileToData(files[i]); } catch (e) { vals[i] = ''; } }
  let L = vals.slice(0, raw.length).concat(vals.slice(raw.length).filter(Boolean)); while (L.length && !L[L.length - 1]) L.pop();   // no gaps beyond the post's own images
  const old = (r0 && r0.links) || [], changed = []; for (let i = 0; i < Math.max(old.length, L.length); i++) if ((old[i] || '') !== (L[i] || '')) changed.push(i);
  $('#thdlg').close();
  if (!r0 && !L.length) return;
  for (const s of changed) {   // a new link means any old local copy of that image is stale
    const o = locOf(id, s); if (o && imgDir) { await imgDir.removeEntry(o.name).catch(() => {}); URL.revokeObjectURL(o.url); localImgs.get(id).delete(s); }
    const v = delSlots.get(id); if (v) { v.delete(s); saveDel(); }
  }
  badImg.delete(id); saveBad();
  await setFlags([id], L.length ? { links: L, bm: true } : { links: L });   // adding images bookmarks the post automatically
  if (cur.id === id && cur.post) { renderPost(cur.post); updateSaveUi(); }
  const fresh = changed.filter(s => L[s]);
  if (dl && fresh.length) await downloadSlots(id, fresh, true); else status(L.length ? `Saved ${L.filter(Boolean).length} image${L.filter(Boolean).length === 1 ? '' : 's'}${r0 ? '' : ' and bookmarked the post'}.` : 'Image links removed.');
  updDlInfo();
}
$('#thgo').onclick = () => {
  const rows = [...$('#throws').children], vals = [], files = [];
  for (let i = 0; i < rows.length; i++) { const d = rows[i], v = rowVal(d); files.push(d._file || null); if (v && !okLink(v)) return thMsg(`Image ${i + 1}: paste a full link starting with http:// or https://`); vals.push(v); }
  if (postOf(thId) && postOf(thId).merged) applyMergedImages(vals, files); else applyLinks(vals, files);
};
$('#thclear').onclick = () => applyLinks([], []);

// connect to the images folder quietly if permission was already granted
(async () => { if (!canDir) return updDlInfo(); const d = await hget('images'); if (d) { imgPending = d; try { if ((await d.queryPermission({ mode: 'readwrite' })) === 'granted') { imgDir = d; imgPending = null; await scanLocal(); } } catch (e) { dbg(e); } } updDlInfo(); })();

/* ===== reddit link copy, post description fold, local-folder reconnect ===== */
const copyText = async t => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (x) { dbg(x); } a.remove(); } };
$('#gal').addEventListener('click', e => {
  const a = e.target.closest('#rlink'); if (!a || !(e.ctrlKey || e.metaKey)) return;
  e.preventDefault(); copyText(a.href).then(() => status('Reddit link copied: ' + a.href));
}, true);
$('#chead').addEventListener('click', e => {
  const a = e.target.closest('#dtog'); if (!a) return; e.preventDefault();
  descOpen = !descOpen; try { localStorage.setItem('descOpen', descOpen ? '1' : '0'); } catch (x) { dbg(x); } renderChead(cur.post);
});
$('#pview').addEventListener('click', async e => { if (!e.target.closest('#reconn')) return; if (await ensureImgDir(true) && cur.post) { renderPost(cur.post); updateSaveUi(); } });

/* ===== static icons on buttons ===== */
$('#thumb').innerHTML = SV_UP + ' Upload Media…';
$('#tags').innerHTML = SV_TAG + ' Tags & people';
$('#note').innerHTML = SV_NOTE + ' Note';
$('#rdp').innerHTML = SV('<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>') + ' Pull from Reddit';
const SV_RFR = SV('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>');
$('#rfc').innerHTML = SV_RFR + ' Refresh Comments';
function clearFail() { document.querySelectorAll('.rfpane').forEach(e => e.remove()); }
function showFail(pe, ce) {   // the post / its comments could not be loaded: one centred button in the panel that failed (both: one button in the post panel)
  clearFail(); if (!pe && !ce) return;
  const w = pe && ce ? 'both' : pe ? 'post' : 'comments', host = $(w === 'comments' ? '#com' : '#gal'), msg = (pe || ce).message || '';
  host.insertAdjacentHTML('beforeend', `<div class="rfpane"><div class="rfbox"><button type="button" class="gbtn rfbtn" data-rf="${w}">${SV_RFR} ${w === 'comments' ? 'Refresh Comments' : w === 'both' ? 'Refresh Post and Comments' : 'Refresh Post'}</button><div class="rfmsg err">${esc(msg)}</div></div></div>`);
}
function galFailCheck() {   // every picture of the open post failed: offer a refresh
  if (!cur.post || $('#gal .rgbox, #gal .gal-grid img, #gal .gal-grid video, #gal .gal-grid iframe') || !$('#gal .gal-grid')) return;
  showFail({ message: 'None of its images could be loaded.' }, cur.cfail || null);
}
function refreshPost(withComments) {
  const id = cur.id; if (!id) return;
  delSlots.delete(id); saveDel(); badImg.delete(id); saveBad(); vidDead.delete(id); cur.pulled = null; updBadSoon();
  if (!saved.has(id)) full.delete(id); if (withComments) rkCom.delete(id);
  openPost(id, false);
}
document.addEventListener('click', e => {
  const b = e.target.closest('.rfbtn'); if (!b) return; const w = b.dataset.rf;
  if (w === 'comments') { if (wallOn) { const id = cur.id; clearFail(); cwId = null; rkCom.delete(id); showWallComments(id); } else { clearFail(); refreshComments(); } }
  else refreshPost(w === 'both');
});
// the ⋯ menu in the middle panel
$('#gal').addEventListener('click', e => {
  const b = e.target.closest('[data-pm]'); if (!b || !cur.post) return; const d = b.closest('details'), a = b.dataset.pm; e.stopPropagation();
  if (a === 'folder') { openFolderMenu($('#pmore > summary'), cur.id); return; }
  if (d) d.open = false;
  if (a === 'save') setFlags([cur.id], bmPatch); else if (a === 'fav') setFlags([cur.id], r => ({ fav: !r.fav }));
  else if (a === 'tags') openTagDlg(cur.id, null, null, gSel.size ? [...gSel] : undefined); else if (a === 'thumb') openThumbDlg(cur.id); else if (a === 'note') openNoteDlg(cur.id); else if (a === 'split') splitMerged(cur.id);
});
$('#thfile').innerHTML = SV_UP + ' Upload Files…';

/* ===== search-in menus (left tab for archive results, top bar for saved posts) ===== */
function buildSf() {
  document.querySelectorAll('.sfpop').forEach(pop => {
    pop.innerHTML = SF_OPTS.map(([k, l]) => `<label><input type="checkbox" data-sf="${k}" ${sfSel.has(k) ? 'checked' : ''}> ${l}</label>`).join('') + '<span class="meta">Comments: bookmarked posts only.</span>';
    pop.parentElement.querySelector('summary').innerHTML = `Search In (${sfields().size}) ${CHV}`;
  });
}
function onSf() {
  if (mode === 'saved') return renderSaved();
  const q = $('#sf').value.trim(), F = sfields();
  if (q && (F.has('comments') || F.has('cauthor'))) ensureIdx().then(() => { if (mode === 'ranked') renderList(); }).catch(() => {});
  st.shown = 30; renderList();
}
$('#sf').addEventListener('input', onSf);
document.querySelectorAll('.sfpop').forEach(pop => pop.addEventListener('change', e => {
  const c = e.target;
  if (!c.dataset.sf) return; c.checked ? sfSel.add(c.dataset.sf) : sfSel.delete(c.dataset.sf);
  try { localStorage.setItem('sfields', JSON.stringify([...sfSel])); } catch (x) { dbg(x); } buildSf(); onSf();
}));
buildSf();

/* comment headers: where name, score, date and the pin / delete buttons don't fit on one row, hovering swaps the date for the buttons */
function fitComHeads() {
  const com = $('#com'), y = com.scrollTop, hs = [...document.querySelectorAll('#cbody .ch')];
  hs.forEach(h => { h.classList.remove('tight'); h.style.minHeight = ''; h.style.whiteSpace = 'nowrap'; });
  const over = hs.map(h => h.clientWidth > 0 && h.scrollWidth > h.clientWidth);
  hs.forEach((h, i) => { h.style.whiteSpace = ''; h.classList.toggle('tight', over[i]); h.style.removeProperty('--au'); });
  // still too long with the date gone: work out how much of the username can stay while hovering
  const long = hs.filter((h, i) => over[i] && h.querySelector('.au'));
  long.forEach(h => { h.classList.add('probe'); h.style.whiteSpace = 'nowrap'; });
  const cut = long.map(h => h.scrollWidth > h.clientWidth ? Math.max(36, h.querySelector('.au').offsetWidth - (h.scrollWidth - h.clientWidth) - 2) : 0);
  long.forEach((h, i) => { h.classList.remove('probe'); h.style.whiteSpace = ''; if (cut[i]) h.style.setProperty('--au', cut[i] + 'px'); });
  const tall = hs.map((h, i) => over[i] ? h.offsetHeight : 0);
  hs.forEach((h, i) => { if (tall[i]) h.style.minHeight = tall[i] + 'px'; });   // the row keeps its height on hover, so nothing jumps under the pointer
  com.scrollTop = y;
}
{
  let raf = 0; const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitComHeads); };
  new MutationObserver(later).observe($('#cbody'), { childList: true, subtree: true });
  if (window.ResizeObserver) new ResizeObserver(later).observe($('#cbody'));
}
/* ===== tag field: little tag boxes + a text cursor, with suggestions. Enter completes a suggestion; with none left it adds what you typed ===== */
let mouseIsDown = false; document.addEventListener('mousedown', () => { mouseIsDown = true; }, true); document.addEventListener('mouseup', () => { mouseIsDown = false; }, true);
const SUG_LINE = '<svg class="sugo" aria-hidden="true"><line x1="10" y1="0" x2="100%" y2="0"/><line x1="100%" y1="0" x2="100%" y2="100%"/><line x1="100%" y1="100%" x2="10" y2="100%"/><line x1="10" y1="100%" x2="0" y2="50%"/><line x1="0" y1="50%" x2="10" y2="0"/></svg>';
function makeTI(root, box, cfg) {
  const inp = root.querySelector('.tinp'), clr = root.querySelector('.tx'); let typed = '', cands = [], hi = 0;
  function render() {
    root.querySelectorAll('.tagchip').forEach(x => x.remove());
    cfg.items().forEach((it, i) => inp.insertAdjacentHTML('beforebegin', chip(chipText(it), chipKind(it.k), `${it.sub ? `<span class="meta">${esc(it.sub)}</span>` : ''}<button type="button" data-i="${i}" title="Remove">✕</button>${it.sug ? SUG_LINE : ''}`, it.neg, it.plus, it.part).replace('class="tagchip', it.sug ? 'class="tagchip sugg' + (it.k === 'tag' && tagCat(it.v) ? ' ' + tagCat(it.v) : '') : 'class="tagchip')));
    root.classList.toggle('has', cfg.items().length > 0 || !!inp.value);
    if (cfg.placeholder) inp.placeholder = cfg.placeholder();
    if (cfg.pending) root.classList.toggle('pend', cfg.pending());
    if (cfg.after) cfg.after();
  }
  function list() {
    box.hidden = !cands.length;
    box.innerHTML = cands.map((x, i) => (nm => `<div class="acr${i === hi ? ' hi' : ''}" data-c="${i}" data-k="${x.k}"${x.k === 'tag' && tagCat(nm) ? ` data-cat="${tagCat(nm)}"` : ''}>${x.k === 'person' ? SV_USER : x.k === 'tag' ? (tagCat(nm) === 'fav' ? svgStar(true) : SV_TAG) : x.k === 'folder' ? svgFolder(false) : ''}<span>${esc(x.v)}</span>${i === hi ? '<span class="meta">↵ Enter</span>' : ''}</div>`)(x.name != null ? x.name : x.v)).join('');
  }
  function fill(i) { hi = i; const c = cands[i]; inp.value = c.v; inp.setSelectionRange(typed.length, c.v.length); list(); }   // the rest of the name appears selected, like a browser address bar
  function showRecent() { cands = cfg.recent && !inp.value ? cfg.recent().slice(0, 3) : []; hi = cands.length ? -1 : 0; list(); }   // empty box: the few most recently used names
  function add(c) { if (!c) return; inp.value = ''; typed = ''; cands = []; hi = 0; list(); cfg.add(c); render(); inp.focus(); }
  inp.addEventListener('input', ev => {
    typed = inp.value; const t = typed.trim(); hi = 0;
    if (!t) { showRecent(); root.classList.toggle('has', cfg.items().length > 0); return; }
    cands = cfg.suggest(t); const pre = !!cands.length && cands[0].v.toLowerCase().startsWith(typed.toLowerCase()); if (!pre) hi = -1;   // a match that only starts a later word is listed, never typed over what you wrote
    const del = ev.inputType && ev.inputType.startsWith('delete');   // backspacing removes the suggestion instead of re-adding it
    if (pre && !del && inp.selectionStart === typed.length) fill(0); else list();
    root.classList.toggle('has', cfg.items().length > 0 || !!inp.value);
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault(); const v = inp.value.trim().replace(/,+$/, '');
      if (!v) { if (e.key === 'Enter') { if (cfg.exit) { cands = []; list(); inp.blur(); } else if (cfg.run) cfg.run(); } return; }   // nothing typed: Enter runs the search
      const c = cands[hi]; add(c && e.key === 'Enter' && c.v.toLowerCase() === v.toLowerCase() ? c : cfg.make(v));
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && cands.length) { e.preventDefault(); fill(hi < 0 ? (e.key === 'ArrowDown' ? 0 : cands.length - 1) : (hi + (e.key === 'ArrowDown' ? 1 : cands.length - 1)) % cands.length); }
    else if (e.key === 'Backspace' && !inp.value) { const it = cfg.items(); if (it.length) { cfg.remove(it[it.length - 1]); render(); } }
    else if (e.key === 'Escape' && inp.value) { e.preventDefault(); e.stopPropagation(); inp.value = ''; typed = ''; cands = []; list(); root.classList.toggle('has', cfg.items().length > 0); }
  });
  inp.addEventListener('blur', () => { const h = () => { if (document.activeElement !== inp) box.hidden = true; }; if (mouseIsDown) document.addEventListener('mouseup', () => setTimeout(h, 0), { once: true }); else setTimeout(h, 150); });   // never move the buttons under a click that is still in progress
  inp.addEventListener('click', () => { if (cfg.recent && !inp.value) showRecent(); });   // suggestions appear when you click into the box, not when it merely gets focus
  box.addEventListener('mousedown', e => { const d = e.target.closest('[data-c]'); if (d) { e.preventDefault(); add(cands[+d.dataset.c]); } });
  root.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { cfg.remove(cfg.items()[+b.dataset.i]); render(); } inp.focus(); if (!b && cfg.recent && !inp.value) showRecent(); });
  if (clr) clr.addEventListener('click', e => { e.stopPropagation(); inp.value = ''; typed = ''; cands = []; list(); if (cfg.clear) cfg.clear(); render(); inp.focus(); });
  return { render, inp, pending: () => { const v = inp.value.trim(); if (v) add(cfg.make(v)); } };
}
let tagRecent = getJ('tagRecent', {});
const touchRecent = (k, names) => { const t = Date.now(); names.forEach((n, i) => { tagRecent[k + ':' + n.toLowerCase()] = t + i; }); setJ('tagRecent', tagRecent); };
function recentNames(k, skip, extra) {   // most recently used first: when you last tagged with it, else when the newest post with it was saved
  const ts = new Map();
  saved.forEach(r => (k === 'tag' ? [...(r.tags || []), ...Object.values(r.itags || {}).flat()] : Object.values(r.people || {}).flat()).forEach(n => ts.set(n, Math.max(ts.get(n) || 0, r.savedAt || 0))));
  (extra || []).forEach(n => ts.set(n, Date.now()));
  ts.forEach((v, n) => { const t = tagRecent[k + ':' + n.toLowerCase()]; if (t && t > v) ts.set(n, t); });
  return [...ts].filter(([n]) => !skip(n)).sort((a, b) => b[1] - a[1] || ci(a[0], b[0])).map(x => x[0]);
}
const wp = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); return a.startsWith(b) || a.includes(' ' + b) || a.includes('-' + b); };   // matches the start of any word: "Chan" finds "Rachel Chan"
const pfx = (list, v, skip) => list.filter(x => wp(x, v) && x.toLowerCase() !== v.toLowerCase() && !skip(x)).sort((a, b) => b.toLowerCase().startsWith(v.toLowerCase()) - a.toLowerCase().startsWith(v.toLowerCase()));

/* ===== tags & people editor (changes apply on Save; clicking outside or Cancel throws them away) ===== */
let tgSug = { t: new Set(), p: new Set() }, tgId = null, tgDraft = null, tgPartT = new Set(), tgPartP = new Set();   // Part = on some of the ticked images only (drawn with a dashed outline)
const tagRank = t => tagCat(t) === 'age' ? 1 : 0;
const sortTags = a => [...a].sort((x, y) => tagRank(x) - tagRank(y) || ci(x, y));   // red, then yellow, then each alphabetically
function renderPtags() {   // tags and tagged people under the title: red, yellow, blue; no "whole post" / "img x"
  const el = $('#gtags'); if (!el) return; const r = cur.post && saved.get(cur.id); { const tb = $('#gtagb'); if (tb) tb.classList.toggle('on', hasTP(r)); }
  const whole = new Set(r ? (r.tags || []) : []), part = new Set(); Object.values((r && r.itags) || {}).forEach(ts => (ts || []).forEach(t => { if (!whole.has(t)) part.add(t); }));
  const tg = sortTags([...whole, ...part]).map(t => `<span class="cl" data-fk="tag" data-fv="${esc(t)}" title="Show every post with this tag">${chip(t, '', '', false, false, part.has(t))}</span>`).join('');
  const pm = new Map(); if (r) [...peopleOf(r)].forEach(([n, k]) => { pm.set(n, (pm.get(n) === false) ? false : k.includes('*')); });
  const pp = [...pm].sort((a, b) => ci(a[0], b[0])).map(([n, wh]) => `<span class="cl" data-fk="person" data-fv="${esc(n)}" title="Show every post with ${esc(n)}">${chip(n, 'person', '', false, false, !wh)}</span>`).join('');
  el.innerHTML = (r && r.fav ? `<span class="cl" data-fk="tag" data-fv="${FAV}" title="Show every post with this tag">${FAVCHIP()}</span>` : '') + tg + pp; if (typeof scheduleGal === 'function') scheduleGal();
}
const draftPeople = () => { const o = []; Object.entries(tgDraft.people).forEach(([k, ns]) => ns.forEach(n => o.push({ k: 'person', v: n, sug: k === '*' && tgSug.p.has(n.toLowerCase()), part: k === 'I' && tgPartP.has(n.toLowerCase()), slot: k, sub: k === '*' ? 'whole post' : k === 'I' ? (tgImgs ? 'img ' + tgImgs.map(s => +s + 1).join(', ') : '') : 'img ' + (+k + 1) }))); return o.sort((a, b) => a.slot === '*' ? -1 : b.slot === '*' ? 1 : a.slot - b.slot); };
const tgTI = makeTI($('#tgti'), $('#tgac'), {
  items: () => tgDraft ? [...sortTags(tgDraft.tags).map(v => ({ k: 'tag', v, slot: '*', part: tgPartT.has(v.toLowerCase()), sug: tgSug.t.has(v.toLowerCase()) })), ...Object.entries(tgDraft.itags || {}).sort((a, b) => a[0] - b[0]).flatMap(([s, ts]) => ts.map(v => ({ k: 'tag', v, slot: s, sub: 'img ' + (+s + 1) })))] : [],
  add: it => { tgPartT.delete(it.v.toLowerCase()); if (!tgDraft.tags.includes(it.v)) tgDraft.tags.push(it.v); },
  remove: it => { if (it.slot == null || it.slot === '*') tgDraft.tags = tgDraft.tags.filter(x => x !== it.v); else { tgDraft.itags[it.slot] = tgDraft.itags[it.slot].filter(x => x !== it.v); if (!tgDraft.itags[it.slot].length) delete tgDraft.itags[it.slot]; } },
  has: v => [...allTags(), ...tgDraft.tags].some(t => t.toLowerCase() === v.toLowerCase()),
  suggest: v => pfx(allTags(), v, t => tgDraft.tags.includes(t)).slice(0, 3).map(t => ({ k: 'tag', v: t })),
  make: v => ({ k: 'tag', v: canon(v.replace(/\s+/g, ' '), allTags()) }),
  recent: () => recentNames('tag', t => tgDraft.tags.includes(t)).map(t => ({ k: 'tag', v: t })),
  exit: true, run: () => $('#tgsave').click()
});
const pgTI = makeTI($('#pgti'), $('#pgac'), {
  items: () => tgDraft ? draftPeople() : [],
  add: it => {
    const sl = it.slot != null ? it.slot : $('#pgimg').value, l = tgDraft.people[sl] || (tgDraft.people[sl] = []), lc = x => String(x).toLowerCase(), known = Object.values(tgDraft.people).flat().some(n => lc(n) === lc(it.v)); tgPartP.delete(lc(it.v)); if (!l.includes(it.v)) l.push(it.v);
    if (!known) ((pmeta[lc(it.v)] || {}).t || []).forEach(t => {   // the tags linked to this person follow them: whole post, or just the images being tagged
      if (sl === '*' || sl === 'I') { if (!tgDraft.tags.some(x => lc(x) === lc(t))) tgDraft.tags.push(t); } else { const a = tgDraft.itags[sl] || (tgDraft.itags[sl] = []); if (!a.some(x => lc(x) === lc(t))) a.push(t); }
    });
    tgTI.render();
  },
  remove: it => { tgDraft.people[it.slot] = tgDraft.people[it.slot].filter(x => x !== it.v); if (!tgDraft.people[it.slot].length) delete tgDraft.people[it.slot]; },
  has: v => [...allPeople(), ...Object.values(tgDraft.people).flat()].some(n => n.toLowerCase() === v.toLowerCase()),
  suggest: v => { const here = tgDraft.people[$('#pgimg').value] || [], names = [...new Set([...allPeople(), ...Object.values(tgDraft.people).flat()])].sort(ci); return pfx(names, v, n => here.includes(n)).slice(0, 3).map(n => ({ k: 'person', v: n, slot: $('#pgimg').value })); },
  recent: () => { const sl = $('#pgimg').value, here = tgDraft.people[sl] || []; return recentNames('person', n => here.includes(n), Object.values(tgDraft.people).flat()).map(n => ({ k: 'person', v: n, slot: sl })); },
  make: v => { const names = [...allPeople(), ...Object.values(tgDraft.people).flat()]; return { k: 'person', v: canon(v.replace(/\s+/g, ' '), names), slot: $('#pgimg').value }; },
  exit: true, run: () => $('#tgsave').click()
});

// ----- tag suggestions: only tags and people you already have, found by their Autodetect keywords
const kwKey = (k, n) => k + '|' + String(n).toLowerCase();
function kwDefaults(k, n) {   // a tag: its own name. A person: the full name, plus the first name when nobody else has it
  const out = [{ w: tidyWord(n), m: 'exact' }];
  if (k === 'person') { const first = x => String(x).toLowerCase().trim().split(/\s+/)[0], f = first(n); if (f !== n.toLowerCase().trim() && !allPeople().some(x => x.toLowerCase() !== n.toLowerCase() && first(x) === f)) out.push({ w: tidyWord(n.trim().split(/\s+/)[0]), m: 'exact' }); }
  return out;
}
function kwMigrate() {   // the old "word -> tag" suggestions become keywords of that tag
  const al = Object.entries(SET.tagAlias || {}); if (!al.length) return;
  al.forEach(([word, tag]) => { const key = kwKey('tag', tag), l = kwords[key] || kwDefaults('tag', tag); if (!l.some(x => x.w.toLowerCase() === word.toLowerCase())) l.push({ w: tidyWord(word), m: 'exact' }); kwords[key] = l; });
  SET.tagAlias = {}; saveKw(); saveSet();
}
const kwOf = (k, n) => { kwMigrate(); return kwords[kwKey(k, n)] || kwDefaults(k, n); };
function kwSet(k, n, list) {
  const key = kwKey(k, n); if (JSON.stringify(list) === JSON.stringify(kwDefaults(k, n))) delete kwords[key]; else kwords[key] = list; saveKw();
}
async function suggestFor(p) {
  if (saved.has(p.id)) await atComments([p.id]);
  const parts = [p.title || '', p.selftext || '', saved.has(p.id) ? (atCom.get(p.id) || {}).t || '' : ((idx && idx.get(p.id)) || {}).t || '', p.subreddit || ''];
  const hit = (k, n) => kwOf(k, n).some(x => { const re = wordRe(x); return !!re && parts.some(s => { re.lastIndex = 0; return re.test(s); }); });
  const t = allTags().filter(x => !isAgeTag(x) && hit('tag', x)), pe = allPeople().filter(x => hit('person', x));
  if (SET.autoVideo === false && isVid(p) && !t.some(x => x.toLowerCase() === 'video')) t.push(allTags().find(x => x.toLowerCase() === 'video') || 'Video');   // video / gif / RedGifs posts
  return { t, p: pe };
}
async function applySuggest(p) {   // adds suggestions to the open tag box, marked with ?
  const draft = tgDraft, sg = await suggestFor(p); if (tgDraft !== draft || !draft) return 0;
  const ppl = tgImgs ? 'I' : '*', have = new Set(draft.tags.map(x => x.toLowerCase())); let n = 0;
  sg.t.forEach(x => { if (!have.has(x.toLowerCase())) { draft.tags.push(x); tgSug.t.add(x.toLowerCase()); n++; } });
  const cp = draft.people[ppl] || [], hp = new Set(cp.map(x => x.toLowerCase())); sg.p.forEach(x => { if (!hp.has(x.toLowerCase())) { cp.push(x); tgSug.p.add(x.toLowerCase()); n++; } }); if (cp.length) draft.people[ppl] = cp;
  return n;
}
function cardSlot(card) { const p = postOf(card.dataset.id), im = p ? getImages(p) : [], x = im[+card.dataset.i || 0]; return x ? String(x.s) : '*'; }
let tgBulk = null;
const mergePeople = (a, b) => { const o = clone(a || {}); Object.entries(b).forEach(([k, ns]) => { o[k] = [...new Set([...(o[k] || []), ...ns])]; }); return o; };
const dtF = dateField($('#dtf'), iso => { if (!tgDraft) return; const t = $('#dtimg').value; if (tgImgs) tgDraft.dI = iso; else if (t === '*') tgDraft.pdate = iso; else if (iso) tgDraft.idates[t] = iso; else delete tgDraft.idates[t]; }, { unk: true });
function dtSync() { if (!tgDraft) return; const t = $('#dtimg').value; dtF.set(tgImgs ? tgDraft.dI : t === '*' ? tgDraft.pdate : tgDraft.idates[t] || ''); }
$('#dtimg').addEventListener('change', dtSync);
let tgImgs = null;   // slots of the ticked images when the dialog was opened by right-clicking images in post view
function openTagDlg(id, slot, bulk, imgs) {
  tgBulk = bulk || null; tgImgs = !bulk && imgs && imgs.length ? imgs.map(String).sort((a, b) => a - b) : null; let r = null, p = null;
  if (!bulk) { p = postOf(id); if (!p) return status('Open a post first.'); r = saved.get(id); tgId = id; }
  if (tgImgs && p && getImages(p).length < 2) tgImgs = null;   // a post with one image is always tagged as a whole
  tgDraft = bulk || tgImgs ? { tags: [], people: {}, itags: {}, pdate: '', idates: {}, dI: '' } : { tags: [...((r && r.tags) || [])], people: clone((r && r.people) || {}), itags: clone((r && r.itags) || {}), pdate: (r && r.pdate) || '', idates: clone((r && r.idates) || {}), dI: '' };
  if (tgImgs && r) { const ds = [...new Set(tgImgs.map(s => (r.idates || {})[s] || r.pdate || ''))]; tgDraft.dI = ds.length === 1 ? ds[0] : ''; }
  tgPartT = new Set(); tgPartP = new Set();
  if (tgImgs && r) {   // right-click on image(s): start from what they already carry, whole-post tags included
    const lc = x => String(x).toLowerCase(), effT = s => [...(r.tags || []), ...((r.itags || {})[s] || [])], effP = s => [...((r.people || {})['*'] || []), ...((r.people || {})[s] || [])];
    const gather = (f, part) => { const m = new Map(); tgImgs.forEach(s => f(s).forEach(x => { if (!m.has(lc(x))) m.set(lc(x), x); })); m.forEach((x, k) => { if (!tgImgs.every(s => f(s).some(y => lc(y) === k))) part.add(k); }); return [...m.values()]; };
    tgDraft.tags = gather(effT, tgPartT); const pn = gather(effP, tgPartP); tgDraft.people = pn.length ? { I: pn } : {}; tgDraft.init = { t: [...tgDraft.tags], p: [...pn] };
  }
  tgSug = { t: new Set(), p: new Set() }; $('#tgsug').hidden = !p || !!bulk;
  if (p && !bulk && !tgImgs && !(r && ((r.tags || []).length || Object.values(r.people || {}).flat().length))) {   // first tagging: pre-fill what the post seems to be about, marked with ?
    applySuggest(p).then(n => { if (n) { tgTI.render(); pgTI.render(); } });
  }
  tgDraft.dI0 = tgDraft.dI;   // what the box showed when it opened, so a cleared date can be told from an untouched one
  const n = p ? Math.max(getImages(p).length, 1) : 1, single = !!bulk || !!tgImgs || n < 2;   // one image (or several posts at once): people always go on the whole post, so no picker
  $('#dtimg').innerHTML = '<option value="*">the whole post</option>' + (single ? '' : Array.from({ length: n }, (_, i) => `<option value="${i}">image ${i + 1}</option>`).join('')); $('#dtimg').value = '*'; $('#dtimg').hidden = $('#dtin').hidden = single; dtSync();
  $('#dthint').textContent = p ? `Empty = posted date (${fmt(p.created_utc)}).` : 'Empty = each post’s own date.';
  $('#pgimg').innerHTML = (tgImgs ? '<option value="I">' + (tgImgs.length > 1 ? 'these images' : 'this image') + '</option>' : '<option value="*">the whole post</option>') + (single ? '' : Array.from({ length: n }, (_, i) => `<option value="${i}">image ${i + 1}</option>`).join(''));
  $('#pgimg').value = tgImgs ? 'I' : '*'; $('#pgimg').hidden = $('#pgin').hidden = single; $('#pglbl').textContent = tgImgs ? 'People in ' + (tgImgs.length > 1 ? 'these images' : 'this image') : single ? 'People in whole post' : 'People';
  $('#tgtitle').textContent = tgImgs ? 'Tags for image' + (tgImgs.length > 1 ? 's ' : ' ') + tgImgs.map(s => +s + 1).join(', ') : 'Tags';
  tgTI.inp.value = pgTI.inp.value = ''; $('#tgac').hidden = $('#pgac').hidden = true; tgTI.render(); pgTI.render();
  $('#tgnamebox').hidden = !tgMergeIds; $('#tgsave').textContent = tgMergeIds ? 'Merge and Save' : 'Save'; if (tgMergeIds) { $('#tgtitle').textContent = 'Merge and save'; $('#dthint').textContent = 'Empty = oldest post date.'; }
  $('#tgdlg').showModal(); tgTI.inp.focus();   // ready to type straight away; suggestions only appear once you type or click the box
}
const tgSaveGo = async () => {
  tgTI.pending(); pgTI.pending();
  const d = tgDraft, imgs = tgImgs, mg = tgMergeIds, nm = $('#tgname').value.trim(); $('#tgdlg').close(); if (mg) { tgMergeIds = null; return doMerge(mg, nm, d); }
  touchRecent('tag', [...d.tags, ...Object.values(d.itags || {}).flat()]); touchRecent('person', [...new Set(Object.values(d.people).flat())]);
  if (imgs) {   // ticked images: the box shows what they carry (whole-post tags too). What you add goes on just these images, what you remove comes off just these images
    const lc = x => String(x).toLowerCase(), has = (a, x) => (a || []).some(y => lc(y) === lc(x)), rm = (a, x) => (a || []).filter(y => lc(y) !== lc(x));
    const names = [...new Set(Object.values(d.people).flat())], init = d.init || { t: [], p: [] };
    const addT = d.tags.filter(x => !tgPartT.has(lc(x))), addP = names.filter(x => !tgPartP.has(lc(x))), remT = init.t.filter(x => !has(d.tags, x)), remP = init.p.filter(x => !has(names, x));
    if (!addT.length && !addP.length && !remT.length && !remP.length && d.dI === d.dI0) return;
    const id0 = tgId, snap = new Map([[id0, saved.has(id0) ? clone(saved.get(id0)) : null]]), A = getImages(postOf(id0)).map(x => String(x.s));
    await setFlags([id0], r => {
      const it = clone(r.itags || {}), pp = clone(r.people || {}), idt = clone(r.idates || {}); let wt = [...(r.tags || [])], wp = [...(pp['*'] || [])]; const others = A.filter(t => !imgs.includes(t));
      imgs.forEach(s => {
        addT.forEach(x => { if (!has(wt, x) && !has(it[s], x)) it[s] = [...(it[s] || []), x]; });
        addP.forEach(x => { if (!has(wp, x) && !has(pp[s], x)) pp[s] = [...(pp[s] || []), x]; });
        remT.forEach(x => { if (it[s]) it[s] = rm(it[s], x); }); remP.forEach(x => { if (pp[s]) pp[s] = rm(pp[s], x); });
        if (d.dI !== d.dI0) { if (d.dI) idt[s] = d.dI; else delete idt[s]; }
      });
      remT.forEach(x => { if (has(wt, x)) { wt = rm(wt, x); others.forEach(t => { if (!has(it[t], x)) it[t] = [...(it[t] || []), x]; }); } });   // a whole-post tag taken off some images stays on the rest, image by image
      remP.forEach(x => { if (has(wp, x)) { wp = rm(wp, x); others.forEach(t => { if (!has(pp[t], x)) pp[t] = [...(pp[t] || []), x]; }); } });
      const promote = (map, whole) => { const all = new Map(); Object.entries(map).forEach(([k, ns]) => { if (k !== '*') (ns || []).forEach(n => all.set(lc(n), n)); });
        all.forEach(n => { if (A.length && A.every(t => has(map[t], n))) { if (!has(whole, n)) whole.push(n); A.forEach(t => { if (map[t]) map[t] = rm(map[t], n); }); } }); };   // something every image has is a whole-post tag again
      promote(it, wt); promote(pp, wp);
      pp['*'] = wp; [it, pp].forEach(m => Object.keys(m).forEach(k => { if (!m[k] || !m[k].length) delete m[k]; }));
      return { bm: true, tags: wt, itags: it, people: pp, idates: idt };
    }, null, mode === 'ranked');
    gClear(); return toast(`Tagged ${imgs.length} image${imgs.length === 1 ? '' : 's'}`, () => restoreRecs(snap));
  }
  if (tgBulk) {   // several posts at once: the tags and people are ADDED to each (people go on the whole post)
    if (!d.tags.length && !Object.keys(d.people).length && !d.pdate) return;
    const ids = tgBulk, snap = new Map(ids.map(i => [i, saved.has(i) ? clone(saved.get(i)) : null]));
    await setFlags(ids, r => ({ bm: true, tags: [...new Set([...(r.tags || []), ...d.tags])], people: mergePeople(r.people, d.people), ...(d.pdate ? { pdate: d.pdate } : {}) }), full);
    return toast(`Tagged ${ids.length} post${ids.length === 1 ? '' : 's'}`, () => restoreRecs(snap));
  }
  const id = tgId, r = saved.get(id);
  if (JSON.stringify([(r && r.tags) || [], (r && r.people) || {}, (r && r.itags) || {}, (r && r.pdate) || '', (r && r.idates) || {}]) === JSON.stringify([d.tags, d.people, d.itags || {}, d.pdate || '', d.idates || {}])) return;
  const any = d.tags.length || Object.keys(d.people).length || Object.keys(d.itags || {}).length || d.pdate || Object.keys(d.idates || {}).length;
  if (!any && !r) return;
  await flagUndo([id], any ? { tags: d.tags, people: d.people, itags: d.itags || {}, pdate: d.pdate || '', idates: d.idates || {}, bm: true } : { tags: [], people: {}, itags: {}, pdate: '', idates: {} }, mode === 'ranked', 'Tags saved');   // tagging bookmarks the post
};
$('#tgcancel').onclick = () => $('#tgdlg').close();
document.addEventListener('keydown', e => {   // Enter with no box active = Save
  if (e.key !== 'Enter' || !$('#tgdlg').open || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)) return;
  e.preventDefault(); $('#tgsave').click();
});
$('#tgdlg').addEventListener('mousedown', e => {   // clicking anywhere else inside the window counts as pressing Enter on what you typed
  if (outside(e, $('#tgdlg'))) return;
  [[tgTI, '#tgti'], [pgTI, '#pgti']].forEach(([ti, sel]) => { if (ti.inp.value.trim() && !$(sel).closest('.acw').contains(e.target)) ti.pending(); });
}, true);
const outside = (e, dlg) => { if (e.target !== dlg) return false; const r = dlg.getBoundingClientRect(); return !(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom); };
$('#tgdlg').addEventListener('click', e => { if (outside(e, $('#tgdlg'))) $('#tgdlg').close(); });

/* ===== notes ===== */
let ntId = null;
function openNoteDlg(id) {
  const r = saved.get(id); ntId = id; $('#ntinfo').textContent = (postOf(id) || {}).title || ''; $('#ntx').value = (r && r.note) || ''; $('#ntclear').hidden = !hasNote(r); $('#ntdlg').showModal(); $('#ntx').focus();
}
$('#ntsave').onclick = async () => { const v = $('#ntx').value.trim(); $('#ntdlg').close(); if (!v && !saved.get(ntId)) return; await setFlags([ntId], v ? { bm: true, note: v } : { note: '' }, null, mode === 'ranked'); status(v ? 'Note saved.' : 'Note deleted.'); };
$('#ntclear').onclick = async () => { $('#ntdlg').close(); await setFlags([ntId], { note: '' }, null, mode === 'ranked'); status('Note deleted.'); };
$('#ntcancel').onclick = () => $('#ntdlg').close();
$('#ntdlg').addEventListener('click', e => { if (outside(e, $('#ntdlg'))) $('#ntdlg').close(); });

/* ===== saved-post search bar: type to filter live; suggestions offer existing tags and people; Enter turns text into a little tag box ===== */
function runSearch() {   // Enter on an empty field, or the magnifier
  sfApplied = sfChips.map(c => ({ ...c })); const cq = $('#cqin').value.trim();
  if (sfApplied.length || cq) { const e = { chips: clone(sfApplied), cq }, key = JSON.stringify(e); setJ('recentSearches', [e, ...getJ('recentSearches').filter(x => JSON.stringify(x) !== key)].slice(0, 8)); }
  sTI.render(); renderSaved();
}
const searchLabel = s => s.chips.map(chipText).join(' · ') + (s.cq ? (s.chips.length ? ' · ' : '') + '“' + s.cq + '”' : '');
function recentsHtml() {
  const pins = getJ('pinnedSearches'), rec = getJ('recentSearches');
  return (pins.length ? '<div class="acl">Saved searches</div>' + pins.map((x, i) => `<div class="acr" data-r="p${i}">${svgStar(true)} <span>${esc(searchLabel(x))}</span><button data-un="${i}" title="Forget this saved search">✕</button></div>`).join('') : '')
    + (rec.length ? '<div class="acl">Recent</div>' + rec.map((x, i) => `<div class="acr" data-r="r${i}"><span>${esc(searchLabel(x))}</span><button data-pin="${i}" title="Save this search">${svgStar(false)}</button></div>`).join('') : '');
}
const sTI = makeTI($('#sti'), $('#stac'), {
  items: () => sfChips,
  add: it => { const c = { k: it.k, v: it.name != null ? it.name : it.v, neg: !!it.neg, plus: !!it.plus }; if (!sfChips.some(x => x.k === c.k && x.v.toLowerCase() === c.v.toLowerCase() && !!x.neg === c.neg && !!x.plus === c.plus)) sfChips.push(c); },
  remove: it => { sfChips = sfChips.filter(c => c !== it); sfApplied = sfChips.map(c => ({ ...c })); renderSaved(); },
  clear: () => { sfChips = []; sfApplied = []; renderSaved(); },
  run: runSearch,
  after: () => requestAnimationFrame(foldSearch),
  pending: () => JSON.stringify(sfChips) !== JSON.stringify(sfApplied),
  placeholder: () => JSON.stringify(sfChips) !== JSON.stringify(sfApplied) ? 'Press Enter to search' : sfChips.length ? 'Add another tag…' : 'Search bookmarked posts, tags or people…',
  suggest: raw => {
    const sg = raw[0] === '-' || raw[0] === '+' ? raw[0] : '', neg = sg === '-', plus = sg === '+', body = sg ? raw.slice(1) : raw; if (!body) return [];
    const pre = /^r\//i.test(body) ? ['sub', 'r/', subsList()] : /^u\//i.test(body) ? ['user', 'u/', usersList()] : /^f:/i.test(body) ? ['folder', 'F:', folders()] : null;
    const has = (k, n) => sfChips.some(c => c.k === k && c.v.toLowerCase() === n.toLowerCase() && !!c.neg === neg && !!c.plus === plus);
    let out;
    if (pre) out = pre[2].map(n => ({ k: pre[0], name: n, v: sg + pre[1] + n }));
    else { const u = favUsage(); out = [...[...u.t].map(([n, c]) => ({ k: 'tag', name: n, c })), ...[...u.p].map(([n, c]) => ({ k: 'person', name: n, c }))].sort((a, b) => b.c - a.c || ci(a.name, b.name)).map(x => ({ ...x, v: sg + x.name })); }
    return out.filter(x => wp(x.v, raw) && x.v.toLowerCase() !== raw.toLowerCase() && !has(x.k, x.name)).map(x => ({ ...x, neg, plus })).slice(0, 8);
  },
  make: v => {   // "-" in front excludes, "+" includes as an alternative; r/ u/ F: mean subreddit / user / folder; otherwise a tag or person if it exists, else plain text
    const sg = v[0] === '-' || v[0] === '+' ? v[0] : '', neg = sg === '-', plus = sg === '+', b = (sg ? v.slice(1) : v).trim(); let m;
    if ((m = /^r\/(.+)$/i.exec(b))) return { k: 'sub', name: subsList().find(x => x.toLowerCase() === m[1].toLowerCase()) || m[1], neg, plus };
    if ((m = /^u\/(.+)$/i.exec(b))) return { k: 'user', name: usersList().find(x => x.toLowerCase() === m[1].toLowerCase()) || m[1], neg, plus };
    if ((m = /^f:\s*(.+)$/i.exec(b))) return { k: 'folder', name: folders().find(x => x.toLowerCase() === m[1].trim().toLowerCase()) || m[1].trim(), neg, plus };
    const t = searchTags().find(x => x.toLowerCase() === b.toLowerCase()), p = allPeople().find(x => x.toLowerCase() === b.toLowerCase());
    return t ? { k: 'tag', name: t, neg, plus } : p ? { k: 'person', name: p, neg, plus } : { k: 'text', name: b, neg, plus };
  }
});
/* the post search: while you are using it, it grows downwards over the header; otherwise it folds to one row with a +N count */
function foldSearch() {
  const tin = $('#sti'), chips = [...tin.querySelectorAll('.tagchip')]; let more = tin.querySelector('.tmore');
  if (more) more.remove(); chips.forEach(c => { c.hidden = false; });
  if (!tin.offsetHeight || tin.contains(document.activeElement) || tin.offsetHeight <= 36) return;
  more = document.createElement('span'); more.className = 'tmore'; more.title = 'Click to show every tag'; tin.querySelector('.tinp').before(more);
  for (let i = chips.length - 1, n = 1; i >= 0 && tin.offsetHeight > 36; i--, n++) { chips[i].hidden = true; more.textContent = '+' + n; }
}
{
  const tin = $('#sti'), inp = tin.querySelector('.tinp');
  tin.addEventListener('focusin', foldSearch); tin.addEventListener('focusout', () => setTimeout(foldSearch, 0));
  tin.addEventListener('mousedown', e => { if (e.target !== inp && tin.contains(document.activeElement)) e.preventDefault(); });   // a click on the bar's own empty space must not fold it
  if (window.ResizeObserver) { new ResizeObserver(() => requestAnimationFrame(foldSearch)).observe(tin.parentElement); new ResizeObserver(() => { $('#stac').style.top = tin.offsetHeight + 2 + 'px'; }).observe(tin); }
}
$('#sti .sg').addEventListener('click', e => { e.stopPropagation(); runSearch(); });
function applySearch(x) { sfChips = x.chips.map(c => ({ ...c })); $('#cqin').value = x.cq || ''; $('#cti').classList.toggle('has', !!x.cq); runSearch(); }
{   // recent + saved searches appear when the empty field is focused
  const inp = sTI.inp, box = $('#stac');
  const showRecents = () => { if (inp.value) return; const h = recentsHtml(); box.innerHTML = h; box.hidden = !h; };
  inp.addEventListener('focus', showRecents); inp.addEventListener('input', showRecents);
  box.addEventListener('mousedown', e => {
    const pin = e.target.closest('[data-pin]'), un = e.target.closest('[data-un]'), r = e.target.closest('[data-r]'); if (!pin && !un && !r) return; e.preventDefault();
    const pins = getJ('pinnedSearches'), rec = getJ('recentSearches');
    if (pin) { const x = rec[+pin.dataset.pin]; if (x && !pins.some(y => JSON.stringify(y) === JSON.stringify(x))) setJ('pinnedSearches', [x, ...pins]); showRecents(); }
    else if (un) { pins.splice(+un.dataset.un, 1); setJ('pinnedSearches', pins); showRecents(); }
    else { const k = r.dataset.r, x = (k[0] === 'p' ? pins : rec)[+k.slice(1)]; if (x) applySearch(x); box.hidden = true; }
  });
}
{   // comment search: a plain text field with its own ✕
  const box = $('#cti'), inp = $('#cqin');
  inp.addEventListener('input', () => { box.classList.toggle('has', !!inp.value); renderSaved(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape' && inp.value) { e.preventDefault(); inp.value = ''; box.classList.remove('has'); renderSaved(); } });
  box.querySelector('.tx').onclick = e => { e.stopPropagation(); inp.value = ''; box.classList.remove('has'); renderSaved(); inp.focus(); };
  box.addEventListener('click', () => inp.focus());
}
placeTools();

/* ===== toast + undo ===== */
let toastT = 0;
function toast(msg, undo) {
  const t = $('#toast'); $('#toastmsg').textContent = msg; $('#toastundo').hidden = !undo; t._u = undo;
  try { if (t.matches(':popover-open')) t.hidePopover(); const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (t.parentElement !== host) host.append(t); t.showPopover(); } catch (e) { dbg(e); }   // lives inside an open window (a modal window blocks clicks on everything outside it)
  clearTimeout(toastT); toastT = setTimeout(() => { try { t.hidePopover(); } catch (e) { dbg(e); } }, 9000);
}
document.addEventListener('close', e => { const t = $('#toast'); if (e.target.tagName === 'DIALOG' && e.target.contains(t)) { const was = t.matches(':popover-open'); document.body.append(t); if (was) try { t.showPopover(); } catch (x) { dbg(x); } } }, true);
$('#toastundo').onclick = async () => { const t = $('#toast'), u = t._u; try { t.hidePopover(); } catch (e) { dbg(e); } if (u) await u(); };
async function restoreRecs(snaps, comments) {   // put saved records back exactly as they were (null = it did not exist before)
  const put = [], del = []; snaps.forEach((r, id) => (r ? put : del).push(r || id));
  await tx(['posts', 'comments'], 'readwrite', (p, c) => { put.forEach(r => { p.put(r); const cm = comments && comments.get(r.id); if (cm) c.put({ id: r.id, data: cm }); }); del.forEach(id => { p.delete(id); c.delete(id); }); });
  put.forEach(r => saved.set(r.id, r)); del.forEach(id => saved.delete(id)); markDirty(); idx = null; updateSaveUi(); redraw(); status('Undone.');
}

/* ===== settings ===== */
$('#gearb').onclick = () => {
  $('#s_eq').checked = SET.alwaysEq; $('#s_ss').value = SET.ssSpeed; $('#s_ssall').checked = SET.ssAll; $('#s_ssnext').checked = SET.ssNext;
  $('#s_ssloop').checked = SET.ssLoop; $('#s_ssshuf').checked = SET.ssShuf; $('#s_ssfs').checked = SET.ssFs; $('#s_ssinfo').checked = SET.ssInfo; $('#s_vid').checked = SET.autoVideo !== false; $('#s_hm').checked = SET.hideMissing !== false; $('#s_den').value = SET.density;
  setOpen(); syncSegs(); $('#setdlg').showModal(); $('#setdlg').scrollTop = 0; setUpd();
};
Object.entries({ s_hm: 'hideMissing', s_vid: 'autoVideo', s_eq: 'alwaysEq', s_ssall: 'ssAll', s_ssnext: 'ssNext', s_ssloop: 'ssLoop', s_ssshuf: 'ssShuf', s_ssfs: 'ssFs', s_ssinfo: 'ssInfo' }).forEach(([id, k]) => { $('#' + id).onchange = e => { SET[k] = e.target.checked; saveSet(); if (k === 'autoVideo') atSoon(); if (k === 'alwaysEq' && SET.alwaysEq && cur.post && !eqOn) { eqOn = true; try { localStorage.setItem('eqH2', '1'); } catch (x) { dbg(x); } layoutGal(); } }; });
const secs = v => Math.max(1, Math.min(30, Math.round((parseFloat(v) || SET.ssSpeed) * 10) / 10));
$('#s_ss').onchange = e => { SET.ssSpeed = secs(e.target.value); e.target.value = SET.ssSpeed; saveSet(); };
$('#s_den').onchange = e => { SET.density = e.target.value; saveSet(); };
function syncSegs() { document.querySelectorAll('#setdlg .seg[data-for]').forEach(g => g.querySelectorAll('button').forEach(b => { const on = b.dataset.v === $('#' + g.dataset.for).value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); })); }
$('#setdlg').addEventListener('click', e => {
  const v = e.target.closest('.seg[data-for] button'), t = e.target.closest('[data-tab]');
  if (v) { const s = $('#' + v.parentElement.dataset.for); s.value = v.dataset.v; s.dispatchEvent(new Event('change')); syncSegs(); }
  if (t) { $('#setdlg').scrollTop = 0; document.querySelectorAll('#setdlg [data-tab]').forEach(b => b.classList.toggle('on', b === t)); document.querySelectorAll('#setdlg .spane').forEach(p => p.classList.toggle('on', p.dataset.pane === t.dataset.tab)); }
});
document.querySelectorAll('#setdlg .tgrow>details').forEach(d => d.addEventListener('toggle', () => {
  const row = d.parentElement, pop = d.querySelector('.pop');
  if (d.open) { document.querySelectorAll('#setdlg .tgrow>details').forEach(o => { if (o !== d) o.open = false; }); const fit = () => { row.style.marginBottom = (pop.offsetHeight + 12) + 'px'; }; fit(); d._ro = new ResizeObserver(fit); d._ro.observe(pop); }   // the window grows to hold the popup
  else { if (d._ro) { d._ro.disconnect(); d._ro = null; } if (![...row.children].some(o => o.open)) row.style.marginBottom = ''; }
}));
/* ---------- the Autotags panel ---------- */
function atRename(r, old, nw) {
  if (!r.atg) return {};
  const o = AT_L(old), n = nw ? AT_L(nw) : '', builtin = o === 'video' || o === 'long comment', move = e => e.startsWith(o + '|') ? n + e.slice(o.length) : e;
  if (builtin || !n) return { atg: r.atg.filter(e => !e.startsWith(o + '|')), atx: [...new Set([...(r.atx || []), o + '|'])] };
  return { atg: r.atg.map(move), atx: (r.atx || []).map(move) };
}
const AT_MODES = [['inst', 'Instance'], ['exact', 'Exact'], ['conj', 'Conjugation']];
const atChip = n => `<span class="tagchip age"><span class="tt">${esc(n)}</span></span>`;
const atRemoved = n => [...saved.values()].filter(r => (r.atx || []).some(e => e.startsWith(AT_L(n) + '|')));
const atRestore = new Set();
const atRestoreBtn = n => { const c = atRemoved(n).length, on = atRestore.has(n); return c ? `<button type="button" class="sec${on ? ' on' : ''}" data-restore="${esc(n)}" aria-pressed="${on}" title="Put it back on posts you removed it from">${on ? 'Will restore on' : 'Restore on'} ${pl(c, 'post')}</button>` : ''; };
const atWords = a => (a || []).map(k => `${esc(k.w)} <i>${AT_MODES.find(m => m[0] === k.m)[1]}</i>`).join(', ');
const atIco = p => SV(p);
const ATPEN = atIco('<g transform="translate(.8 -.8)"><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/></g>'), ATBIN = atIco('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>');
const tidyWord = v => { v = v.trim().replace(/\s+/g, ' '); return v === v.toLowerCase() || v === v.toUpperCase() ? v.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : v; };
let atCard = null, atTyped = { kw: '', ex: '' }, atPvT = 0, atPvN = 0;   // atCard: the autotag being edited
const atPills = m => `<span class="seg">${AT_MODES.map(([v, l]) => `<button type="button" class="sec${m === v ? ' on' : ''}" data-m="${v}" aria-pressed="${m === v}">${l}</button>`).join('')}</span>`;
const atList = (x, f, label, ph) => `<div class="atsub">${label}</div><div class="atline"><input class="atin" data-new="${f}" placeholder="${ph}" aria-label="${label}" autocomplete="off" value="${esc(atTyped[f])}"><button type="button" class="sec" data-add="${f}">Add</button></div>${(x[f] || []).map((k, j) => `<div class="atline" data-f="${f}" data-j="${j}"><b class="atw">${esc(k.w)}</b><span class="atctl">${atPills(k.m)}<button type="button" class="sec atc" data-a="rmw" title="Remove word" aria-label="Remove word">${ATBIN}</button></span></div>`).join('')}`;
function renderAuto() {
  $('#ag_unk').value = unkName();
  $('#at_rlc').innerHTML = atRestoreBtn('Long Comment'); $('#at_rvid').innerHTML = atRestoreBtn('Video');
  document.querySelectorAll('#setdlg [data-built]').forEach(e => e.classList.toggle('off', !$('#' + e.dataset.built).checked));
  const y = $('#setdlg').scrollTop;
  $('#atlist').innerHTML = ageRules.map((x, i) => {
    const o = x === atCard, d = [atHasKw(x) ? 'Words: ' + atWords(x.kw) : '', (x.ex || []).length ? 'Not: ' + atWords(x.ex) : '', atHasAge(x) ? (x.from == null ? 'Aged up to ' + x.to : x.to == null ? 'Aged ' + x.from + ' and over' : 'Aged ' + x.from + ' to ' + x.to) : ''].filter(Boolean).join(' · ') || 'No conditions yet.';
    const body = !o ? `<div class="meta">${d}</div>` : `<div class="atbody">${atList(x, 'kw', 'Words (any one of them)', 'Word or phrase')}${atList(x, 'ex', 'Except', 'e.g. White House')}<div class="atsub">Age when the picture was posted</div><div class="atline">Aged <input class="num" data-age="from" inputmode="numeric" placeholder="from" aria-label="From age" value="${x.from ?? ''}"> to <input class="num" data-age="to" inputmode="numeric" placeholder="to" aria-label="To age" value="${x.to ?? ''}"> years</div><div class="atpv"></div></div>`;
    return `<div class="atcard${x.off ? ' off' : ''}${o ? ' open' : ''}" data-i="${i}"><div class="srow">${o ? `<input class="atname" value="${esc(x.name)}" placeholder="Tag name" aria-label="Tag name" autocomplete="off">` : atChip(x.name || 'Unnamed')}<span class="atacts"><button type="button" class="sec atc${o ? ' on' : ''}" data-a="ed" title="${o ? 'Finish editing' : 'Edit'}" aria-label="${o ? 'Finish editing' : 'Edit'}">${ATPEN}</button><button type="button" class="sec atc" data-a="rm" title="Delete" aria-label="Delete">${ATBIN}</button><input type="checkbox" class="sw" data-on${x.off ? '' : ' checked'} title="Pause or resume" aria-label="Pause or resume"></span></div>${body}<div class="aterr"></div>${atRestoreBtn(x._old || x.name)}</div>`;
  }).join('') || '<div class="meta">None yet.</div>';
  $('#setdlg').scrollTop = y;
  if (atCard) atPreview();
}
function atPreview() {
  clearTimeout(atPvT); const tok = ++atPvN;
  atPvT = setTimeout(async () => {
    const x = atCard, out = $('#atlist .atpv'); if (!x || !out) return;
    if (!atHasKw(x) && !atHasAge(x)) { out.textContent = 'Add a word or an age range to see matches.'; return; }
    const list = [...saved.values()].filter(r => isBm(r) && r.post); await atComments(list.map(r => r.id)); if (tok !== atPvN) return;
    let n = 0; const words = new Map();
    list.forEach(r => { if (!ruleHits(r, x).length) return; n++; if (atHasKw(x)) new Set(kwHits(r, x).map(w => AT_L(w).replace(/\s+/g, ' '))).forEach(w => words.set(w, (words.get(w) || 0) + 1)); });
    const top = [...words].sort((a, b) => b[1] - a[1]);
    out.innerHTML = `<b>Matches ${pl(n, 'post')}</b>` + (top.length ? '<div class="atfound">' + top.slice(0, 14).map(([w, c]) => `<span>${esc(w)} <i>${c}</i></span>`).join('') + (top.length > 14 ? `<span>+${top.length - 14} more</span>` : '') + '</div>' : '');
  }, 150);
}
function atAddWord(f) {
  const x = atCard; if (!x) return; x[f] = x[f] || []; const have = new Set(x[f].map(k => AT_L(k.w)));
  atTyped[f].split(',').map(tidyWord).filter(Boolean).forEach(w => { if (!have.has(AT_L(w))) { have.add(AT_L(w)); x[f].push({ w, m: 'exact' }); } });
  atTyped[f] = '';
}
const atShow = x => { if (atCard) { atAddWord('kw'); atAddWord('ex'); } atCard = x; atTyped = { kw: '', ex: '' }; renderAuto(); };

/* ---------- Settings: nothing is final until Save Changes ---------- */
const atCanon = () => JSON.stringify(ageRules.map(x => [x.name, x.kw || [], x.ex || [], x.from ?? null, x.to ?? null, !!x.off]));
const setCanon = () => { const o = { ...SET, longTag: SET.longTag !== false, longMin: +SET.longMin || 200, unkTag: unkName(), autoVideo: SET.autoVideo !== false }; return JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])); };
const setDirty = () => !!setSnap && (setCanon() !== setSnap.canon || atCanon() !== setSnap.acanon || atRestore.size > 0 || !!(atTyped.kw.trim() || atTyped.ex.trim()));
function setOpen() {
  atCard = null; atTyped = { kw: '', ex: '' }; atRestore.clear();
  setSnap = { set: JSON.stringify(SET), rules: JSON.stringify(ageRules), canon: setCanon(), acanon: atCanon(), unk: unkName() };
  ageRules.forEach(x => { x._old = x.name; });
  renderAuto();
}
const textW = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
function setUpd() {
  const btn = $('#s_done'), d = setDirty(); btn.classList.toggle('dirty', d); btn.setAttribute('aria-label', d ? 'Save Changes' : 'Done');
  const w = $('#s_cancel').offsetWidth; if (w) btn.style.width = (d ? Math.ceil(textW(btn.querySelector('.b'))) + 32 : w) + 'px';
}
function setRefuse() {   // unsaved changes: show the two buttons instead of closing
  const d = $('#setdlg'); d.scrollTo({ top: d.scrollHeight, behavior: 'smooth' });
  const f = d.querySelector('.dact'); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash');
}
function setCancel() {
  if (!setSnap) return;
  ageRules = JSON.parse(setSnap.rules); Object.keys(SET).forEach(k => delete SET[k]); Object.assign(SET, JSON.parse(setSnap.set)); saveSet(); saveRules();
  setSnap = null; atCard = null; atRestore.clear(); atGone.clear();
  if ($('#setdlg').open) $('#setdlg').close();
  ageSync(null, true);
}
async function setSave() {
  if (!setSnap) return;
  if (!setDirty()) return void setCancel();   // nothing changed: just close
  if (atCard) { atAddWord('kw'); atAddWord('ex'); }
  ageRules = ageRules.filter(x => x._old !== undefined || x.name.trim() || atHasKw(x) || atHasAge(x) || (x.ex || []).length);
  const names = new Set();
  for (const x of ageRules) {
    x.name = x.name.replace(/\|/g, '').trim().replace(/\s+/g, ' ');
    const lo = AT_L(x.name);
    const err = !lo ? 'Give it a name.' : ['video', 'long comment', 'favourite', AT_L(unkName())].includes(lo) ? `“${x.name}” is built in. Choose another name.` : names.has(lo) ? 'Another autotag has this name.'
      : !atHasKw(x) && !atHasAge(x) ? 'Add a word or an age range.' : x.from != null && x.to != null && x.from > x.to ? 'The first age can’t exceed the second.' : '';
    names.add(lo);
    if (err) { document.querySelector('#setdlg [data-tab="t"]').click(); atCard = x; renderAuto(); const c = $('#atlist .atcard.open'); c.querySelector('.aterr').textContent = err; c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); setUpd(); return; }
  }
  const before = JSON.parse(setSnap.rules), wasNames = new Set(before.map(x => AT_L(x.name)));
  for (const x of ageRules) {
    const lo = AT_L(x.name); if (wasNames.has(lo) || (x._old && AT_L(x._old) === lo)) continue;
    const same = allTags().find(t => AT_L(t) === lo && !isPlainRule(t));
    if (same && !await askDlg(`“${same}” is already a tag on your posts. Make it an autotag? It becomes yellow, and posts you tagged by hand keep it.`, 'Convert')) return;
    if (same) x.name = same;
  }
  const renames = ageRules.filter(x => x._old !== undefined && x._old !== x.name).map(x => [x._old, x.name]);
  const kept = new Set(ageRules.map(x => x._old).filter(n => n !== undefined)), gone = before.filter(x => !kept.has(x.name)).map(x => x.name);
  if (setSnap.unk !== unkName()) gone.push(setSnap.unk);
  const changed = atCanon() !== setSnap.acanon || atRestore.size > 0 || setSnap.unk !== unkName(), restore = [...atRestore];
  ageRules.forEach(x => delete x._old); saveRules(); saveSet(); if (changed) markDirty();
  setSnap = null; atCard = null; atRestore.clear(); $('#setdlg').close();
  for (const [old, nw] of renames) {
    const ids = [...saved.values()].filter(r => (r.tags || []).includes(old) || Object.values(r.itags || {}).flat().includes(old)).map(r => r.id), swap = a => [...new Set((a || []).map(t => t === old ? nw : t))];
    if (ids.length) await setFlags(ids, r => ({ ...atRename(r, old, nw), tags: swap(r.tags), itags: Object.fromEntries(Object.entries(r.itags || {}).map(([k, v]) => [k, swap(v)])) }), null, true);
  }
  for (const n of restore) await setFlags(atRemoved(n).map(r => r.id), r => ({ atx: (r.atx || []).filter(e => !e.startsWith(AT_L(n) + '|')) }), null, true);
  await ageSync(gone, true);
}
const isPlainRule = t => isAgeTag(t) && !ageRules.some(x => AT_L(x.name) === AT_L(t));   // built-in yellow tags
{
  const d = $('#setdlg');
  $('#s_cancel').onclick = setCancel; $('#s_done').onclick = setSave;
  d.addEventListener('close', () => { if (setSnap && !d.open) setCancel(); });
  d.addEventListener('cancel', e => { if (setDirty()) { e.preventDefault(); setRefuse(); } });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && setDirty()) { e.preventDefault(); e.stopPropagation(); setRefuse(); } });
  d.addEventListener('click', e => { if (outside(e, d)) setDirty() ? setRefuse() : setCancel(); });
  d.addEventListener('click', e => { if (setDirty() && e.target.closest('#s_tm,#s_dp,#s_kb,#relinkb,#dlimgs')) { e.preventDefault(); e.stopImmediatePropagation(); setRefuse(); } }, true);   // these close the window
  d.addEventListener('click', e => {
    const rs = e.target.closest('[data-restore]');
    if (rs) { const n = rs.dataset.restore; atRestore.has(n) ? atRestore.delete(n) : atRestore.add(n); renderAuto(); return; }
    const c = e.target.closest('#atlist .atcard'); if (!c) return;
    const x = ageRules[+c.dataset.i], a = e.target.closest('[data-a]'), m = e.target.closest('[data-m]'), add = e.target.closest('[data-add]'), row = e.target.closest('[data-f]');
    if (add) { atAddWord(add.dataset.add); renderAuto(); $(`#atlist [data-new="${add.dataset.add}"]`).focus(); }
    else if (m) { x[row.dataset.f][+row.dataset.j].m = m.dataset.m; renderAuto(); }
    else if (a && a.dataset.a === 'ed') { atShow(atCard === x ? null : x); if (atCard) { const n = $('#atlist .atname'); n.focus(); n.select(); } }
    else if (a && a.dataset.a === 'rm') { ageRules.splice(ageRules.indexOf(x), 1); if (atCard === x) { atCard = null; atTyped = { kw: '', ex: '' }; } renderAuto(); }
    else if (a && a.dataset.a === 'rmw') { x[row.dataset.f].splice(+row.dataset.j, 1); renderAuto(); }
  });
  d.addEventListener('input', e => {
    const t = e.target, c = t.closest('#atlist .atcard'); if (!c) return; const x = ageRules[+c.dataset.i];
    if (t.classList.contains('atname')) x.name = t.value;
    if (t.dataset.new) atTyped[t.dataset.new] = t.value;
    if (t.dataset.age) { const v = t.value.replace(/\D/g, ''); t.value = v; x[t.dataset.age] = v === '' ? null : +v; atPreview(); }
  });
  d.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-on]')) { const c = t.closest('.atcard'); ageRules[+c.dataset.i].off = !t.checked; c.classList.toggle('off', !t.checked); }
    if (t.id === 's_lc' || t.id === 's_vid') d.querySelector(`[data-built="${t.id}"]`).classList.toggle('off', !t.checked);
  });
  d.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.closest('#atlist .atcard')) return; e.preventDefault(); const t = e.target;
    if (t.dataset.new) { const f = t.dataset.new; atAddWord(f); renderAuto(); $(`#atlist [data-new="${f}"]`).focus(); setUpd(); }
    else if (t.classList.contains('atname')) $('#atlist [data-new="kw"]').focus();
  });
  ['input', 'change', 'click'].forEach(ev => d.addEventListener(ev, () => setTimeout(() => { if (setSnap) setUpd(); }, 0)));
  $('#at_new').onclick = () => { const x = { name: '', kw: [], ex: [], from: null, to: null }; ageRules.push(x); atShow(x); const n = $('#atlist .atname'); n.focus(); n.closest('.atcard').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
}
$('#s_kb').onclick = () => { $('#setdlg').close(); $('#kbdlg').showModal(); };
$('#kbdone').onclick = () => $('#kbdlg').close();
$('#s_tm').onclick = () => { $('#setdlg').close(); openTm(); };
$('#s_dp').onclick = () => { $('#setdlg').close(); openDups(); };
['dpdlg', 'kbdlg'].forEach(id => $('#' + id).addEventListener('click', e => { if (outside(e, $('#' + id))) $('#' + id).close(); }));
applySet();

/* ===== filters that only exist for saved posts ===== */
['fspecial', 'dtype', 'dfrom', 'dto'].forEach(id => $('#' + id).addEventListener('change', () => renderSaved()));
$('#fclr').onclick = e => { e.preventDefault(); $('#fspecial').value = ''; $('#dfrom').value = $('#dto').value = ''; renderSaved(); };
$('#wsort').addEventListener('change', e => { if (e.target.value === 'random') shufSeed = (Math.random() * 1e9) | 0; }, true);
$('#sortby').addEventListener('change', e => { if (e.target.value === 'random') shufSeed = (Math.random() * 1e9) | 0; }, true);
$('#ssb').innerHTML = ico('<path d="M7 4l13 8-13 8z" fill="currentColor"/>') + 'Slideshow';
function filterBy(k, v) {   // show every saved post with this tag / person
  if (mode !== 'saved') { setMode('saved'); nav('#saved'); }
  sfChips = [{ k, v, neg: false }]; sfApplied = sfChips.map(c => ({ ...c })); $('#cqin').value = ''; $('#cti').classList.remove('has'); sTI.render();
  if (!wallOn) { showWall(true); nav('#saved'); }
  renderSaved();
}
$('#gal').addEventListener('click', e => { const c = e.target.closest('.cl'); if (c) filterBy(c.dataset.fk, c.dataset.fv); });

/* ===== bulk: tag many, export the selection ===== */
$('#btag').onclick = () => { const ids = [...picks].filter(id => saved.has(id)); if (!ids.length) return status('Select bookmarked posts first.'); openTagDlg(null, null, ids); };
$('#bexp').onclick = async () => {
  const ids = new Set(picks); if (!ids.size) return status('Select posts first.');
  const [posts, comments] = await Promise.all([tx(['posts'], 'readonly', s => s.getAll()), tx(['comments'], 'readonly', s => s.getAll())]);
  const name = `selected-posts_${stamp(new Date())}`;
  const chosen = posts.filter(p => ids.has(p.id));
  let out; try { out = await saveBlob(chosen, comments.filter(c => ids.has(c.id)), metaFor(chosen)); } catch (e) { dbg(e); return status('Export failed: ' + e.message); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(out.data); a.download = name + out.ext; a.click(); status(`Exported ${pl(ids.size, 'post')} to ${name + out.ext}.`);
};

/* ===== tag & people manager ===== */
const ICN = {
  search: SV('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), play: SV('<path d="M8 5.5v13l11-6.5z"/>'),
  pencil: SV('<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/>'), trash: SV('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  gift: SV_CAKE
};
const tmPend = new Map();   // person (lower case) -> { n, w: Map(tag lower case -> { t, was }) }: tags linked / unlinked in this window
const tmHas = (n, t) => ((pmeta[n.toLowerCase()] || {}).t || []).some(x => x.toLowerCase() === t.toLowerCase());
function tmNoteTag(n, t, was) { const lo = n.toLowerCase(); let e = tmPend.get(lo); if (!e) tmPend.set(lo, e = { n, w: new Map() }); const tl = t.toLowerCase(); if (!e.w.has(tl)) e.w.set(tl, { t, was }); }
function tmDiff() { const out = []; tmPend.forEach(e => { const add = [], rem = []; e.w.forEach(v => { const now = tmHas(e.n, v.t); if (now && !v.was) add.push(v.t); else if (!now && v.was) rem.push(v.t); }); if (add.length || rem.length) out.push({ n: e.n, add, rem }); }); return out; }
function tmPlan(diff) {   // which saved posts would change: a person tagged on the whole post gets the tag on the whole post, on one image only that image
  const plan = new Map(), lc = x => String(x).toLowerCase();
  saved.forEach(r => {
    const people = r.people || {}; const tags = [...(r.tags || [])], it = clone(r.itags || {}); let ch = false;
    const hasT = (arr, t) => arr.some(x => lc(x) === lc(t));
    for (const d of diff) for (const [sl, ns] of Object.entries(people)) {
      if (!(ns || []).some(x => lc(x) === lc(d.n))) continue;
      const arr = sl === '*' ? tags : (it[sl] = it[sl] || []);
      d.add.forEach(t => { if (!hasT(arr, t) && !(sl !== '*' && hasT(tags, t))) { arr.push(t); ch = true; } });
      d.rem.forEach(t => { if (ns.some(x => lc(x) !== lc(d.n) && tmHas(x, t))) return; const i = arr.findIndex(x => lc(x) === lc(t)); if (i >= 0) { arr.splice(i, 1); ch = true; } });   // kept when another person here still links that tag
    }
    Object.keys(it).forEach(k => { if (!it[k].length) delete it[k]; });
    if (ch) plan.set(r.id, { tags, itags: it });
  });
  return plan;
}
function updTmUpd() {
  const box = $('#tmupd'); if (!box) return; const diff = tmDiff(); if (!diff.length) { box.hidden = true; return; }
  const n = tmPlan(diff).size;
  $('#tmupdt').textContent = diff.map(d => `${d.n}: ${[...d.add.map(t => '+ ' + t), ...d.rem.map(t => '− ' + t)].join(', ')}`).join('  ·  ') + `  —  ${n} post${n === 1 ? '' : 's'} would change`;
  $('#tmupdgo').disabled = !n; box.hidden = false;
}
$('#tmupdgo').onclick = async () => {
  const plan = tmPlan(tmDiff()); if (!plan.size) return; const ids = [...plan.keys()], snap = new Map(ids.map(id => [id, clone(saved.get(id))]));
  await setFlags(ids, r => plan.get(r.id), null, true); tmPend.clear(); renderTm(); if (mode === 'saved') renderSaved();
  toast(`Updated tags on ${ids.length} post${ids.length === 1 ? '' : 's'}`, () => restoreRecs(snap).then(renderTm));
};
let tmEdit = null, tmSnap = null, tmTagOpen = null, tmKwOpen = null, tmKwRen = -1, tmKwTyped = ''; const tmSel = new Set(), tmKey = (k, n) => k + '|' + n;
const tmTargets = row => { const key = tmKey(row.dataset.k, row.dataset.n); return tmSel.size && tmSel.has(key) ? [...tmSel].map(x => { const i = x.indexOf('|'); return { k: x.slice(0, i), n: x.slice(i + 1) }; }) : [{ k: row.dataset.k, n: row.dataset.n }]; };
function tmTagPanel(name) {   // red tags that follow a person (or everyone selected) whenever they are tagged
  const key = tmKey('person', name), ppl = (tmSel.has(key) ? [...tmSel].filter(x => x.startsWith('person|')).map(x => x.slice(7)) : [name]), tags = sortTags(allTags().filter(t => !isAgeTag(t)));
  const has = (n, t) => ((pmeta[n.toLowerCase()] || {}).t || []).some(x => x.toLowerCase() === t.toLowerCase());
  return `<div class="tmbd tmtp"><span class="meta">${ppl.length > 1 ? `Tags that follow these ${ppl.length} people` : `Tags that follow ${esc(name)}`}</span><span class="tpl">${tags.map(t => { const all = ppl.every(n => has(n, t)), some = ppl.some(n => has(n, t)); return `<button type="button" class="tpk${all ? ' on' : some ? ' part' : ''}" data-t="${esc(t)}">${esc(t)}</button>`; }).join('') || '<span class="meta">No tags exist yet.</span>'}</span></div>`;
}
function tmKwPanel(k, n) {
  const list = kwOf(k, n);
  return `<div class="tmkw"><div class="atline"><input class="atin" id="tmkwin" placeholder="New keyword" aria-label="New keyword for ${esc(n)}" autocomplete="off" value="${esc(tmKwTyped)}"><button type="button" class="sec atc" data-kw="no" title="Cancel" aria-label="Cancel">✕</button><button type="button" class="sec atc" data-kw="ok" title="Add keyword" aria-label="Add keyword">✓</button></div>${list.map((x, j) => `<div class="atline" data-j="${j}">${j === tmKwRen ? `<input class="atin" id="tmkwren" value="${esc(x.w)}" aria-label="Keyword" autocomplete="off">` : `<button type="button" class="atw tmkwn" data-kw="name" title="Rename">${esc(x.w)}</button>`}<span class="atctl">${atPills(x.m)}<button type="button" class="sec atc" data-kw="rm" title="Remove keyword" aria-label="Remove keyword">${ATBIN}</button></span></div>`).join('') || '<div class="meta">No keywords: this is never suggested.</div>'}</div>`;
}
const tmKwAt = () => { const i = tmKwOpen.indexOf('|'); return { k: tmKwOpen.slice(0, i), n: tmKwOpen.slice(i + 1) }; };
const tmKwRow = () => [...document.querySelectorAll('#tmlist .tmrow')].find(r => tmKey(r.dataset.k, r.dataset.n) === tmKwOpen);
function tmKwChange(fn) {   // edit the open list, then redraw
  const row = tmKwOpen && tmKwRow(); if (!row) return; const k = row.dataset.k, n = row.dataset.n, list = clone(kwOf(k, n)); fn(list); kwSet(k, n, list); renderTm();
}
function tmKwAdd() {
  const words = tmKwTyped.split(',').map(tidyWord).filter(Boolean); tmKwTyped = '';
  tmKwChange(l => words.forEach(w => { if (!l.some(x => x.w.toLowerCase() === w.toLowerCase())) l.push({ w, m: 'exact' }); }));
  const i = $('#tmkwin'); if (i) i.focus();
}
function tmKwName() {   // keep what was typed over a keyword
  const inp = $('#tmkwren'); if (!inp || tmKwRen < 0) return; const j = tmKwRen, w = tidyWord(inp.value); tmKwRen = -1;
  tmKwChange(l => { if (w && l[j] && !l.some((x, i) => i !== j && x.w.toLowerCase() === w.toLowerCase())) l[j].w = w; });
}
function tmKwClick(e) {
  const b = e.target.closest('button'); if (!b) return; const line = b.closest('[data-j]'), j = line ? +line.dataset.j : -1, a = b.dataset.kw;
  if (b.dataset.m) tmKwChange(l => { l[j].m = b.dataset.m; });
  else if (a === 'ok') tmKwAdd();
  else if (a === 'no') { tmKwOpen = null; tmKwTyped = ''; renderTm(); }
  else if (a === 'rm') { tmKwRen = -1; tmKwChange(l => l.splice(j, 1)); }
  else if (a === 'name') { tmKwRen = j; renderTm(); const i = $('#tmkwren'); i.focus(); i.select(); }
}
$('#tmlist').addEventListener('input', e => { if (e.target.id === 'tmkwin') tmKwTyped = e.target.value; });
$('#tmlist').addEventListener('keydown', e => {
  const id = e.target.id; if (id !== 'tmkwin' && id !== 'tmkwren') return;
  if (e.key === 'Enter') { e.preventDefault(); id === 'tmkwin' ? tmKwAdd() : tmKwName(); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (id === 'tmkwin') { tmKwOpen = null; tmKwTyped = ''; } else tmKwRen = -1; renderTm(); }
});
$('#tmlist').addEventListener('focusout', e => { if (e.target.id === 'tmkwren') setTimeout(() => { const i = $('#tmkwren'); if (i && i !== document.activeElement) tmKwName(); }, 150); });   // after the click that took the focus
function renderTm() {
  const q = $('#tmq').value.trim().toLowerCase(), u = usage();
  const rk = x => x.k === 'person' ? 1 : tagRank(x.n) ? 2 : 0, rows = [...[...u.t].map(([n, c]) => ({ k: 'tag', n, c })), ...[...u.p].map(([n, c]) => ({ k: 'person', n, c }))].filter(x => !q || x.n.toLowerCase().includes(q)).sort((a, b) => rk(a) - rk(b) || ci(a.n, b.n));
  $('#tmlist').innerHTML = rows.map(x => { const bd = x.k === 'person' ? bdayOf(x.n) : '';
    return `<div class="tmrow${tmSel.has(tmKey(x.k, x.n)) ? ' sel' : ''}" data-k="${x.k}" data-n="${esc(x.n)}"><div class="tmmain">${chip(x.n, x.k === 'person' ? 'person' : '')}<span class="meta tmc">${x.c} post${x.c === 1 ? '' : 's'}</span>${bd ? `<span class="meta tmc">born ${isoFmt(bd)}</span>` : ''}<span class="tmact">${x.k === 'person' ? `<button class="ib${((pmeta[x.n.toLowerCase()] || {}).t || []).length ? ' on' : ''}" data-a="ptag" title="Tags that follow ${esc(x.n)} (shift-click names to set them for several people)">${SV_TAG}</button><button class="ib${bd ? ' on' : ''}" data-a="bday" title="${bd ? 'Birthday: ' + isoFmt(bd) : 'Set a birthday'}">${ICN.gift}</button>` : ''}${x.k === 'person' || !isAgeTag(x.n) ? `<button class="ib${tmKwOpen === tmKey(x.k, x.n) ? ' on' : ''}" data-a="kw" title="Autodetect keywords">${SV_BULB}</button>` : ''}<button class="ib" data-a="show" title="Show these posts">${ICN.search}</button><button class="ib" data-a="play" title="Play as a slideshow">${ICN.play}</button><button class="ib" data-a="ren" title="Rename / merge">${ICN.pencil}</button><button class="ib" data-a="del" title="Delete">${ICN.trash}</button></span></div>${tmEdit === x.n && x.k === 'person' ? '<div class="tmbd"><span class="meta">Birthday</span><span class="tmdf"></span></div>' : ''}${tmTagOpen === tmKey(x.k, x.n) && x.k === 'person' ? tmTagPanel(x.n) : ''}${tmKwOpen === tmKey(x.k, x.n) ? tmKwPanel(x.k, x.n) : ''}</div>`; }).join('') || '<p class="meta">Nothing is tagged yet.</p>';
  if (tmEdit) { const row = [...document.querySelectorAll('#tmlist .tmrow')].find(r => r.dataset.n === tmEdit), host = row && row.querySelector('.tmdf');
    if (host) { const f = dateField(host, iso => { const lo = tmEdit.toLowerCase(); if (iso) pmeta[lo] = { ...(pmeta[lo] || {}), b: iso }; else if (pmeta[lo]) { delete pmeta[lo].b; if (!Object.keys(pmeta[lo]).length) delete pmeta[lo]; } savePmeta(); markDirty(); tmEdit = null; renderTm(); ageSyncSoon(true); }); f.set(bdayOf(tmEdit)); f.input.focus(); } }
  updTmUpd(); tmBtn();
}
const tmSig = () => JSON.stringify([[...saved].map(([id, r]) => { const m = o => Object.entries(o || {}).filter(([, v]) => v.length).map(([k, v]) => [k, [...v].sort()]).sort(); return [id, [...(r.tags || [])].sort(), m(r.itags), m(r.people)]; }).sort(),
  Object.entries(pmeta).map(([k, v]) => [k, v.b || '', [...(v.t || [])].sort()]).filter(x => x[1] || x[2].length).sort(), ageRules.map(({ _old, ...x }) => x), Object.entries(kwords).sort(), unkName()]);
const tmDirty = () => !!tmSnap && tmSig() !== tmSnap.sig;
function tmBtn() {   // Done widens into Save Changes, as in Settings
  const btn = $('#tmdone'), d = tmDirty(); btn.classList.toggle('dirty', d); btn.setAttribute('aria-label', d ? 'Save Changes' : 'Done');
  const w = $('#tmcancel').offsetWidth; if (w) btn.style.width = (d ? Math.ceil(textW(btn.querySelector('.b'))) + 32 : w) + 'px';
}
function tmRefuse() { const f = $('#tmdlg .dact'); f.scrollIntoView({ block: 'nearest' }); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); }
function tmSave() { tmKwName(); if (tmDirty()) markDirty(); tmSnap = null; tmPend.clear(); $('#tmdlg').close(); }
function openTm() {
  tmEdit = null; tmSel.clear(); tmTagOpen = null; tmKwOpen = null; tmKwRen = -1; tmKwTyped = ''; tmPend.clear(); $('#tmq').value = ''; tmSnap = null; kwMigrate(); renderTm();
  tmSnap = { recs: new Map([...saved].map(([id, r]) => [id, clone(r)])), pmeta: JSON.stringify(pmeta), rules: JSON.stringify(ageRules), kw: JSON.stringify(kwords), unk: SET.unkTag, sig: tmSig() };
  $('#tmdlg').showModal(); tmBtn();
}
async function tmCancel() {   // throw away everything done in this window
  $('#tmdlg').close(); tmPend.clear(); if (!tmSnap) return; const sn = new Map();
  tmSnap.recs.forEach((r, id) => { const now = saved.get(id); if (!now || JSON.stringify(now) !== JSON.stringify(r)) sn.set(id, r); });
  saved.forEach((r, id) => { if (!tmSnap.recs.has(id)) sn.set(id, null); });
  pmeta = JSON.parse(tmSnap.pmeta); savePmeta(); ageRules = JSON.parse(tmSnap.rules); saveRules(); kwords = JSON.parse(tmSnap.kw); saveKw(); if (SET.unkTag !== tmSnap.unk) { SET.unkTag = tmSnap.unk; saveSet(); }
  tmSnap = null;
  if (sn.size) await restoreRecs(sn); else { updateSaveUi(); if (mode === 'saved') renderSaved(); }
  status('Tag and people changes cancelled.');
}
async function renameMeta(k, old, nw) {
  const ids = [...saved.values()].filter(r => k === 'tag' ? (r.tags || []).includes(old) || Object.values(r.itags || {}).flat().includes(old) : Object.values(r.people || {}).flat().includes(old)).map(r => r.id);
  const snap = new Map(ids.map(i => [i, clone(saved.get(i))])), kwWas = JSON.stringify(kwords), okey = kwKey(k, old), own = kwords[okey];
  const carried = nw && own ? own.map(x => { const o = old.toLowerCase(), w = x.w.toLowerCase(); return w === o ? { ...x, w: tidyWord(nw) } : k === 'person' && w === o.split(' ')[0] ? { ...x, w: tidyWord(nw.split(' ')[0]) } : x; }) : null;
  const had = nw && kwKey(k, nw) !== okey ? kwords[kwKey(k, nw)] : null;
  delete kwords[okey]; if (carried) { const l = had ? [...had] : []; carried.forEach(x => { if (!l.some(y => y.w.toLowerCase() === x.w.toLowerCase())) l.push(x); }); kwords[kwKey(k, nw)] = l; } saveKw();
  if (tmKwOpen === tmKey(k, old)) tmKwOpen = null;
  await setFlags(ids, r => k === 'tag' ? { ...atRename(r, old, nw), tags: [...new Set((r.tags || []).map(t => t === old ? nw : t).filter(Boolean))], itags: Object.fromEntries(Object.entries(r.itags || {}).map(([sl, ts]) => [sl, [...new Set(ts.map(t => t === old ? nw : t).filter(Boolean))]]).filter(([, ts]) => ts.length)) }
    : { people: Object.fromEntries(Object.entries(r.people || {}).map(([sl, ns]) => [sl, [...new Set(ns.map(n => n === old ? nw : n).filter(Boolean))]]).filter(([, ns]) => ns.length)) }, null, true);
  if (k === 'tag') { if (old === unkName() && nw) { SET.unkTag = nw; saveSet(); } ageRules.forEach(r => { if (r.name === old && nw) r.name = nw; }); if (!nw) ageRules = ageRules.filter(r => r.name !== old); saveRules(); }
  if (k === 'person') { const lo = old.toLowerCase(), ln = nw ? nw.toLowerCase() : ''; if (pmeta[lo]) { if (ln && !pmeta[ln]) pmeta[ln] = pmeta[lo]; delete pmeta[lo]; savePmeta(); ageSyncSoon(); } }
  sfChips = sfChips.filter(c => !(c.k === k && c.v === old)); sfApplied = sfChips.map(c => ({ ...c })); sTI.render();
  renderTm(); updateSaveUi(); if (mode === 'saved') renderSaved();
  toast(nw ? `Renamed “${old}” to “${nw}” on ${ids.length} post${ids.length === 1 ? '' : 's'}` : `Removed “${old}” from ${ids.length} post${ids.length === 1 ? '' : 's'}`, () => { kwords = JSON.parse(kwWas); saveKw(); restoreRecs(snap).then(renderTm); });
}
$('#tmq').addEventListener('input', renderTm); $('#tmcancel').onclick = tmCancel; $('#tmdone').onclick = tmSave;
{
  const d = $('#tmdlg');
  d.addEventListener('close', () => { if (tmSnap && !d.open) tmSnap = null; });
  d.addEventListener('cancel', e => { if (tmDirty()) { e.preventDefault(); tmRefuse(); } });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && tmDirty()) { e.preventDefault(); e.stopPropagation(); tmRefuse(); } });
  d.addEventListener('click', e => { if (outside(e, d)) tmDirty() ? tmRefuse() : d.close(); });
  d.addEventListener('click', e => { if (tmDirty() && e.target.closest('[data-a="show"],[data-a="play"]')) { e.preventDefault(); e.stopImmediatePropagation(); tmRefuse(); } }, true);   // these close the window
  ['input', 'change', 'click'].forEach(ev => d.addEventListener(ev, () => setTimeout(() => { if (tmSnap) tmBtn(); }, 0)));
}
const filterMulti = ts => {   // every picked tag / person at once (a post with any of them is shown)
  if (mode !== 'saved') { setMode('saved'); nav('#saved'); }
  sfChips = ts.map(t => ({ k: t.k, v: t.n, neg: false, plus: ts.length > 1 })); sfApplied = sfChips.map(c => ({ ...c })); $('#cqin').value = ''; $('#cti').classList.remove('has'); sTI.render();
  if (!wallOn) { showWall(true); nav('#saved'); } return renderSaved();
};
$('#tmlist').addEventListener('click', async e => {
  const tk = e.target.closest('.tpk');
  if (tk) { const row = tk.closest('.tmrow'), t = tk.dataset.t, key = tmKey('person', row.dataset.n), ppl = tmSel.has(key) ? [...tmSel].filter(x => x.startsWith('person|')).map(x => x.slice(7)) : [row.dataset.n];
    const has = n => ((pmeta[n.toLowerCase()] || {}).t || []).some(x => x.toLowerCase() === t.toLowerCase()), all = ppl.every(has);
    ppl.forEach(n => tmNoteTag(n, t, has(n)));
    ppl.forEach(n => { const lo = n.toLowerCase(), cur0 = (pmeta[lo] || {}).t || [], nx = all ? cur0.filter(x => x.toLowerCase() !== t.toLowerCase()) : (has(n) ? cur0 : [...cur0, t]); pmeta[lo] = { ...(pmeta[lo] || {}), t: nx }; if (!nx.length) delete pmeta[lo].t; if (!Object.keys(pmeta[lo]).length) delete pmeta[lo]; });
    savePmeta(); markDirty(); return renderTm(); }
  if (e.target.closest('.tmkw')) return tmKwClick(e);
  const b = e.target.closest('button[data-a]');
  if (!b) { const row = e.target.closest('.tmrow');   // shift-click picks several rows; a click anywhere else lets go of them
    if (row && e.shiftKey && !e.target.closest('.tmbd')) { const key = tmKey(row.dataset.k, row.dataset.n); tmSel.has(key) ? tmSel.delete(key) : tmSel.add(key); renderTm(); }
    else if (!e.target.closest('.tmbd') && tmSel.size) { tmSel.clear(); renderTm(); }
    return; }
  const row = b.closest('.tmrow'), k = row.dataset.k, n = row.dataset.n, tg = tmTargets(row);
  if (b.dataset.a === 'show') { $('#tmdlg').close(); if (tg.length > 1) filterMulti(tg); else filterBy(k, n); }
  else if (b.dataset.a === 'play') { $('#tmdlg').close(); if (tg.length > 1) await filterMulti(tg); else { filterBy(k, n); await renderSaved(); } ssStart(); }
  else if (b.dataset.a === 'ptag') { const key = tmKey(k, n); tmTagOpen = tmTagOpen === key ? null : key; renderTm(); }
  else if (b.dataset.a === 'kw') { const key = tmKey(k, n); tmKwOpen = tmKwOpen === key ? null : key; tmKwRen = -1; tmKwTyped = ''; renderTm(); const i = $('#tmkwin'); if (i) i.focus(); }
  else if (b.dataset.a === 'bday') { tmEdit = tmEdit === n ? null : n; renderTm(); }
  else if (b.dataset.a === 'ren') { const nn = await askText(`Rename “${n}” (an existing name merges them)`, n, 'Rename'); if (nn && nn !== n) await renameMeta(k, n, nn.replace(/\s+/g, ' ')); }
  else if (b.dataset.a === 'del') { if (await askDlg(tg.length > 1 ? `Remove these ${tg.length} items from every post?` : `Remove “${n}” from every post?`)) { for (const t of tg) await renameMeta(t.k, t.n, null); tmSel.clear(); renderTm(); } }
});

/* ===== duplicate finder ===== */
function findDups() {
  const par = new Map(), owner = new Map(), recs = [...saved.values()]; recs.forEach(r => par.set(r.id, r.id));
  const find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  const link = (key, id) => { if (!key) return; if (owner.has(key)) par.set(find(id), find(owner.get(key))); else owner.set(key, id); };
  const base = u => { if (!u || /^data:/.test(u)) return ''; const b = u.split('?')[0].split('/').pop(); return b.length >= 8 ? b.toLowerCase() : ''; };
  recs.forEach(r => {
    const p = r.post; getImagesRaw(p).forEach(x => { const b = base(x.o || x.f || x.u); if (b) link('i:' + b, r.id); });
    const cp = p.crosspost_parent || (p.crosspost_parent_list && p.crosspost_parent_list[0] && p.crosspost_parent_list[0].id); if (cp) link('c:' + String(cp).replace(/^t3_/, ''), r.id);
    link('c:' + p.id, r.id);
  });
  const groups = new Map(); recs.forEach(r => { const g = find(r.id); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); });
  return [...groups.values()].filter(g => g.length > 1);
}
function renderDups() {
  const gs = findDups();
  $('#dpinfo').textContent = gs.length ? `${gs.length} group${gs.length === 1 ? '' : 's'} of posts that share an image file or are crossposts of each other.` : 'No duplicates found: no two saved posts share an image file or a crosspost link.';
  $('#dplist').innerHTML = gs.map(g => `<div class="dpgrp">${g.map(r => { const p = r.post, im = getImages(p)[0]; return `<div class="dprow" data-id="${r.id}">${im ? `<img src="${esc(im.u)}" alt="">` : '<span></span>'}<span class="dpt"><b>${esc(p.title)}</b><br><span class="meta">r/${esc(p.subreddit)} · u/${esc(p.author)} · saved ${fmt(r.savedAt / 1000)}</span></span><button data-a="open">Open</button><button data-a="rm">Remove</button></div>`; }).join('')}</div>`).join('');
}
function openDups() { renderDups(); $('#dpdlg').showModal(); }
$('#dpdone').onclick = () => $('#dpdlg').close();
$('#dplist').addEventListener('click', async e => {
  const b = e.target.closest('button[data-a]'); if (!b) return; const id = b.closest('.dprow').dataset.id;
  if (b.dataset.a === 'open') { $('#dpdlg').close(); if (wallOn) showWall(false); openPost(id); }
  else { await setFlags([id], { bm: false, fav: false, folders: [], tags: [], people: {}, itags: {}, note: '' }, null, true); renderDups(); }
});

/* ===== gallery: hover a RedGifs tile to play it (with sound); Reddit's own copy is the backup ===== */
const rgCache = new Map(), rgFail = new Set(), rgDead = new Set(); let rgTok = null;   // rgFail: gallery hover trouble (any reason); rgDead: RedGifs itself says the clip is gone (404 / 410)
async function rgUrl(id) {   // RedGifs' own API hands out the real mp4 (needs a short-lived guest token)
  if (rgCache.has(id)) return rgCache.get(id);
  for (let a = 0; a < 2; a++) {
    if (!rgTok) { const r = await fetch('https://api.redgifs.com/v2/auth/temporary'); if (!r.ok) throw new Error('auth'); rgTok = (await r.json()).token; }
    const r = await fetch('https://api.redgifs.com/v2/gifs/' + id, { headers: { Authorization: 'Bearer ' + rgTok } });
    if (r.status === 401) { rgTok = null; continue; }
    if (!r.ok) { if (r.status !== 429 && r.status < 500) rgDead.add(id); throw new Error('gif'); } const u = ((await r.json()).gif || {}).urls || {}, url = u.hd || u.sd; if (!url) { rgDead.add(id); throw new Error('none'); } rgCache.set(id, url); return url;
  }
  throw new Error('token');
}
function stopHover(card) { const box = card.querySelector('.cimg'); if (!box) return; clearTimeout(box._hvT); box._hv = (box._hv || 0) + 1; box.querySelectorAll('video.hv').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }); box.querySelectorAll('iframe.hv,.vbar').forEach(x => x.remove()); }
function startHover(card) {
  const box = card.querySelector('.cimg'), p = postOf(card.dataset.id); if (!box || !p) return;
  const nv = playOf(p), rg = rgId(p), tb = nv || rg ? '' : ((getImages(p).find(x => x.vl && x.vl.k === 'turbo') || { vl: {} }).vl.id || ''); if (!tb && !nv && !rg) return;
  clearTimeout(box._hvT); box._hvT = setTimeout(async () => {
    const tk = box._hv = (box._hv || 0) + 1, getters = [];
    if (tb) { box.insertAdjacentHTML('beforeend', turboFrame(tb, 'hv')); return; }
    const rd = rdVid(p); if (rd) getters.push(['rd', async () => rd]);   // Reddit's own copy first
    if (rg && !rgFail.has(rg)) getters.push(['rg', () => rgUrl(rg)]);
    const v = document.createElement('video'); v.className = 'hv'; v.loop = true; v.playsInline = true; v.preload = 'auto';
    for (const [kind, g] of getters) {
      let url = ''; try { url = await g(); } catch (e) { if (kind === 'rg') rgFail.add(rg); }
      if (box._hv !== tk) return;
      if (!url) continue;
      v.src = url; v.muted = v.defaultMuted = true; if (!v.isConnected) box.append(v);   // a gallery preview never has sound
      
      try { await v.play(); addBar(v, box); return; }
      catch (e) { if (box._hv !== tk) return; if (kind === 'rg') rgFail.add(rg); }
    }
    if (box._hv === tk) v.remove();   // nothing worked: the still picture stays
  }, 180);
}
$('#wall').addEventListener('mouseover', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) startHover(c); });
$('#wall').addEventListener('mouseout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) stopHover(c); });

/* ===== slideshow ===== */
const SS = { list: [], pi: 0, ii: 0, playing: false, t: 0, idle: 0, wl: null, lpost: false, lperson: '', end: 0, tk: 0, msg: '', msgT: 0 };
const shuffled = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ssOpen = () => !$('#ssh').hidden;
const ssLoopOn = () => SS.lpost || !!SS.lperson;
const ssImgs = () => { const im = getImages(SS.list[SS.pi]); return ssLoopOn() || SET.ssAll ? im : im.slice(0, 1); };
const ssPeopleOf = (p, s) => { const ppl = (saved.get(p.id) || {}).people || {}; return [...new Set([...(ppl[String(s)] || []), ...(ppl['*'] || [])])]; };   // tagged on this image first, then whole-post tags
function ssAllowed(p) {   // the images of a post that the current search allows: when searching for a person, only the pictures that person is in
  const im = getImages(p), ppl = (saved.get(p.id) || {}).people || {};
  const pos = new Set(sfApplied.filter(c => c.k === 'person' && !c.neg).map(c => c.v.toLowerCase())), neg = new Set(sfApplied.filter(c => c.k === 'person' && c.neg).map(c => c.v.toLowerCase()));
  const on = (slot, set) => (ppl[slot] || []).some(n => set.has(n.toLowerCase())), whole = on('*', pos), anySpecific = im.some(y => on(String(y.s), pos));
  return im.map((x, i) => ({ x, i })).filter(({ x }) => !(neg.size && on(String(x.s), neg)) && (!pos.size || whole || !anySpecific || on(String(x.s), pos)));
}
function ssEntries() {   // everything the loop buttons cycle through, in gallery order
  const out = [], per = SS.lperson.toLowerCase();
  (SS.lpost ? [SS.pi] : SS.list.map((_, k) => k)).forEach(pi => ssAllowed(SS.list[pi]).forEach(({ x, i }) => { if (!per || ssPeopleOf(SS.list[pi], x.s).some(n => n.toLowerCase() === per)) out.push({ pi, ii: i }); }));
  return out;
}
const ssPos = es => es.findIndex(e => e.pi === SS.pi && e.ii === SS.ii);
function ssLoopStep(d) {
  const es = ssEntries(); if (!es.length) return false;
  let k = ssPos(es); k = k < 0 ? (d > 0 ? 0 : es.length - 1) : (k + d + es.length) % es.length;
  SS.pi = es[k].pi; SS.ii = es[k].ii; return true;
}
const SSI = { pp: ico('<path d="M11 5l-7 7 7 7M20 5l-7 7 7 7"/>'), pi: ico('<path d="M15 5l-7 7 7 7"/>'), ni: ico('<path d="M9 5l7 7-7 7"/>'), np: ico('<path d="M13 5l7 7-7 7M4 5l7 7-7 7"/>'), fs: ico('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), x: ico('<path d="M5 5l14 14M19 5L5 19"/>') };
document.querySelectorAll('#ssbar [data-ss]').forEach(b => { if (SSI[b.dataset.ss]) b.innerHTML = SSI[b.dataset.ss]; });
const SS_LOOP = ico('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>');
function ssLoopUi() {
  $('#sslpost').innerHTML = SS_LOOP + ' Loop This Post'; $('#sslpost').classList.toggle('on', SS.lpost);
  $('#sslperson').innerHTML = SS_LOOP + (SS.lperson ? ' Looping ' + esc(SS.lperson) : ' Loop This Person'); $('#sslperson').classList.toggle('on', !!SS.lperson);
}
function ssTick() {
  const el = $('#sstime'); if (!el) return;
  el.textContent = Date.now() < SS.msgT ? SS.msg : SS.playing && SS.end ? Math.max(0, (SS.end - Date.now()) / 1000).toFixed(1) + ' s' : 'Paused';
}
function ssMsg(t) { SS.msg = t; SS.msgT = Date.now() + 2500; ssTick(); }
function ssStart(fromId) {   // plays whatever the saved gallery is showing right now, so the current search / tags decide what plays
  let list = (mode === 'saved' ? wallList : []).map(x => x.post).filter(p => getImages(p).length);
  if (!list.length) return status('Nothing to play. Change your search or filters.');
  if (SET.ssShuf) list = shuffled(list);
  SS.list = list; SS.pi = Math.max(0, list.findIndex(p => p.id === fromId)); SS.ii = 0; SS.playing = true; SS.lpost = false; SS.lperson = ''; SS.msgT = 0;
  $('#ssh').hidden = false; $('#ssh').classList.remove('idle'); $('#ssspd').value = SET.ssSpeed;
  SS.appFs = document.fullscreenElement === document.documentElement;   // the app was already fullscreen: closing the slideshow gives that back
  if (SET.ssFs && $('#ssh').requestFullscreen) $('#ssh').requestFullscreen().catch(() => {});
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { SS.wl = l; }).catch(() => {}); } catch (e) { dbg(e); }   // keep the screen awake
  clearInterval(SS.tk); SS.tk = setInterval(ssTick, 100);
  ssLoopUi(); ssShow(); ssIdle();
}
function ssPeek() {
  if (ssLoopOn()) { const es = ssEntries(), e = es[(ssPos(es) + 1) % Math.max(es.length, 1)], p = e && SS.list[e.pi]; return p ? getImages(p)[e.ii] : null; }
  const im = ssImgs(); if (SS.ii < im.length - 1) return im[SS.ii + 1]; return getImages(SS.list[(SS.pi + 1) % SS.list.length])[0];
}
function ssShow() {
  clearTimeout(SS.t); const p = SS.list[SS.pi], im = ssImgs(), x = im[SS.ii] || im[0], img = $('#ssimg'), rec = saved.get(p.id);
  img._alt = false; img._rl = false; img.onerror = () => { if (/^blob:/.test(img.src) && !img._rl && imgDir) { img._rl = true; reloadLocal(p.id, x.s).then(u => { if (u) img.src = u; }); return; } if (x.f && !img._alt && img.src !== x.f) { img._alt = true; img.src = x.f; } else if (SS.playing) SS.t = setTimeout(() => ssNext(1, true), 500); };
  img.src = x.u;
  $('#sstop').style.display = SET.ssInfo ? '' : 'none'; $('#sscap').style.display = SET.ssInfo ? '' : 'none';
  $('#sstitle').textContent = p.title; $('#sstags').innerHTML = rec ? (rec.fav ? FAVCHIP() : '') + [...(rec.tags || []), ...((rec.itags || {})[x.s] || [])].map(t => chip(t)).join('') + [...peopleOf(rec)].map(([n]) => chip(n, 'person')).join('') : '';
  let ctr = `Post ${SS.pi + 1}/${SS.list.length} · image ${SS.ii + 1}/${im.length}`;
  if (ssLoopOn()) { const es = ssEntries(); ctr = `Loop ${ssPos(es) + 1}/${es.length}` + (SS.lpost ? ' · this post' : '') + (SS.lperson ? ' · ' + SS.lperson : ''); }
  $('#sscap').textContent = x.c || ''; $('#ssctr').textContent = ctr;
  $('#ssplay').innerHTML = ico(SS.playing ? '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>' : '<path d="M7 4l13 8-13 8z" fill="currentColor"/>');
  const pr = $('#ssprog'); pr.classList.remove('run'); pr.style.animationDuration = SET.ssSpeed + 's'; void pr.offsetWidth;
  SS.end = SS.playing ? Date.now() + SET.ssSpeed * 1000 : 0; ssTick();
  if (SS.playing) { pr.classList.add('run'); SS.t = setTimeout(() => ssNext(1, true), SET.ssSpeed * 1000); }
  const nx = ssPeek(); if (nx) new Image().src = nx.u;
}
function ssPost(d, auto) {   // false = stopped at the end
  let n = SS.pi + d;
  if (n >= SS.list.length) { if (SET.ssLoop || !auto) n = 0; else { SS.playing = false; ssShow(); return false; } }
  if (n < 0) n = SS.list.length - 1; SS.pi = n; SS.ii = 0; return true;
}
function ssNext(d, auto) {   // one image forward / back; moves across posts when a post runs out (the loop buttons keep it inside their set instead)
  if (ssLoopOn() && ssLoopStep(d)) return ssShow();
  const im = ssImgs();
  if (d > 0) { if (SS.ii < im.length - 1) SS.ii++; else if (!auto || SET.ssNext) { if (!ssPost(1, auto)) return; } else SS.ii = 0; }
  else if (SS.ii > 0) SS.ii--; else { ssPost(-1); SS.ii = ssImgs().length - 1; }
  ssShow();
}
function ssMovePost(d) {
  if (SS.lperson && !SS.lpost) {   // looping a person: jump to the next / previous post that has them
    const es = ssEntries(), ps = [...new Set(es.map(e => e.pi))];
    if (ps.length) { const k = ps.indexOf(SS.pi), n = ps[k < 0 ? (d > 0 ? 0 : ps.length - 1) : (k + d + ps.length) % ps.length]; SS.pi = n; SS.ii = es.find(e => e.pi === n).ii; return ssShow(); }
  }
  ssPost(d); if (SS.lpost && !ssEntries().length) SS.ii = 0; ssShow();
}
function ssToggleLoop(k) {
  if (k === 'lpost') SS.lpost = !SS.lpost;
  else if (SS.lperson) SS.lperson = '';
  else {
    const p = SS.list[SS.pi], x = ssImgs()[SS.ii], ppl = x ? ssPeopleOf(p, x.s) : [], want = sfApplied.filter(c => c.k === 'person' && !c.neg).map(c => c.v.toLowerCase());
    if (!ppl.length) return ssMsg('Nobody is tagged in this image');
    SS.lperson = ppl.find(n => want.includes(n.toLowerCase())) || ppl[0];
  }
  ssLoopUi(); if (ssLoopOn()) { const es = ssEntries(); if (es.length && ssPos(es) < 0) ssLoopStep(1); }
  ssShow();
}
const ssToggle = () => { SS.playing = !SS.playing; ssShow(); };
function ssSpeed(dsec) { SET.ssSpeed = Math.max(1, Math.min(30, SET.ssSpeed + dsec)); $('#ssspd').value = SET.ssSpeed; saveSet(); ssShow(); }
function ssIdle() { const h = $('#ssh'); h.classList.remove('idle'); clearTimeout(SS.idle); SS.idle = setTimeout(() => { if (SS.playing) h.classList.add('idle'); }, 2500); }
const fsToggle = el => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); };   // the one fullscreen switch: the toolbar button (whole app) and the slideshow use it
const ssFs = () => fsToggle($('#ssh'));
function ssClose() {
  clearTimeout(SS.t); clearTimeout(SS.idle); clearInterval(SS.tk); $('#ssh').hidden = true; SS.playing = false; SS.lpost = false; SS.lperson = '';
  if (SS.appFs && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  SS.appFs = false;
  if (SS.wl) { SS.wl.release().catch(() => {}); SS.wl = null; }
  const p = SS.list[SS.pi]; if (p) { lastOpened = p.id; if (wallOn) setTimeout(flashLast, 80); }
}
$('#ssb').onclick = () => ssStart();
$('#ssh').addEventListener('mousemove', ssIdle);
$('#ssspd').onchange = e => { SET.ssSpeed = secs(e.target.value); e.target.value = SET.ssSpeed; saveSet(); ssShow(); };
$('#ssspd').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } });
$('#ssh').addEventListener('click', e => {
  const b = e.target.closest('[data-ss]');
  if (b) { const a = b.dataset.ss; if (a === 'x') ssClose(); else if (a === 'play') ssToggle(); else if (a === 'pi') ssNext(-1); else if (a === 'ni') ssNext(1); else if (a === 'pp') ssMovePost(-1); else if (a === 'np') ssMovePost(1); else if (a === 'fs') ssFs(); else if (a === 'lpost' || a === 'lperson') ssToggleLoop(a); return; }
  if (e.target.closest('#ssbar,#sstop,#ssloops,.ssl')) return;
  const x = e.clientX / innerWidth; x < .3 ? ssNext(-1) : x > .7 ? ssNext(1) : ssToggle();   // left / right third = back / forward, middle = pause
});
document.addEventListener('keydown', e => {
  if (!ssOpen()) return; if (e.target.id === 'ssspd') { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); e.target.blur(); } return; } e.stopImmediatePropagation(); const k = e.key;
  if (k === 'Escape') return void ssClose();
  if (k === ' ') ssToggle(); else if (k === 'ArrowRight') ssNext(1); else if (k === 'ArrowLeft') ssNext(-1); else if (k === 'ArrowDown' || k === 'PageDown') ssMovePost(1); else if (k === 'ArrowUp' || k === 'PageUp') ssMovePost(-1);
  else if (k === '+' || k === '=') ssSpeed(-.5); else if (k === '-') ssSpeed(.5); else if (k.toLowerCase() === 'f') ssFs(); else if (k.toLowerCase() === 'i') { SET.ssInfo = !SET.ssInfo; saveSet(); ssShow(); }
  else if (k.toLowerCase() === 'l') ssToggleLoop('lpost'); else if (k.toLowerCase() === 'p') ssToggleLoop('lperson');
  e.preventDefault(); ssIdle();
}, true);

/* ===== keyboard shortcuts ===== */
document.addEventListener('keydown', e => {
  if (ssOpen() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]') || $('#lb').style.display === 'flex') return;
  const k = e.key.toLowerCase();
  if (e.key === '/') { e.preventDefault(); ($('#savbar').offsetParent ? $('#sqin') : $('#sub')).focus(); }
  else if (k === 't' && cur.post && !wallOn) { e.preventDefault(); openTagDlg(cur.id, null, null, gSel.size ? [...gSel] : undefined); }
  else if (k === 'n' && cur.post && !wallOn) { e.preventDefault(); openNoteDlg(cur.id); }
  else if (k === 's' && mode === 'saved') ssStart(!wallOn && cur.id ? cur.id : undefined);
  else if (k === 'g' && !$('#wallb').hidden) $('#wallb').click();
  else if (e.key === '?') $('#kbdlg').showModal();
});

/* ===== banners: load a save at a new address, or find the saves folder again ===== */
let bkMode = 'load';
function showBk(mode, msg) {   // every banner says what its button will do
  bkMode = mode; $('#bkmsg').textContent = msg; $('#bknow').textContent = mode === 'load' ? 'Load Save…' : 'Choose Folder'; $('#bkbar').hidden = false;
}
$('#bklater').onclick = () => { $('#bkbar').hidden = true; };
const ago = ms => { const d = Math.floor((Date.now() - ms) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };
async function checkSavesFolder() {   // is the saves folder still where we left it? (moved, renamed, deleted, or permission lost)
  const line = $('#bkline'); if (!line) return; const parts = []; let bad = false;
  if (window.showDirectoryPicker) {
    try {
      const dir = await hget();
      if (!dir) { /* nothing to report yet */ }
      else if ((await dir.queryPermission({ mode: 'readwrite' })) === 'granted') { await dir.entries().next(); const was = localStorage.getItem('avDirName'); parts.push(was && was !== dir.name ? `Saves folder is now “${dir.name}” (it was “${was}”).` : `Saves folder: “${dir.name}”.`); localStorage.setItem('avDirName', dir.name); }
      else parts.push(`Saves folder “${dir.name}”: press Save to allow access.`);
    } catch (e) { bad = true; parts.push('Saves folder not found. Choose it again.'); }
  }
  line.innerHTML = `<div class="bkn">${saved.size} Bookmarked Post${saved.size === 1 ? '' : 's'}</div>` + parts.map(p => `<div>${esc(p)}</div>`).join(''); line.classList.toggle('bad', bad);
  if (bad && window.showDirectoryPicker) showBk('folder', 'Saves folder not found. Choose it again.');
}
$('#bknow').onclick = async () => { $('#bkbar').hidden = true; if (bkMode === 'load') $('#imbtn').click(); else if (bkMode === 'folder') { try { const d = await pickSaves(); status(`Saves folder: “${d.name}”.`); localStorage.setItem('avDirName', d.name); } catch (e) { dbg(e); } checkSavesFolder(); } };
function checkMoved() {   // the page was opened from a different place than last time, and the library looks empty
  try { const last = localStorage.getItem('avHref'); localStorage.setItem('avHref', location.href); const lb = +(localStorage.getItem('avLastBackup') || 0);
    if (last && last !== location.href && !saved.size && lb) showBk('load', `Your library is empty at this new address. Load your last save (${ago(lb)}).`); } catch (e) { dbg(e); }
}
document.querySelector('#iesum').parentElement.addEventListener('toggle', e => { if (e.target.open) checkSavesFolder(); });
setTimeout(() => { checkMoved(); checkSavesFolder(); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { dbg(e); } }, 2500);
placeTools();
updDirty();
setView(viewMode);

$('#tgsave').onclick = async function (e) { await tgSaveGo.call(this, e); ageSyncSoon(true, 0); };   // dates / people changed: ages and age tags update at once
$('#gal').addEventListener('change', e => {   // cake menu: show / hide ages for one person everywhere
  const c = e.target.closest && e.target.closest('[data-hage]'); if (!c || !cur.post) return; const k = c.dataset.hage;
  pmeta[k] = { ...(pmeta[k] || {}) }; if (c.checked) delete pmeta[k].h; else pmeta[k].h = 1; if (!Object.keys(pmeta[k]).length) delete pmeta[k];
  savePmeta(); markDirty(); const y = $('#gal').scrollTop; renderPost(cur.post); $('#gal').scrollTop = y; const d = $('#pmage'); if (d) d.open = true;
});

$('#bmall').innerHTML = bmSvg(false) + ' Bookmark All with Images…';
$('#gal').addEventListener('click', e => {   // cake button: show / hide ages and birthdays under the images
  const b = e.target.closest('#pmage'); if (!b || !cur.post) return; const r = saved.get(cur.id); if (!r) return;
  const ns = [...new Set(Object.values(r.people || {}).flat())].filter(n => bdayOf(n)), on = ns.some(n => !(pmeta[n.toLowerCase()] || {}).h);
  ns.forEach(n => { const k = n.toLowerCase(); pmeta[k] = { ...(pmeta[k] || {}) }; if (on) pmeta[k].h = 1; else delete pmeta[k].h; });
  savePmeta(); markDirty(); const y = $('#gal').scrollTop; renderPost(cur.post); $('#gal').scrollTop = y;
});
$('#s_hm').addEventListener('change', () => { if (mode === 'saved') redraw(); if (cur.post && !wallOn) renderPost(cur.post); });
async function rgNative(p) { for (const f of document.querySelectorAll('#gal iframe.rg:not([data-tb])')) rgNativeOne(p, f); }
async function rgNativeOne(p, f) {   // post view: RedGifs' own file in a normal player (sound on). Any sign that RedGifs cannot play the clip (it says it is gone, or the file will not load) switches the page to Reddit's copy with a note
  const rg = f.dataset.rg || rgIdOf(p); if (!rg) return; const id0 = cur.id; let url = '';
  const failed = () => { if (cur.id !== id0) return; rgDead.add(rg); const g = $('#gal'), y = g.scrollTop; renderPost(p); g.scrollTop = y; };
  try { url = await rgUrl(rg); } catch (e) { if (rgDead.has(rg)) failed(); return; }   // an unclear hiccup (network, busy server) keeps the RedGifs embed
  if (cur.id !== id0 || !f.isConnected) return; if (!url) return failed();
  const v = document.createElement('video'); v.className = 'rg'; v.dataset.ar = f.dataset.ar; v.dataset.rg = rg; v.loop = true; v.controls = true; v.playsInline = true; v.muted = false; v.src = url;
  v.addEventListener('error', () => { if (v.isConnected) failed(); }, { once: true });
  f.replaceWith(v); scheduleGal();
  try { await v.play(); } catch (e) { if (e && e.name === 'NotAllowedError') { v.muted = true; try { await v.play(); } catch (e2) { dbg(e2); } } }   // sound needs one click on the page first; otherwise it starts silently
}

/* gallery: jump-to-top pill and row-by-row arrow keys */
const jt = document.createElement('button'); jt.id = 'jtop'; jt.type = 'button'; jt.title = 'Back to top'; jt.setAttribute('aria-label', 'Back to top');
jt.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12l6-6 6 6"/><path d="M6 19l6-6 6 6"/></svg>'; document.body.appendChild(jt);
let scAnim = 0;
function animScroll(el, y, ms = 140) {   // very short eased scroll
  cancelAnimationFrame(scAnim); const y0 = el.scrollTop, t0 = performance.now(); y = Math.max(0, y);
  const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.scrollTop = y0 + (y - y0) * e; if (k < 1) scAnim = requestAnimationFrame(step); };
  scAnim = requestAnimationFrame(step);
}
function updJtop() {
  const w = $('#wall'), c = w.querySelector('.card'), r = w.getBoundingClientRect(), on = wallOn && c && w.scrollTop > c.getBoundingClientRect().height + 30;
  jt.classList.toggle('show', !!on); if (on) { jt.style.right = Math.round(innerWidth - r.right + 28) + 'px'; jt.style.bottom = Math.round(innerHeight - r.bottom + 24) + 'px'; }
}
$('#wall').addEventListener('scroll', () => { $('#wall').classList.toggle('attop', $('#wall').scrollTop < 3); updJtop(); }, { passive: true }); $('#wall').classList.add('attop'); window.addEventListener('resize', updJtop); jt.onclick = () => animScroll($('#wall'), 0, 220);
setInterval(updJtop, 400);
document.addEventListener('keydown', e => {   // gallery: Up / Down arrows move one row, centring it in the panel
  if (!wallOn || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || ssOpen() || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]') || $('#lb').style.display === 'flex') return;
  const w = $('#wall'), wr = w.getBoundingClientRect(), rows = new Map();
  w.querySelectorAll('.card').forEach(c => { const r = c.getBoundingClientRect(), t = Math.round(r.top - wr.top + w.scrollTop); if (!rows.has(t)) rows.set(t, r.height); });
  const mids = [...rows].sort((a, b) => a[0] - b[0]).map(([t, h]) => t + h / 2); if (!mids.length) return;
  const mid = w.scrollTop + w.clientHeight / 2; let cur = w.scrollTop < 4 ? 0 : mids.reduce((bi, m, i) => Math.abs(m - mid) < Math.abs(mids[bi] - mid) - 2 ? i : bi, 0);
  const nx = Math.max(0, Math.min(mids.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1)));
  e.preventDefault(); animScroll(w, nx === 0 && e.key === 'ArrowUp' ? 0 : mids[nx] - w.clientHeight / 2);
});
$('#bfav').innerHTML = svgStar(false) + ' Favourite';
$('#ag_unk').addEventListener('change', () => { SET.unkTag = $('#ag_unk').value.trim() || 'Age Unknown'; saveSet(); setUpd(); });

$('#tgsug').onclick = async () => { const p = tgId && postOf(tgId); if (!p || !tgDraft) return; const n = await applySuggest(p); tgTI.render(); pgTI.render(); $('#tgsug').textContent = n ? 'Suggest Tags' : 'Nothing to suggest'; if (!n) setTimeout(() => { $('#tgsug').textContent = 'Suggest Tags'; }, 1600); };

// saved gallery: a pause over a tile (or flicking through its images) brings up that post's comments
let cwId = null, cwTok = 0;
async function showWallComments(id) {
  if (!wallOn || (mode !== 'saved' && mode !== 'ranked') || cwId === id) return; const p = postOf(id); if (!p) return; cwId = id; cSelMode = false; cSel.clear(); clearFail(); const my = ++cwTok; let c = null;
  if (mode === 'saved' || saved.has(id)) { try { const r = await tx(['comments'], 'readonly', s => s.get(id)); c = r ? r.data : null; } catch (e) { dbg(e); } }
  if (my !== cwTok || !wallOn) return;
  if (!c && mode === 'ranked') {
    c = rkCom.get(id) || null;
    if (!c) {
      cur = { id, post: p, comments: null }; renderChead(p); $('#cbody').innerHTML = '<p class="muted">Loading comments…</p>';
      try { c = await comGet(id, 2); } catch (e) { if (my === cwTok) { cwId = null; $('#cbody').innerHTML = ''; showFail(null, e); } return; }
      if (my !== cwTok || !wallOn) return;
    }
  }
  cur = { id, post: p, comments: c }; renderChead(p);
  if (c) renderComments(c); else $('#cbody').innerHTML = '<p class="muted">No comments are saved for this post.</p>';
}
$('#wall').addEventListener('mouseover', e => { const c = e.target.closest('.card'); if (!c || c.contains(e.relatedTarget) || (mode !== 'saved' && mode !== 'ranked')) return; clearTimeout(c._dw); c._dw = setTimeout(() => showWallComments(c.dataset.id), 900); });
$('#wall').addEventListener('mouseout', e => { const c = e.target.closest('.card'); if (!c || c.contains(e.relatedTarget)) return; clearTimeout(c._dw); c._fl = 0; });
$('#wall').addEventListener('click', e => { const b = e.target.closest('.cnav'); if (!b) return; const c = b.closest('.card'); c._fl = (c._fl || 0) + 1; if (c._fl >= 2) showWallComments(c.dataset.id); }, true);
setWall(wallV); alignSv(); updPv(); updWall();
const wipeBoxes = () => { document.querySelectorAll('input[type=text],input:not([type]),input[type=search],input[type=date]').forEach(i => { i.setAttribute('autocomplete', 'off'); if (!i.classList.contains('tinp')) { i.value = ''; i.dispatchEvent(new Event('input')); } }); const si = document.querySelector('#sti .tinp'); if (si) { si.value = ''; sTI.render(); } $('#preset').value = ''; updTop(); };   // a new session starts with empty search boxes (the browser may put old text back on reload, so this runs again once the page has settled)
wipeBoxes(); window.addEventListener('pageshow', e => { if (!e.persisted) setTimeout(wipeBoxes, 0); });   // restored from the back/forward cache = same session, keep the boxes setTimeout(wipeBoxes, 300);
rqRender();

// menus that would run off the right edge open towards the left instead
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('details.menu') || !d.open) return; const p = d.querySelector(':scope > .pop'); if (!p) return; p.style.left = ''; p.style.right = ''; const r = p.getBoundingClientRect(); if (r.right > innerWidth - 8) { p.style.left = 'auto'; p.style.right = '0'; } }, true);

/* ---------- drop-downs: every <select> shows as a grey obround button; its menu opens a little below with rounded corners ---------- */
(() => {
  const CH = '<svg class="sddc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const CK = '<svg class="ck" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  const VAL = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value'), IDX = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
  let od = null;
  const close = () => { if (!od) return; od.pop.remove(); od.w.classList.remove('open'); od.btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('keydown', od.key, true); od = null; };
  document.addEventListener('mousedown', e => { if (od && !od.pop.contains(e.target) && !od.btn.contains(e.target)) close(); }, true);
  document.addEventListener('scroll', e => { if (od && !od.pop.contains(e.target) && performance.now() - od.t > 300 && !(e.target === document && scrollY === od.sy)) close(); }, true);   // scrolling something behind the menu closes it (ignoring the browser's own tiny adjustments as it opens)
  window.addEventListener('resize', close);
  function enhance(sel) {
    const w = document.createElement('span'), btn = document.createElement('button'); w.className = 'sdd'; btn.type = 'button'; btn.className = 'sec sddb'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    w.append(btn); sel.after(w); sel.style.display = 'none'; if (sel.title) btn.title = sel.title;
    const listed = () => [...sel.options].filter(o => !o.hidden && !o.disabled);
    const label = () => { btn.innerHTML = `<span class="sddl">${[...sel.options].filter(o => (!o.hidden && !o.disabled) || o.selected).map(o => `<span${o.selected ? ' class="cur"' : ''}>${esc(o.textContent)}</span>`).join('')}</span>${CH}`; };   // every option is stacked invisibly so the button keeps the width of the longest one
    const vis = () => { w.hidden = sel.hidden; };
    Object.defineProperty(sel, 'value', { configurable: true, get() { return VAL.get.call(sel); }, set(v) { VAL.set.call(sel, v); label(); } });
    Object.defineProperty(sel, 'selectedIndex', { configurable: true, get() { return IDX.get.call(sel); }, set(v) { IDX.set.call(sel, v); label(); } });
    new MutationObserver(() => { label(); vis(); }).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'selected'] });
    label(); vis();
    const pick = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); close(); btn.focus(); };
    const open = () => {
      close(); const all = [...sel.options], list = listed(); if (!list.length) return;
      const pop = document.createElement('div'); pop.className = 'sddpop'; pop.setAttribute('role', 'listbox');
      pop.innerHTML = list.map(o => `<button type="button" class="sddo${o.selected ? ' on' : ''}" role="option" data-i="${all.indexOf(o)}"><span>${esc(o.textContent)}</span>${CK}</button>`).join('');
      (sel.closest('dialog') || document.body).append(pop);
      const r = btn.getBoundingClientRect(); pop.style.setProperty('--w', Math.round(r.width) + 'px');
      let top = r.bottom + 6; if (top + pop.offsetHeight > innerHeight - 8 && r.top - 6 - pop.offsetHeight > 8) top = r.top - 6 - pop.offsetHeight;
      pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px';
      const items = [...pop.querySelectorAll('.sddo')]; let hi = items.findIndex(x => x.classList.contains('on'));
      const mark = k => { hi = Math.max(0, Math.min(items.length - 1, k)); items.forEach((x, j) => x.classList.toggle('hi', j === hi)); const it = items[hi], t = it.offsetTop, bt = t + it.offsetHeight; if (t - 6 < pop.scrollTop) pop.scrollTop = Math.max(0, t - 6); else if (bt + 6 > pop.scrollTop + pop.clientHeight) pop.scrollTop = bt + 6 - pop.clientHeight; };
      pop.addEventListener('mousedown', e => e.preventDefault());
      pop.addEventListener('click', e => { const o = e.target.closest('.sddo'); if (o) pick(+o.dataset.i); });
      const key = e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); btn.focus(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); mark(hi + (e.key === 'ArrowDown' ? 1 : -1)); }
        else if (e.key === 'Enter' && hi >= 0) { e.preventDefault(); e.stopImmediatePropagation(); pick(+items[hi].dataset.i); }
        else if (e.key === 'Tab') close();
      };
      document.addEventListener('keydown', key, true);
      od = { pop, w, btn, key, t: performance.now(), sy: scrollY }; w.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); if (hi >= 0) mark(hi);
    };
    btn.addEventListener('click', () => { od && od.btn === btn ? close() : open(); });
    btn.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !od) { e.preventDefault(); open(); } });
  }
  document.querySelectorAll('select:not([data-seg])').forEach(enhance);
})();

// online, ask Chrome to keep the library when disk space runs low (it decides without a prompt)
if (location.protocol === 'https:' && window.chrome && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* mark the icons that sit beside words (they are drawn 1 px lower); an icon on its own in a button is left alone */
(() => {
  const ALONE = '.ca,.cnav,.ib,.circ,.zb,.hdt,.lbn,.vsnd,.addm,.cbmb,.pmore>summary,#fsbtn,#gearb,#wallb,#iesum,#jtop,#ssbar button';
  const mark = svg => {
    let beside = false;
    if (!svg.closest(ALONE)) for (let e = svg.parentElement; e; e = e.parentElement) {
      if (e.textContent.trim() || e.querySelector(':scope > input')) { beside = true; break; }
      if (e.matches('button,summary,label,a,div,li,td')) break;
    }
    svg.classList.toggle('by-text', beside);
  };
  const sweep = n => { if (n.matches && n.matches('svg')) mark(n); if (n.querySelectorAll) n.querySelectorAll('svg').forEach(mark); };
  sweep(document.body);
  new MutationObserver(list => list.forEach(m => { sweep((m.target.closest && m.target.closest('button,summary,label,a')) || m.target); m.addedNodes.forEach(n => { if (m.target === document.body) sweep(n); }); })).observe(document.body, { childList: true, subtree: true });
})();

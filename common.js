/* Archive Viewer: small helpers used by both apps */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec = s => s ? s.replace(/&amp;/g, '&') : s;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const isoFmt = iso => { if (iso === '?') return 'unknown'; const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? `${+m[3]} ${MON[+m[2] - 1]} ${m[1]}` : ''; };
const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const chipKind = k => k === 'person' ? 'person' : k === 'text' ? 'kw' : k === 'sub' ? 'sub' : k === 'user' ? 'user' : k === 'folder' ? 'fld' : '';
const ageAt = (bd, on) => { const a = /^(\d{4})-(\d\d)-(\d\d)$/.exec(bd || ''), b = /^(\d{4})-(\d\d)-(\d\d)$/.exec(on || ''); if (!a || !b) return null; let n = +b[1] - +a[1]; if (+b[2] < +a[2] || (+b[2] === +a[2] && +b[3] < +a[3])) n--; return n < 0 ? null : n; };

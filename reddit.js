// Reddit-first loading through the Archive Viewer extension (desktop only). Without the extension nothing here runs.
// Uses desktop.js globals (getJSON, AS, saved, setFlags, ...) at call time.
const avOn = () => !!document.documentElement.dataset.avBridge;
const AV_SHARE = /reddit\.com\/(?:r|u|user)\/[^/\s]+\/s\/[A-Za-z0-9]+/i;
const avWait = new Map(); let avSeq = 0;

function avCall(op, arg) {
  return new Promise(ok => {
    const rid = Date.now() + '.' + ++avSeq, t = setTimeout(() => done({ ok: false, why: 'extension timed out' }), 90000);
    const done = r => { clearTimeout(t); avWait.delete(rid); ok(r || { ok: false, why: 'no answer' }); };
    avWait.set(rid, done);
    window.postMessage({ av: 'req', rid, op, arg }, '*');
  });
}
window.addEventListener('message', e => {
  if (e.source !== window || !e.data) return;
  if (e.data.av === 'res') avWait.get(e.data.rid)?.(e.data.res);
  else if (e.data.av === 'queued') avDrain();
});

const AV_PRIVATE = ['likes', 'saved', 'clicked', 'visited', 'hidden', 'author_is_blocked', 'user_reports', 'mod_reports'];
const avScrub = d => { AV_PRIVATE.forEach(k => delete d[k]); return d; };
const avRemoved = p => !!p.removed_by_category || /^\[(removed|deleted)\]$/.test(p.selftext || '');

// Reddit's nested comments + the separately fetched "more" comments -> the tree shape Arctic Shift returns
function avTree(res) {
  const byId = new Map(), root = [];
  const add = (list, n) => {
    if (!n || n.kind !== 't1' || byId.has(n.data.id)) return;
    const d = avScrub({ ...n.data }), kids = d.replies?.data?.children || [], out = { kind: 't1', data: d };
    d.replies = { kind: 'Listing', data: { children: [] } };
    byId.set(d.id, out); list.push(out);
    kids.forEach(k => add(d.replies.data.children, k));
  };
  res.comments.forEach(n => add(root, n));
  let left = res.extra || [], n = -1;
  while (left.length && left.length !== n) {   // until nothing more finds its parent
    n = left.length;
    left = left.filter(x => {
      const pid = String(x.data.parent_id || ''), par = byId.get(pid.slice(3));
      if (pid.startsWith('t1_') && !par) return true;
      add(par ? par.data.replies.data.children : root, x); return false;
    });
  }
  return root;
}

// One rule set for pasted links and the extension button. null = neither source has the post.
async function resolveThread(id, res) {
  const ok = !!(res && res.ok), mine = () => ({ post: avScrub({ ...res.post }), comments: avTree(res), src: 'reddit' });
  if (ok && !avRemoved(res.post)) { if (res.missing) dbg('Reddit comments not loaded:', res.missing); return mine(); }
  dbg('Falling back to Arctic Shift:', ok ? 'removed on Reddit' : res && res.why);
  let post = null, comments = null;
  try { post = (await getJSON(`${AS}posts/ids?ids=${id}`, 2))[0]; } catch (e) { dbg(e); }
  if (!post) return ok ? mine() : null;
  try { comments = await getJSON(`${AS}comments/tree?link_id=t3_${id}&limit=9999`, 2); } catch (e) { dbg(e); }
  return { post, comments: comments || (ok ? avTree(res) : null), src: 'as' };
}

const avThread = async id => resolveThread(id, await avCall('thread', id));
function avTouched(r) {
  const au = new Set((r.atg || []).filter(e => !e.endsWith('|m'))), own = (t, k) => !au.has(AT_L(t) + '|' + k);
  return !!(r.fav || fl(r).length || hasNote(r) || r.pdate || Object.values(r.idates || {}).some(Boolean) || r.links?.length || r.pins?.length
    || (r.tags || []).some(t => own(t, '*')) || Object.entries(r.itags || {}).some(([k, v]) => v.some(t => own(t, k)))
    || Object.values(r.people || {}).some(a => a?.length));
}
const avHave = id => saved.has(id) || [...saved.values()].some(r => r.post?.merged?.parts.some(p => p.id === id));

// Bookmark whatever the extension has queued. One tab at a time; an item leaves the queue only once written.
let avBusy = false, avAgain = false, avNew = 0, avTimer = 0;
async function avDrain() {
  if (!avOn()) return;
  if (avBusy) { avAgain = true; return; }
  avBusy = true;
  try {
    await navigator.locks.request('av-queue', { ifAvailable: true }, async lock => {
      if (!lock) return;
      await savedReady;
      do {
        avAgain = false;
        const q = await avCall('queue');
        for (const it of q.items || []) {
          try {
            const id = it.id, rec = saved.get(id); let fail = '', added = false;
            if (it.remove) {   // the same removal as the webapp's Bookmark button
              if (!rec) fail = avHave(id) ? 'merged' : '';
              else if (!it.force && avTouched(rec)) fail = 'confirm';
              else if (await setFlags([id], UNBM, null, true) === undefined) continue;
              else if (mode === 'saved') renderSaved();
            } else if (rec && !isBm(rec) && !it.sync) {
              if (!await setFlags([id], { bm: true }, null, true)) continue;
            } else if (!avHave(id)) {
              const t = await resolveThread(id, it.res);
              if (!t) { if (!it.sync) continue; fail = 'gone'; }
              else {
                const c = t.comments ? cleanAll(t.comments) : null;
                if (!await setFlags([id], { bm: true, ...(c ? { cdelN: c.st.del } : {}) }, new Map([[id, t.post]]), true)) continue;
                if (c) await tx(['comments'], 'readwrite', s => s.put({ id, data: c.nodes }));
                idx = null; added = true; avNew++; avLater();
              }
            }
            await avCall('ack', { id, fail, added });
          } catch (e) { dbg(e); }
        }
        if (q.desync) {   // one removal, so one Undo
          const rm = q.desync.filter(id => saved.has(id) && !avTouched(saved.get(id)));
          if (!rm.length || await setFlags(rm, UNBM, null, true) !== undefined) {
            if (mode === 'saved') renderSaved();
            await avCall('desynced', rm);
          }
        }
        if (q.open) {
          try {
            await openPost(q.open.id);
            if (!q.open.view) openTagDlg(q.open.id);   // as if the Tags button was pressed
          } catch (e) { dbg(e); }
        }
      } while (avAgain);
      await avReport();
      avCall('idle');
    });
  } finally { avBusy = false; }
}
function avLater() {   // one redraw and one toast per burst
  clearTimeout(avTimer);
  avTimer = setTimeout(() => { if (mode === 'saved') renderSaved(); toast(`Archived ${avNew} Post${avNew === 1 ? '' : 's'}`); avNew = 0; }, 4000);
}
// tell the extension what is already archived, so its icon can show it
let avSent = null;
async function avReport() {
  if (!avOn()) return;
  await savedReady;
  const bm = [...saved.values()].filter(isBm);
  const data = { ids: bm.flatMap(r => [r.id, ...(r.post?.merged?.parts || []).map(p => p.id)]), touched: bm.filter(avTouched).map(r => r.id) }, key = JSON.stringify(data);
  if (key !== avSent && (await avCall('have', data)).ok) avSent = key;
}
window.addEventListener('load', () => { avDrain(); setInterval(avReport, 5000); });
window.addEventListener('focus', avDrain);

// Settings > Extensions, added only when the extension is installed. Changes apply at once (Cancel does not undo them).
function avSettings() {
  const tabs = $('#setdlg .stabs'); if (!avOn() || !tabs) return;
  tabs.insertAdjacentHTML('beforeend', '<button type="button" class="sec" data-tab="x">Extensions</button>');
  $('#setdlg .spanes').insertAdjacentHTML('beforeend', `<div class="spane fmw" data-pane="x">
    <div class="shead">Saving</div>
    <button type="button" class="sec wide" data-av="sync" title="Bulk fetching can get a Reddit account rate limited or flagged"></button>
    <button type="button" class="sec wide" data-av="autoOpen"></button>
    <div class="shead">Tools</div>
    <button type="button" class="sec wide" data-av="now">Sync Saves Now</button>
    <button type="button" class="sec wide" data-av="desync" title="Removes posts added by sync that you have not edited">Desync Reddit Saves</button>
    <button type="button" class="sec wide" data-av="test">Test Reddit Connection</button>
    <button type="button" class="sec wide" data-av="reset">Reset Sync History</button>
    <div class="shead">Status</div>
    <div class="meta" id="avmsg"></div><div class="meta" id="avstat" style="white-space:pre-line"></div></div>`);
  const pane = $('#setdlg [data-pane="x"]'), btn = k => pane.querySelector(`[data-av="${k}"]`), labels = { sync: 'Auto-Sync Saved Posts on Reddit', autoOpen: 'Open Webapp in Background' };
  let state = {}, armed = '';
  const refresh = async () => {
    const r = await avCall('status'); state = r;
    for (const k in labels) { btn(k).textContent = `${labels[k]}: ${r[k] ? 'On' : 'Off'}`; btn(k).classList.toggle('on', !!r[k]); }
    $('#avstat').textContent = r.note || 'Reload the Extension, Then Refresh This Page';
  };
  pane.addEventListener('click', async e => {
    const k = e.target.closest('[data-av]')?.dataset.av; if (!k) return;
    const say = t => { $('#avmsg').textContent = t; };
    const warn = { reset: 'Press Again to Reset. Posts You Removed Could Be Added Again.', desync: 'Press Again to Desync. Unedited Synced Posts Will Be Removed and Auto-Sync Turned Off.' };
    if (warn[k] && armed !== k) { armed = k; return say(warn[k]); }
    armed = ''; say(k === 'test' ? 'Testing…' : '');
    const r = await avCall(k, k in labels ? !state[k] : undefined);
    if (k === 'test') say(r.ok ? r.note : 'Not Working: ' + r.why);
    else if (k === 'now') say(state.sync ? 'Syncing…' : 'Turn On Auto-Sync First');
    else if (k === 'reset') say('Sync History Cleared');
    else if (k === 'desync') say(r.note);
    refresh();
  });
  refresh(); setInterval(() => { if ($('#setdlg').open && pane.classList.contains('on')) refresh(); }, 2000);
  tabs.lastElementChild.addEventListener('click', refresh);
}
window.addEventListener('load', avSettings);

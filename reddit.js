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
        for (const it of (await avCall('queue')).items || []) {
          try {
            const id = it.id; let fail = false;
            if (!avHave(id)) {
              const t = await resolveThread(id, it.res);
              if (!t) { if (!it.sync) continue; fail = true; }
              else {
                const c = t.comments ? cleanAll(t.comments) : null;
                if (!await setFlags([id], { bm: true, ...(c ? { cdelN: c.st.del } : {}) }, new Map([[id, t.post]]), true)) continue;
                if (c) await tx(['comments'], 'readwrite', s => s.put({ id, data: c.nodes }));
                idx = null; avNew++; avLater();
              }
            }
            await avCall('ack', { id, fail });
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
  avTimer = setTimeout(() => { if (mode === 'saved') renderSaved(); toast(`Archived ${avNew} post${avNew === 1 ? '' : 's'}`); avNew = 0; }, 4000);
}
// tell the extension what is already archived, so its icon can show it
let avSent = null;
async function avReport() {
  if (!avOn()) return;
  await savedReady;
  const ids = [...saved.values()].flatMap(r => [r.id, ...(r.post?.merged?.parts || []).map(p => p.id)]), key = ids.join();
  if (key !== avSent && (await avCall('have', ids)).ok) avSent = key;
}
window.addEventListener('load', () => { avDrain(); setInterval(avReport, 5000); });
window.addEventListener('focus', avDrain);

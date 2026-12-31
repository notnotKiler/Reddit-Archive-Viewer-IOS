/* ---------- save file format 3: reading (both apps). Exact copies are stored once: a "~" number on a post or comment
   records which fields were left out, so loading puts back exactly those and no others. Files are gzipped JSON. */
const SF = (() => {
  const DP = [['name', p => p.id && 't3_' + p.id], ['ups', p => p.score], ['created', p => p.created_utc], ['subreddit_name_prefixed', p => p.subreddit && 'r/' + p.subreddit]];
  // order matters: subreddit is rebuilt before the prefixed name that is made from it
  const DC = [['name', d => d.id && 't1_' + d.id], ['ups', d => d.score], ['created', d => d.created_utc],
    ['subreddit', (d, p) => p && p.subreddit], ['subreddit_id', (d, p) => p && p.subreddit_id], ['subreddit_name_prefixed', d => d.subreddit && 'r/' + d.subreddit],
    ['parent_id', (d, p, par) => par ? 't1_' + par : d.link_id], ['permalink', (d, p) => p && p.permalink && d.id && p.permalink + d.id + '/'],
    ['link_title', (d, p) => p && p.title], ['link_url', (d, p) => p && p.url], ['link_permalink', (d, p) => p && p.permalink && 'https://www.reddit.com' + p.permalink], ['link_author', (d, p) => p && p.author]];
  const isObj = v => !!v && typeof v === 'object';
  const kids = d => d && d.replies && d.replies.data && d.replies.data.children;
  const withKids = (d, c) => ({ ...d, replies: { ...d.replies, data: { ...d.replies.data, children: c } } });
  const postOf = (map, d) => map.get(String(d.link_id || '').replace(/^t3_/, ''));
  const variants = (p, fn) => !(p.preview && Array.isArray(p.preview.images)) ? p : { ...p, preview: { ...p.preview, images: p.preview.images.map(im => im && im.variants ? { ...im, variants: fn(im.variants) } : im) } };

  function unpackPost(p) {
    if (!isObj(p)) return p;
    let r = { ...p }; const m = r['~'] || 0; delete r['~'];
    DP.forEach(([k, f], i) => { if (m & 1 << i) r[k] = f(r); });
    if (r.secure_media === '=media') r.secure_media = JSON.parse(JSON.stringify(r.media));
    return variants(r, v => v.nsfw === '=obfuscated' ? { ...v, nsfw: JSON.parse(JSON.stringify(v.obfuscated)) } : v);
  }
  function unpackNodes(nodes, map, par) {
    return (nodes || []).map(n => {
      if (!n || !n.data || n.kind === 'more' || n.kind === 'mpart') return n;
      let d = { ...n.data }; const m = d['~'] || 0, p = postOf(map, d); delete d['~'];
      DC.forEach(([k, f], i) => { if (m & 1 << i) d[k] = f(d, p, par); });
      if (kids(d)) d = withKids(d, unpackNodes(kids(d), map, d.id));
      return { ...n, data: d };
    });
  }
  const partsOf = r => r && r.post && r.post.merged && r.post.merged.parts;
  const ownMap = q => new Map(q.post && q.post.id ? [[q.post.id, q.post]] : []);
  const allPosts = recs => { const m = new Map(); recs.forEach(r => (partsOf(r) ? partsOf(r).map(q => q.post) : [r && r.post]).forEach(p => { if (p && p.id) m.set(p.id, p); })); return m; };
  function mapRecord(r, postFn, nodeFn) {
    if (!r || !r.post) return r;
    const post = postFn(r.post);
    if (partsOf(r)) post.merged = { ...post.merged, parts: partsOf(r).map(q => { const o = { ...q }; if (q.post) o.post = postFn(q.post); if (Array.isArray(q.comments)) o.comments = nodeFn(q.comments, q); return o; }) };
    return { ...r, post };
  }
  const unpackRecord = r => mapRecord(r, unpackPost, (c, q) => unpackNodes(c, ownMap({ post: unpackPost(q.post) })));

  function check(f) { if (!f || !f.format || f.format.name !== 'av-save' || f.format.version !== 3) throw new Error(f && f.version <= 2 && f.posts ? 'This save is in the old format. Convert it first.' : 'This is not a save file this version can read.'); }
  function unpack(f) {
    check(f);
    const posts = (f.posts || []).map(unpackRecord), map = allPosts(posts), byId = new Map(posts.map(r => [r.id, r]));
    const comments = (f.comments || []).map(e => {
      const parts = partsOf(byId.get(e.id));
      return { ...e, data: (e.data || []).map(n => {
        if (!n || n.kind !== '@') return unpackNodes([n], map)[0];
        const q = parts && parts.find(x => x.id === n.p), c = q && q.comments && q.comments[n.i];
        if (!c) throw new Error('The save file is damaged (a merged comment is missing).');
        return JSON.parse(JSON.stringify(c));
      }) };
    });
    const out = { exportedAt: f.exportedAt, posts, comments };
    if (f.meta) out.meta = f.meta;
    return out;
  }
  const head = /^\uFEFF?\s*\{\s*"format"\s*:\s*\{\s*"name"\s*:\s*"av-save"\s*,\s*"version"\s*:\s*3\s*\}/;
  async function isGz(file) { const b = new Uint8Array(await file.slice(0, 2).arrayBuffer()); return b[0] === 31 && b[1] === 139; }
  async function stream(file, seen) {   // the file as plain bytes, unzipping when needed; seen(n) reports bytes read from the file
    let src = file.stream(), n = 0;
    if (seen) src = src.pipeThrough(new TransformStream({ transform(c, out) { seen(n += c.byteLength); out.enqueue(c); } }));
    if (!await isGz(file)) return src;
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open compressed saves (iPhone needs iOS 16.4 or newer).');
    return src.pipeThrough(new DecompressionStream('gzip'));
  }
  const text = async file => { const s = await stream(file); try { return await new Response(s).text(); } catch (e) { throw new Error('That save is damaged or cut off.'); } };
  return { unpack, unpackRecord, check, head, stream, text, shared: { DP, DC, isObj, kids, withKids, postOf, variants, partsOf, ownMap, mapRecord, allPosts } };
})();

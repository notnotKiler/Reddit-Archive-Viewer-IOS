/* ---------- save file format 3: writing (desktop only) ---------- */
Object.assign(SF, (() => {
  const { DP, DC, isObj, kids, withKids, postOf, variants, partsOf, ownMap, mapRecord, allPosts } = SF.shared;
  const words = s => s.split(' ');
  const GONE = words('approved_at_utc approved_by banned_at_utc banned_by mod_note mod_reason_by mod_reason_title mod_reports num_reports user_reports report_reasons removal_reason can_mod_post author_is_blocked '
    + 'all_awardings awarders gildings gilded top_awarded_type total_awards_received treatment_tags '
    + 'author_flair_background_color author_flair_css_class author_flair_richtext author_flair_template_id author_flair_text author_flair_text_color author_flair_type author_patreon_flair '
    + 'profile_img profile_over_18 author_fullname author_premium author_created_utc author_cakeday retrieved_on');
  const GONE_C = new Set([...GONE, ...words('likes saved downs score_hidden collapsed collapsed_because_crowd_control collapsed_reason collapsed_reason_code unrepliable_reason send_replies no_follow can_gild archived locked comment_type editable quarantine quarantined over_18 num_comments subreddit_type depth nest_level associated_award body_sha1')]);
  const GONE_P = new Set([...GONE, ...words('removed_by likes saved clicked visited hidden downs can_gild send_replies no_follow archived locked hide_score contest_mode media_only quarantine suggested_sort allow_live_comments is_crosspostable is_robot_indexable discussion_type content_categories category view_count pinned stickied websocket_url '
    + 'pwls wls whitelist_status parent_whitelist_status is_created_from_ads_ui subreddit_subscribers outbound_link call_to_action location_lat location_long location_name retrieved_utc')]);
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(n => [n, x[n]])) : x);
  const without = (o, gone) => { const r = {}; for (const k in o) if (has(o, k) && !gone.has(k)) r[k] = o[k]; return r; };
  function packPost(p) {
    if (!isObj(p)) return p;
    if (has(p, '~')) throw new Error('unexpected "~" field in a post');
    let r = without(p, GONE_P), m = 0;
    DP.forEach(([k, f], i) => { if (has(r, k) && r[k] !== undefined && r[k] === f(r)) m |= 1 << i; });
    DP.forEach(([k], i) => { if (m & 1 << i) delete r[k]; });
    if (m) r['~'] = m;
    if (isObj(r.secure_media) && canon(r.secure_media) === canon(r.media)) r.secure_media = '=media';
    return variants(r, v => isObj(v.nsfw) && canon(v.nsfw) === canon(v.obfuscated) ? { ...v, nsfw: '=obfuscated' } : v);
  }
  function packNodes(nodes, map, par) {
    return (nodes || []).map(n => {
      if (!n || n.kind !== 't1' && n.kind !== undefined || !n.data) return n;
      const src = n.data; if (has(src, '~')) throw new Error('unexpected "~" field in a comment');
      const p = postOf(map, src); let d = without(src, GONE_C), m = 0;
      DC.forEach(([k, f], i) => { if (has(d, k) && d[k] !== undefined && d[k] === f(src, p, par)) m |= 1 << i; });
      DC.forEach(([k], i) => { if (m & 1 << i) delete d[k]; });
      if (m) d['~'] = m;
      if (kids(src)) d = withKids(d, packNodes(kids(src), map, src.id));
      return { ...n, data: d };
    });
  }
  const packRecord = r => mapRecord(r, packPost, (c, q) => packNodes(c, ownMap(q)));
  function pack(j) {
    const recs = j.posts || [], map = allPosts(recs), byId = new Map(recs.map(r => [r.id, r]));
    const comments = (j.comments || []).map(e => {
      const parts = partsOf(byId.get(e.id)); let pool = null;   // a merged post's comment list repeats its parts' comments: point at them
      const data = (e.data || []).map(n => {
        if (n && n.kind === 'mpart') { const q = parts && parts.find(x => x.id === n.data.id); pool = q && Array.isArray(q.comments) ? { id: q.id, keys: q.comments.map(canon) } : null; return n; }
        if (pool) { const i = pool.keys.indexOf(canon(n)); if (i >= 0) return { kind: '@', p: pool.id, i }; }
        return packNodes([n], map)[0];
      });
      return { ...e, data };
    });
    const out = { format: { name: 'av-save', version: 3 }, exportedAt: j.exportedAt, posts: recs.map(packRecord), comments };
    if (j.meta) out.meta = j.meta;
    return out;
  }
  async function blob(obj) {   // the packed save as a gzip file, or plain JSON if the browser cannot compress
    const plain = new Blob([JSON.stringify(obj)], { type: 'application/json' });
    if (typeof CompressionStream === 'undefined') return { data: plain, ext: '.json' };
    return { data: new Blob([await new Response(plain.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()], { type: 'application/gzip' }), ext: '.json.gz' };
  }
  return { pack, blob };
})());

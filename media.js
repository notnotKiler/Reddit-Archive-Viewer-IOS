/* Archive Viewer: finding the pictures and videos in a saved post (both apps) */
const EXT = {'image/jpg':'jpg','image/jpeg':'jpg','image/png':'png','image/gif':'gif','image/webp':'webp'};
const IMGURL = /\.(jpe?g|png|gif|webp)(\?.*)?$|^https?:\/\/(i\.redd\.it|i\.imgur\.com)\//i;
const rgIdOf = p => { const m = /redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i.exec(p.url_overridden_by_dest || p.url || ''); return m ? m[1].toLowerCase() : ''; };
const rgId = p => { const s = [p.url_overridden_by_dest, p.url, p.media && p.media.oembed && p.media.oembed.html, p.secure_media && p.secure_media.oembed && p.secure_media.oembed.html, p.crosspost_parent_list && p.crosspost_parent_list[0] && p.crosspost_parent_list[0].url].filter(Boolean).join(' '); const m = /redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i.exec(s); return m ? m[1].toLowerCase() : ''; };
function getImagesRaw(p, depth = 0) {
  if (p.merged) return mergedRaw(p);
  const out = [], add = (u, f, w, h) => { if (u && !out.some(o => o.u === u)) out.push({ u, f, w, h }); };
  const mm = p.media_metadata, cap = {}; (p.gallery_data?.items || []).forEach(i => { if (i && i.caption) cap[i.media_id] = i.caption; });   // per-image captions the poster typed
  if (mm) for (const id of (p.gallery_data?.items?.map(i => i.media_id) || Object.keys(mm))) {
    const m = mm[id]; if (!m || (m.status && m.status !== 'valid')) continue;
    const ext = EXT[m.m], s = dec(m.s && (m.s.u || m.s.gif));
    const ired = ext ? `https://i.redd.it/${id}.${ext}` : '';
    const nb = out.length; if (s) out.push({ u: s, f: ired, o: ired, rc: !!ired, w: m.s?.x, h: m.s?.y }); else add(ired, '', m.s?.x, m.s?.y);
    if (out.length > nb && cap[id]) out[out.length - 1].c = dec(cap[id]);
  }
  const url = (p.url_overridden_by_dest || p.url || '').replace(/(i\.imgur\.com\/[A-Za-z0-9]+)\.gifv(\?.*)?$/i, '$1.gif'), pv = dec(p.preview?.images?.[0]?.source?.url || '');
  const m2 = /^https?:\/\/(?:www\.)?imgur\.com\/(?!a\/|gallery\/)([A-Za-z0-9]{5,8})\/?$/.exec(url);
  const direct = IMGURL.test(url) ? dec(url) : m2 ? `https://i.imgur.com/${m2[1]}.jpg` : '';
  const pw = p.preview?.images?.[0]?.source?.width, ph = p.preview?.images?.[0]?.source?.height;
  const gif = /\.gif(\?.*)?$/i.test(direct), rcu = gif ? dec(p.preview?.images?.[0]?.variants?.gif?.source?.url || '') : pv;   // Reddit's still preview of a gif would not animate
  if (!out.length) {
    if (direct && gif && !rcu) add(direct, pv, pw, ph);
    else if (rcu) out.push(direct ? { u: rcu, f: direct, o: direct, rc: true, w: pw, h: ph } : { u: rcu, w: pw, h: ph });
    else if (direct) add(direct, '', pw, ph);
  }
  if (!out.length && /^https?:\/\//.test(p.thumbnail || '')) add(dec(p.thumbnail));
  if (!out.length && depth < 1 && p.crosspost_parent_list?.[0]) return getImagesRaw(p.crosspost_parent_list[0], 1);
  return out;
}
function mergedRaw(p) {
  const out = [];
  for (const part of p.merged.parts) {
    const rid = rgIdOf(part.post), im = getImagesRaw(part.post);
    if (rid) { const x = im[0] || {}; out.push({ ...x, u: x.u || '', rg: rid, part: part.id, pk: 0 }); }
    else im.forEach((x, k) => out.push({ ...x, part: part.id, pk: k }));
  }
  return out;
}
const rdVid = p => {   // best playable file in the JSON, crossposts included
  const all = [p, ...(p.crosspost_parent_list || [])];
  for (const q of all) { const u = q.media?.reddit_video?.fallback_url || q.secure_media?.reddit_video?.fallback_url || q.preview?.reddit_video_preview?.fallback_url; if (u) return dec(u); }
  for (const q of all) {
    const l = q.url_overridden_by_dest || q.url || ''; if (/\.(mp4|webm)(\?|$)/i.test(l)) return dec(l);
    const mm = Object.values(q.media_metadata || {}), u = q.preview?.images?.[0]?.variants?.mp4?.source?.url || (!q.gallery_data && mm.length === 1 && mm[0]?.s?.mp4); if (u) return dec(u);
  }
  return '';
};

import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import { createHash } from "crypto";

const SITE = "https://auass.com/", WP = SITE + "wp-json/wp/v2", UA = { "User-Agent": "Mozilla/5.0" };
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
const h16 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 16);
const fullSize = (u) => u.replace(/-\d+x\d+(?=\.(png|jpe?g|webp|gif)(\?|$))/i, "");
const norm = (u) => { try { return fullSize(new URL(u, SITE).href.split("#")[0].replace(/^http:\/\//i, "https://")); } catch { return u; } };

async function listFolder(folder) {
  const names = new Set();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.storage.from("content").list(folder, { limit: 1000, offset });
    if (error || !data) break;
    data.forEach((o) => names.add(o.name));
    if (data.length < 1000) break;
  }
  return names;
}
const gallery = await listFolder("gallery"), inline = await listFolder("wp/inline");
console.log(`in storage: ${gallery.size} gallery photos, ${inline.size} inline images`);

const rows = [];
for (let p = 1; ; p++) {
  const r = await fetch(`${WP}/media?media_type=image&per_page=100&page=${p}&_fields=id,date_gmt,post,source_url,media_details`, { headers: UA });
  if (!r.ok) break;
  const d = await r.json();
  for (const m of d) rows.push({ id: m.id, month: m.date_gmt.slice(0, 7), post: m.post, url: m.source_url, w: m.media_details?.width || 0, h: m.media_details?.height || 0, size: m.media_details?.filesize || 0 });
  const tp = +r.headers.get("x-wp-totalpages") || 1;
  process.stdout.write(`\rread ${rows.length} library images (page ${p}/${tp})  `);
  if (p >= tp) break;
}
console.log();

const parents = [...new Set(rows.filter((m) => m.post > 0).map((m) => m.post))];
const postIds = new Set(), titles = {};
for (let i = 0; i < parents.length; i += 50) {
  const r = await fetch(`${WP}/posts?include=${parents.slice(i, i + 50).join(",")}&per_page=50&_fields=id,title`, { headers: UA });
  if (r.ok) for (const p of await r.json()) { postIds.add(p.id); titles[p.id] = p.title.rendered.replace(/<[^>]+>/g, "").replace(/&#\d+;|&amp;/g, " ").trim().slice(0, 50); }
}

const by = {}, groups = {};
let unknown = 0;
for (const m of rows) {
  const y = (by[m.month.slice(0, 4)] ||= { total: 0, moved: 0, small: 0, page: 0, missing: 0, mb: 0 });
  y.total++;
  if (gallery.has(m.id + ".webp") || inline.has(h16(norm(m.url)) + ".webp")) { y.moved++; continue; }
  if (m.w < 600 || m.h < 400 || /logo|icon|avatar|emoji|cropped-/i.test(m.url)) { y.small++; continue; }
  if (m.post > 0 && !postIds.has(m.post)) { y.page++; continue; }
  y.missing++;
  if (m.size) y.mb += m.size / 1048576; else unknown++;
  const k = m.post > 0 ? "post " + m.post : "unattached " + m.month;
  groups[k] = (groups[k] || 0) + 1;
}
console.log("\nyear  total  moved  small/logo  page-decor  MISSING  missing-MB(originals)");
let T = { total: 0, moved: 0, small: 0, page: 0, missing: 0, mb: 0 };
for (const [yr, y] of Object.entries(by).sort()) {
  console.log(yr, String(y.total).padStart(6), String(y.moved).padStart(6), String(y.small).padStart(10), String(y.page).padStart(11), String(y.missing).padStart(8), String(Math.round(y.mb)).padStart(10));
  for (const k of Object.keys(T)) T[k] += y[k];
}
console.log("ALL ", String(T.total).padStart(6), String(T.moved).padStart(6), String(T.small).padStart(10), String(T.page).padStart(11), String(T.missing).padStart(8), String(Math.round(T.mb)).padStart(10));
console.log(`(file size unknown for ${unknown} of the missing images)`);
console.log("\n--- 12 groups with the most missing photos ---");
for (const [k, n] of Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, 12))
  console.log(String(n).padStart(5), k, k.startsWith("post ") ? "| " + (titles[k.slice(5)] || "") : "");

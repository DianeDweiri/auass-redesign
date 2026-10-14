import { createClient } from "@supabase/supabase-js";
import ws from "ws";

const WP = "https://auass.com/wp-json/wp/v2";
const UA = { "User-Agent": "Mozilla/5.0" };
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; })
);
const RUN = args.run === true;
const FROM = Number(args.from ?? 2021), TO = Number(args.to ?? 2025);
const MIN = Number(args.min ?? 3), CAP = Number(args.cap ?? 60);
const WIDTH = 1400;

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
   .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
   .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const monthAr = (d) => new Intl.DateTimeFormat("ar-EG-u-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));
const monthEn = (d) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

if (RUN && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local");
  process.exit(1);
}
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
const sharp = (await import("sharp")).default;
console.log(RUN ? "MODE: REAL RUN" : "MODE: DRY RUN (nothing is written)", `| years ${FROM}-${TO} | min ${MIN} | cap ${CAP}`);

async function fetchMedia() {
  const all = [];
  for (let page = 1; ; page++) {
    const u = `${WP}/media?media_type=image&per_page=100&page=${page}&orderby=date&order=desc&after=${FROM}-01-01T00:00:00&before=${TO + 1}-01-01T00:00:00&_fields=id,date_gmt,post,source_url,media_details`;
    const r = await fetch(u, { headers: UA });
    if (!r.ok) break;
    const d = await r.json();
    const tp = Number(r.headers.get("x-wp-totalpages") || 1);
    if (page === 1) console.log("server total:", r.headers.get("x-wp-total"), "| pages:", tp);
    all.push(...d);
    process.stdout.write(`\rfetched ${all.length}`);
    if (page >= tp) break;
  }
  console.log();
  return all;
}

const eligible = (m) => {
  const w = m.media_details?.width, h = m.media_details?.height;
  if (!w || !h || w < 600 || h < 400) return false;
  return !/logo|icon|avatar|emoji|cropped-/i.test(m.source_url);
};

async function postInfo(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50).join(",");
    for (const type of ["posts", "pages"]) {
      const r = await fetch(`${WP}/${type}?include=${chunk}&per_page=50&_fields=id,date_gmt,title`, { headers: UA });
      if (!r.ok) continue;
      for (const p of await r.json())
        if (!out[p.id]) out[p.id] = { title: decode(p.title.rendered.replace(/<[^>]+>/g, "")).trim(), date: p.date_gmt };
    }
  }
  return out;
}

const media = await fetchMedia();
const parentIds = [...new Set(media.filter((m) => m.post > 0).map((m) => m.post))];
const postIds = new Set();
for (let i = 0; i < parentIds.length; i += 50) {
  const r = await fetch(`${WP}/posts?include=${parentIds.slice(i, i + 50).join(",")}&per_page=50&_fields=id`, { headers: UA });
  if (r.ok) for (const p of await r.json()) postIds.add(p.id);
}
// images attached to a "page" (Home Page, Related Sites, ...) are site decoration, not event photos
const pageIds = new Set(parentIds.filter((id) => !postIds.has(id)));
console.log("parent posts:", postIds.size, "| parent pages skipped:", pageIds.size);
const good = media.filter((m) => eligible(m) && !pageIds.has(m.post));
const groups = new Map();
for (const m of good) {
  const key = m.post > 0 ? `p${m.post}` : `m${m.date_gmt.slice(0, 7)}`;
  if (!groups.has(key)) groups.set(key, { key, post: m.post > 0 ? m.post : 0, items: [] });
  groups.get(key).items.push(m);
}
const big = [...groups.values()].filter((g) => g.items.length >= MIN);
const info = await postInfo([...new Set(big.filter((g) => g.post).map((g) => g.post))]);

const albums = big.map((g) => {
  g.items.sort((a, b) => a.date_gmt.localeCompare(b.date_gmt));
  const first = g.items[0].date_gmt + "Z";
  const t = g.post ? info[g.post] : null;
  const named = t && t.title;
  return {
    key: g.key,
    items: g.items,
    created: t?.date ? t.date + "Z" : first,
    title_ar: named ? t.title : `صور — ${monthAr(first)}`,
    title_en: named ? null : `Photos — ${monthEn(first)}`,
  };
}).sort((a, b) => b.created.localeCompare(a.created));

const pick = (items) =>
  items.length <= CAP ? items : Array.from({ length: CAP }, (_, i) => items[Math.round((i * (items.length - 1)) / (CAP - 1))]);

const gotIds = new Set();
for (let from = 0; ; from += 1000) {
  const { data, error } = await sb.from("photos").select("wp_media_id").range(from, from + 999);
  if (error || !data) break;
  data.forEach((r) => gotIds.add(Number(r.wp_media_id)));
  if (data.length < 1000) break;
}
const newPlanned = albums.reduce((n, a) => n + pick(a.items).filter((m) => !gotIds.has(m.id)).length, 0);
console.log("new photos to add: " + newPlanned + " (up to ~" + Math.round(newPlanned * 0.15) + " MB) | already stored: " + gotIds.size);
const planned = albums.reduce((n, a) => n + pick(a.items).length, 0);
console.log(`images found: ${media.length} | after filtering: ${good.length} | albums (>=${MIN} photos): ${albums.length} | photos to import: ${planned} (~${Math.round(planned * 0.15)} MB)`);
const buckets = { "3-5": 0, "6-20": 0, "21-60": 0, "61+": 0 };
for (const a of albums) buckets[a.items.length <= 5 ? "3-5" : a.items.length <= 20 ? "6-20" : a.items.length <= 60 ? "21-60" : "61+"]++;
console.log("album sizes:", JSON.stringify(buckets));
console.log("by parent post:", albums.filter((a) => a.key[0] === "p").length, "| by month:", albums.filter((a) => a.key[0] === "m").length);

if (!RUN) {
  console.log("\n--- 12 NEWEST ALBUMS ---");
  for (const a of albums.slice(0, 12)) console.log(a.created.slice(0, 10), "|", String(a.items.length).padStart(3), "photos |", a.title_ar.slice(0, 60));
  process.exit(0);
}

await sb.storage.createBucket("content", { public: true });
const { data: ex } = await sb.from("albums").select("id,wp_key,photo_count");
const have = new Map((ex ?? []).map((r) => [r.wp_key, r]));

async function upload(m) {
  try {
    const r = await fetch(m.source_url, { headers: UA, signal: AbortSignal.timeout(30000) });
    if (!r.ok) return null;
    let buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 5000) return null;
    buf = await sharp(buf).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    const path = `gallery/${m.id}.webp`;
    const { error } = await sb.storage.from("content").upload(path, buf, { contentType: "image/webp", upsert: true });
    if (error) return null;
    return { id: m.id, url: sb.storage.from("content").getPublicUrl(path).data.publicUrl };
  } catch { return null; }
}

let done = 0, skipped = 0, failed = 0;
for (const [i, a] of albums.entries()) {
  const prev = have.get(a.key);
  let items = pick(a.items);
  if (prev) items = items.filter((m) => !gotIds.has(m.id));
  if (prev && !items.length) { skipped++; continue; }
  const ok = [];
  for (let j = 0; j < items.length; j += 4) {
    const res = await Promise.all(items.slice(j, j + 4).map(upload));
    ok.push(...res.filter(Boolean));
  }
  if (prev) {
    if (!ok.length) { failed++; continue; }
    const { error: e3 } = await sb.from("photos").insert(ok.map((p) => ({ album_id: prev.id, wp_media_id: p.id, url: p.url })));
    if (e3) { failed++; console.log("\n  top-up failed: " + e3.message); continue; }
    await sb.from("albums").update({ photo_count: prev.photo_count + ok.length }).eq("id", prev.id);
    done++;
    continue;
  }
  if (ok.length < MIN) { failed++; console.log(`\n  skipped "${a.title_ar.slice(0, 40)}": only ${ok.length} images copied`); continue; }
  const { data: row, error } = await sb.from("albums")
    .insert({ wp_key: a.key, title_ar: a.title_ar, title_en: a.title_en, cover_url: ok[0].url, photo_count: ok.length, created_at: a.created })
    .select("id").single();
  if (error) { failed++; console.log("\n  album insert failed:", error.message); continue; }
  const { error: e2 } = await sb.from("photos").insert(ok.map((p) => ({ album_id: row.id, wp_media_id: p.id, url: p.url })));
  if (e2) { failed++; console.log("\n  photos insert failed:", e2.message); await sb.from("albums").delete().eq("id", row.id); continue; }
  done++;
  process.stdout.write(`\r  album ${i + 1}/${albums.length} | imported ${done} | skipped ${skipped} | failed ${failed}   `);
}
console.log(`\nDone. imported ${done}, already there ${skipped}, failed ${failed}`);

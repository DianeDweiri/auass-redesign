import { createClient } from "@supabase/supabase-js";
import ws from "ws";

const WP = "https://auass.com/wp-json/wp/v2";
const UA = { "User-Agent": "Mozilla/5.0" };
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; })
);
const RUN = args.run === true;
const LIMIT = { news: Number(args.news ?? 200), articles: Number(args.articles ?? 1000), activities: Number(args.activities ?? 1000) };
const CATS = {
  articles: [40, 281, 333, 285, 336],
  activities: [35, 339],
  news: [43, 85, 279, 324, 15],
};
const SKIP = new Set([301, 303]); // ads
const TABLE = { news: "news", articles: "articles", activities: "events" };

function classify(cats) {
  if (cats.some((c) => SKIP.has(c))) return null;
  for (const g of ["articles", "activities", "news"]) if (cats.some((c) => CATS[g].includes(c))) return g;
  return null;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", laquo: "«", raquo: "»", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
   .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
   .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);

// WordPress HTML -> the plain format the site's RichText understands
function toText(html) {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/<iframe[^>]+src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (_, u) =>
      "\n\n" + u.replace(/^\/\//, "https://").replace("youtube.com/embed/", "youtube.com/watch?v=").replace("youtube-nocookie.com/embed/", "youtube.com/watch?v=") + "\n\n")
    .replace(/<img[^>]*>/gi, "")
    .replace(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
      const text = inner.replace(/<[^>]+>/g, "").replace(/\*\*/g, "").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim();
      const url = decode(href).trim();
      if (!text || !/^(https?:\/\/|mailto:)/i.test(url)) return text;
      if (text === url) return url;
      return `[${text}](${url.replace(/\s/g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29")})`;
    })
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, t) => {
      const x = t.replace(/<[^>]+>/g, "").trim();
      return x ? (/\]\(/.test(x) ? `\n\n${x}\n\n` : `\n\n**${x.replace(/\*\*/g, "")}**\n\n`) : "";
    })
    .replace(/<(strong|b)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (_, __, ___, t) => {
      const x = t.replace(/<[^>]+>/g, "").trim();
      return x ? (/\]\(/.test(x) ? x : `**${x.replace(/\*\*/g, "")}**`) : "";
    })
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/li>/gi, "")
    .replace(/<\/?(ul|ol)[^>]*>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|blockquote|table|tr|figure)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");
  s = decode(s)
    .replace(/[ \t\u00a0]+/g, " ")
    .split("\n").map((l) => l.trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return s;
}

const fullSize = (u) => u.replace(/-\d+x\d+(?=\.(png|jpe?g|webp|gif)(\?|$))/i, "");
function pickImage(p) {
  const m = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  if (m) return m;
  for (const x of p.content.rendered.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    const u = x[1];
    if (/\/wp-content\/uploads\//.test(u) && !/emoji|logo|icon|avatar/i.test(u)) return fullSize(u);
  }
  return null;
}
const titleOf = (p) => decode(p.title.rendered.replace(/<[^>]+>/g, "")).trim() || "(بدون عنوان)";

async function fetchGroup(g) {
  const out = [];
  for (let page = 1; out.length < LIMIT[g]; page++) {
    const u = `${WP}/posts?categories=${CATS[g].join(",")}&per_page=100&page=${page}&orderby=date&order=desc&_embed=wp:featuredmedia&_fields=id,date_gmt,title,content,categories,_embedded`;
    const r = await fetch(u, { headers: UA });
    if (!r.ok) break;
    const d = await r.json();
    const tp = Number(r.headers.get("x-wp-totalpages") || 1);
    if (page === 1) console.log("server total:", r.headers.get("x-wp-total"), "| pages:", tp);
    for (const p of d) if (classify(p.categories) === g && out.length < LIMIT[g]) out.push(p);
    if (page >= tp) break;
  }
  return out;
}

if (RUN && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local. Add it first, then run again.");
  process.exit(1);
}
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
let sharp = null;
try { sharp = (await import("sharp")).default; } catch {}
console.log(RUN ? "MODE: REAL RUN" : "MODE: DRY RUN (nothing is written)", "| sharp:", sharp ? "yes" : "no (images keep original size)");
if (RUN) await sb.storage.createBucket("content", { public: true });

async function existingIds(table) {
  const ids = new Set();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select("wp_id").not("wp_id", "is", null).range(from, from + 999);
    if (error) { console.log(`! cannot read ${table}.wp_id: ${error.message}\n  Run the ALTER TABLE SQL (step 1) first.`); process.exit(1); }
    data.forEach((r) => ids.add(Number(r.wp_id)));
    if (data.length < 1000) break;
  }
  return ids;
}

const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
async function uploadImage(url, id) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) });
  if (!r.ok) return null;
  let buf = Buffer.from(await r.arrayBuffer());
  let type = (r.headers.get("content-type") || "").split(";")[0];
  if (!EXT[type] || buf.length < 2000 || buf.length > 25e6) return null;
  let ext = EXT[type];
  if (sharp && type !== "image/gif") {
    buf = await sharp(buf).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    type = "image/webp"; ext = "webp";
  }
  const path = `wp/${id}.${ext}`;
  const { error } = await sb.storage.from("content").upload(path, buf, { contentType: type, upsert: true });
  if (error) return null;
  return sb.storage.from("content").getPublicUrl(path).data.publicUrl;
}

function buildRow(g, p, image) {
  const date = p.date_gmt ? p.date_gmt + "Z" : undefined;
  const base = { wp_id: p.id, title_ar: titleOf(p), title_en: "", content_ar: toText(p.content.rendered), content_en: "", image_url: image, created_at: date };
  if (g === "articles") return { ...base, published: true };
  if (g === "activities") return { ...base, type: "activity", event_date: date ? date.slice(0, 10) : null, summary_ar: null, summary_en: null };
  return base;
}

for (const g of ["news", "articles", "activities"]) {
  const posts = await fetchGroup(g);
  const have = await existingIds(TABLE[g]);
  const fresh = posts.filter((p) => !have.has(p.id));
  console.log(`\n== ${g}: fetched ${posts.length}, already imported ${posts.length - fresh.length}, to import ${fresh.length}`);

  if (!RUN) {
    console.log(`   with an image: ${fresh.filter((p) => pickImage(p)).length}/${fresh.length}`);
    for (const p of fresh.slice(0, 5)) console.log("  ", (p.date_gmt || "").slice(0, 10), "|", titleOf(p).slice(0, 60), "| text", toText(p.content.rendered).length, "chars");
    if (g === "news") {
      const s = fresh.find((p) => toText(p.content.rendered).length > 400);
      if (s) console.log("\n--- SAMPLE CONVERTED TEXT ---\n" + toText(s.content.rendered).slice(0, 600) + "\n-----------------------------");
    }
    continue;
  }

  let ok = 0, failed = 0, noImg = 0;
  for (let i = 0; i < fresh.length; i += 4) {
    const rows = await Promise.all(fresh.slice(i, i + 4).map(async (p) => {
      const src = pickImage(p);
      let img = null;
      if (src) { try { img = await uploadImage(src, p.id); } catch {} if (!img) noImg++; }
      return buildRow(g, p, img);
    }));
    const { error } = await sb.from(TABLE[g]).insert(rows);
    if (error) { failed += rows.length; console.log("\n  insert failed:", error.message); } else ok += rows.length;
    process.stdout.write(`\r   ${Math.min(i + 4, fresh.length)}/${fresh.length}`);
  }
  console.log(`\n   inserted ${ok}, failed ${failed}, images that could not be copied ${noImg}`);
}
console.log("\nDone.");

import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import sharp from "sharp";

const WP = "https://auass.com/wp-json/wp/v2";
const UA = { "User-Agent": "Mozilla/5.0" };
const RUN = process.argv.includes("--run");
const MAX_PDF = 45 * 1024 * 1024; // Supabase free tier rejects files over ~50 MB

// The Union's own / openly shared items only. Commercial magazines and third-party papers are skipped on purpose.
const WANT = /ramadan crescent|international astronomical union and the arab world|status of research in the history|regional office of astronomy|heliophysical|astronomy and space sciences in jordan|role of astronomy and space sciences|rcsste/i;

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘" };
const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
   .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
   .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);

if (RUN && !process.env.SUPABASE_SERVICE_ROLE_KEY) { console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local"); process.exit(1); }
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
console.log(RUN ? "MODE: REAL RUN" : "MODE: DRY RUN (nothing is written)");

const r = await fetch(`${WP}/posts?categories=93,73,178,184,89,40&per_page=100&_embed=wp:featuredmedia&_fields=id,date_gmt,title,content,_embedded`, { headers: UA });
const posts = await r.json();
const clean = (p) => decode(p.title.rendered.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const picked = posts.filter((p) => WANT.test(clean(p)));
console.log(`candidate posts: ${posts.length} | matched: ${picked.length} | skipped on purpose: ${posts.length - picked.length}`);

const findPdf = (html) => (decode(html).match(/https?:\/\/[^\s"'<>)]+?\.pdf/i) || [])[0] || null;
const findImage = (p) => {
  const f = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  if (f) return f;
  for (const m of p.content.rendered.matchAll(/<img[^>]+src=["']([^"']+)["']/gi))
    if (/\/wp-content\/uploads\//.test(m[1]) && !/emoji|logo|icon|avatar/i.test(m[1]))
      return m[1].replace(/-\d+x\d+(?=\.(png|jpe?g|webp)(\?|$))/i, "");
  return null;
};

const { data: have, error: he } = await sb.from("publications").select("wp_id").not("wp_id", "is", null);
if (he) { console.log("cannot read publications.wp_id:", he.message, "\nRun the ALTER TABLE SQL first."); process.exit(1); }
const done = new Set((have ?? []).map((x) => Number(x.wp_id)));

if (RUN) await sb.storage.createBucket("content", { public: true });

for (const p of picked) {
  const title = clean(p), pdf = findPdf(p.content.rendered), img = findImage(p);
  const tag = done.has(p.id) ? "already imported" : pdf ? "ok" : "NO PDF FOUND";
  console.log(`${p.date_gmt.slice(0, 10)} | id ${p.id} | pdf: ${pdf ? "yes" : "NO"} | cover: ${img ? "yes" : "no"} | ${tag} | ${title.slice(0, 60)}`);
  if (!RUN || done.has(p.id) || !pdf) continue;

  let fileUrl = pdf;
  try {
    const res = await fetch(pdf, { headers: UA, signal: AbortSignal.timeout(60000) });
    const buf = Buffer.from(await res.arrayBuffer());
    if (res.ok && buf.slice(0, 4).toString() === "%PDF" && buf.length <= MAX_PDF) {
      const { error } = await sb.storage.from("content").upload(`pubs/${p.id}.pdf`, buf, { contentType: "application/pdf", upsert: true });
      if (!error) fileUrl = sb.storage.from("content").getPublicUrl(`pubs/${p.id}.pdf`).data.publicUrl;
    } else console.log("   (kept the original link: file too large or not a PDF)");
  } catch { console.log("   (kept the original link: download failed)"); }

  let cover = null;
  if (img) {
    try {
      const res = await fetch(img, { headers: UA, signal: AbortSignal.timeout(30000) });
      if (res.ok) {
        const buf = await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize({ width: 700, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
        const { error } = await sb.storage.from("content").upload(`pubs/${p.id}.webp`, buf, { contentType: "image/webp", upsert: true });
        if (!error) cover = sb.storage.from("content").getPublicUrl(`pubs/${p.id}.webp`).data.publicUrl;
      }
    } catch {}
  }

  const { error } = await sb.from("publications").insert({
    wp_id: p.id, title_ar: title, title_en: title, cover_image_url: cover, file_url: fileUrl, created_at: p.date_gmt + "Z",
  });
  console.log(error ? "   insert failed: " + error.message : "   imported");
}
console.log("Done.");

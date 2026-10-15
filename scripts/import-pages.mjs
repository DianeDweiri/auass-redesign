import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import sharp from "sharp";
import { createHash } from "crypto";
import { stripInjected } from "./spam.mjs";

const SITE = "https://auass.com/";
const WP = SITE + "wp-json/wp/v2";
const UA = { "User-Agent": "Mozilla/5.0" };
const RUN = process.argv.includes("--run");
const BUCKET = "content";

// old page addresses worth keeping, in the order they appear on the new site
const KEEP = [
  "solar-system", "astronomical-dictionary", "الأقمار-الصناعية", "names-of-arab-stars", "star-clusters",
  "arabic-names-of-star-groups", "lunar-craters-with-arab-and-muslim-names", "bright-asteroids",
  "accurate-timings-program", "علماء-فلك-عرب", "astronomy-apps-for-mobile", "astrotourism",
  "السياحة-الفلكية-وادي-رم", "globe-observer-app",
];

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", laquo: "«", raquo: "»", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
const decode = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
   .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
   .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const h16 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 16);
const attr = (tag, n) => (tag.match(new RegExp("\\s" + n + "=[\"']([^\"']*)[\"']", "i")) || [])[1];
const abs = (u) => { try { return new URL(decode(u).trim(), SITE).href.split("#")[0].replace(/^http:\/\//i, "https://"); } catch { return null; } };
const fullSize = (u) => u.replace(/-\d+x\d+(?=\.(png|jpe?g|webp|gif)(\?|$))/i, "");
const norm = (u) => { const a = abs(u); return a ? fullSize(a) : null; };
const SKIP_IMG = /wp-includes|emoji|gravatar|\/plugins\/|spinner/i;
const OWN = (u) => { try { const h = new URL(u).hostname; return h === "auass.com" || h.endsWith(".auass.com"); } catch { return false; } };
const imgName = (k) => h16(k) + ".webp";
function imgSrc(tag) {
  for (const n of ["data-lazy-src", "data-src", "src"]) {
    const v = attr(tag, n);
    if (v && !v.startsWith("data:")) {
      const a = abs(v);
      if (a && a.startsWith("https://") && !SKIP_IMG.test(a) && OWN(a)) return a;
    }
  }
  return null;
}
const keyOf = (link) => { try { let p = new URL(link).pathname; try { p = decodeURIComponent(p); } catch {} return p.replace(/^\/+|\/+$/g, ""); } catch { return ""; } };

if (RUN && !process.env.SUPABASE_SERVICE_ROLE_KEY) { console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local"); process.exit(1); }
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
const pubUrl = (path) => sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
console.log(RUN ? "MODE: REAL RUN" : "MODE: DRY RUN (nothing is written)");

// 1) read the pages
async function getJson(url, tries = 4) {
  let last = "";
  for (let t = 1; t <= tries; t++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(90000) });
      const text = await r.text();
      if (!r.ok) { last = `HTTP ${r.status}: ` + text.slice(0, 120).replace(/\s+/g, " "); }
      else {
        const i = text.search(/[\[{]/);
        try { return { json: JSON.parse(i > 0 ? text.slice(i) : text), pages: +r.headers.get("x-wp-totalpages") || 1 }; }
        catch { last = "not JSON: " + text.slice(0, 120).replace(/\s+/g, " "); }
      }
    } catch (e) { last = e.message; }
    await new Promise((res) => setTimeout(res, 1500 * t));
  }
  throw new Error("old site did not return valid JSON for " + url + " (" + last + ")");
}
const all = [];
for (let p = 1; ; p++) {
  const { json, pages: tp } = await getJson(`${WP}/pages?per_page=20&page=${p}&_fields=id,link,title,content`);
  all.push(...json);
  if (p >= tp) break;
}
const pages = KEEP.map((k) => all.find((p) => keyOf(p.link) === k)).filter(Boolean);
for (const k of KEEP) if (!pages.some((p) => keyOf(p.link) === k)) console.log("NOT FOUND on the old site:", k);
for (const p of pages) p.content.rendered = stripInjected(p.content.rendered);

const PDFRE = /\[pdf-embedder[^\]]*?url=(?:&#822[01];|["'])?(https?:\/\/[^\s"'\]]+?\.pdf)[^\]]*\]/gi;
const pdfMap = new Map();
{
  const found = new Set();
  for (const p of pages) for (const m of p.content.rendered.matchAll(PDFRE)) found.add(m[1].replace(/^http:\/\//i, "https://"));
  for (const u of found) {
    const name = h16(u).slice(0, 8) + "-" + ((u.split("/").pop() || "").replace(/\.pdf$/i, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "file") + ".pdf";
    let size = 0;
    try { size = Number((await fetch(u, { method: "HEAD", headers: UA })).headers.get("content-length") || 0); } catch {}
    console.log("PDF found:", u.slice(-50), "|", size ? (size / 1048576).toFixed(1) + " MB" : "size unknown");
    if (!RUN || size > 45 * 1048576) continue;
    try {
      const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(120000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.ok && buf.slice(0, 4).toString() === "%PDF" && buf.length <= 45 * 1048576) {
        const { error } = await sb.storage.from(BUCKET).upload("wp/files/" + name, buf, { contentType: "application/pdf", upsert: true });
        if (!error) pdfMap.set(u, pubUrl("wp/files/" + name));
      }
    } catch {}
  }
}
// 2) images
const imgKeys = new Map();
for (const p of pages)
  for (const m of p.content.rendered.matchAll(/<img\b[^>]*>/gi)) {
    const src = imgSrc(m[0]);
    if (src && !imgKeys.has(norm(src))) imgKeys.set(norm(src), src);
  }
async function listFolder(folder) {
  const names = new Set();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.storage.from(BUCKET).list(folder, { limit: 1000, offset });
    if (error || !data) break;
    data.forEach((o) => names.add(o.name));
    if (data.length < 1000) break;
  }
  return names;
}
const have = await listFolder("wp/inline");
const imgMap = new Map(), toUp = [];
for (const k of imgKeys.keys()) {
  imgMap.set(k, pubUrl("wp/inline/" + imgName(k)));
  if (!have.has(imgName(k))) toUp.push(k);
}

// 3) HTML -> the plain format RichText understands (now including tables)
const shortcodes = [];
function toText(html) {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(PDFRE, (_, u) => { const k = u.replace(/^http:\/\//i, "https://"); return "\n\n[تحميل الملف (PDF)](" + (pdfMap.get(k) || k) + ")\n\n"; })
    .replace(/\[\/?[a-z][a-z0-9_-]*(\s[^\]]*)?\]/gi, (m) => { shortcodes.push(m); return ""; })
    .replace(/<iframe[^>]+src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (_, u) =>
      "\n\n" + u.replace(/^\/\//, "https://").replace("youtube.com/embed/", "youtube.com/watch?v=") + "\n\n")
    .replace(/<img\b[^>]*>/gi, (tag) => {
      const src = imgSrc(tag);
      const url = src && imgMap.get(norm(src));
      if (!url) return "";
      const alt = decode(attr(tag, "alt") || "").replace(/[\[\]()\n\r]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
      return "\n\n![" + alt + "](" + url + ")\n\n";
    })
    .replace(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
      if (/!\[/.test(inner)) return inner.replace(/<[^>]+>/g, "");
      const text = inner.replace(/<[^>]+>/g, "").replace(/\*\*/g, "").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim();
      const url = decode(href).trim();
      if (!text || !/^(https?:\/\/|mailto:)/i.test(url)) return text;
      if (text === url) return url;
      return "[" + text + "](" + url.replace(/\s/g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29") + ")";
    })
    .replace(/<(strong|b)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (_, __, ___, t) => {
      const x = t.replace(/<[^>]+>/g, "").trim();
      if (!x) return "";
      return /\]\(|!\[/.test(x) ? x : "**" + x.replace(/\*\*/g, "") + "**";
    })
    .replace(/<table\b[\s\S]*?<\/table>/gi, (t) => {
      const rows = (t.match(/<tr\b[\s\S]*?<\/tr>/gi) || []).map((r) =>
        (r.match(/<t[dh]\b[\s\S]*?<\/t[dh]>/gi) || []).map((c) =>
          decode(c.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/\|/g, "/").trim()
        )
      ).filter((r) => r.some(Boolean));
      if (!rows.length) return "";
      const n = Math.max(...rows.map((r) => r.length));
      const line = (r) => "| " + Array.from({ length: n }, (_, i) => r[i] || " ").join(" | ") + " |";
      return "\n\n" + [line(rows[0]), "| " + Array(n).fill("---").join(" | ") + " |", ...rows.slice(1).map(line)].join("\n") + "\n\n";
    })
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, t) => {
      const x = t.replace(/<[^>]+>/g, "").trim();
      if (!x) return "";
      return /\]\(|!\[/.test(x) ? "\n\n" + x + "\n\n" : "\n\n**" + x.replace(/\*\*/g, "") + "**\n\n";
    })
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/li>/gi, "")
    .replace(/<\/?(ul|ol)[^>]*>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|blockquote|figure)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");
  return decode(s)
    .replace(/[ \t\u00a0]+/g, " ")
    .split("\n").map((l) => l.trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
const isEnglish = (title, text) => {
  const t = title + " " + text;
  const a = (t.match(/[\u0600-\u06FF]/g) || []).length, l = (t.match(/[A-Za-z]/g) || []).length;
  return l > 20 && a < l * 0.1;
};

const rows = pages.map((p, i) => {
  const title = decode(p.title.rendered.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
  const text = toText(p.content.rendered);
  const en = isEnglish(title, text);
  const cover = (text.match(/!\[[^\]]*\]\((https:\/\/[^)\s]+)\)/) || [])[1] || null;
  return { wp_id: p.id, wp_link: p.link, title_ar: title, title_en: en ? title : "", content_ar: text, content_en: en ? text : "", cover_url: cover, sort_order: i + 1 };
});

console.log(`\npages to import: ${rows.length} | unique images: ${imgKeys.size} | already in storage: ${imgKeys.size - toUp.length} | to upload: ${toUp.length}`);
console.log("chars  imgs tables  title");
for (const r of rows) {
  console.log(
    String(r.content_ar.length).padStart(6),
    String((r.content_ar.match(/!\[/g) || []).length).padStart(5),
    String((r.content_ar.match(/^\| --- /gm) || []).length).padStart(6), " ", r.title_ar.slice(0, 45)
  );
}
const uniq = [...new Set(shortcodes)];
console.log(`\nshortcodes removed from the text: ${shortcodes.length}${uniq.length ? " | " + uniq.slice(0, 12).join("  ") : ""}`);

if (!RUN) {
  const t = rows.find((r) => /\n\| --- /.test(r.content_ar));
  if (t) { const i = t.content_ar.search(/^\| .* \|$/m); console.log(`\n--- SAMPLE TABLE (${t.title_ar}) ---\n${t.content_ar.slice(Math.max(0, i), i + 600)}\n-----`); }
  console.log("\nDry run finished. Nothing was written.");
  process.exit(0);
}

// 4) copy images, then save the rows
async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}
await sb.storage.createBucket(BUCKET, { public: true });
const failed = [];
await pool(toUp, 6, async (k) => {
  const urls = [k, imgKeys.get(k)];
  let got = null;
  for (const u of urls) {
    try {
      const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(60000) });
      if (r.ok) { got = { buf: Buffer.from(await r.arrayBuffer()), type: (r.headers.get("content-type") || "").split(";")[0] }; break; }
    } catch {}
  }
  if (!got || !/^image\/(png|jpe?g|webp|gif)$/.test(got.type) || got.buf.length < 1500) { failed.push(k); return; }
  try {
    const out = await sharp(got.buf, got.type === "image/gif" ? { animated: true } : {}).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    const { error } = await sb.storage.from(BUCKET).upload("wp/inline/" + imgName(k), out, { contentType: "image/webp", upsert: true });
    if (error) throw error;
  } catch { failed.push(k); }
});
console.log(`images copied: ${toUp.length - failed.length}/${toUp.length}${failed.length ? " | failed: " + failed.length : ""}`);

const { error } = await sb.from("reference_pages").upsert(rows, { onConflict: "wp_id" });
if (error) { console.log("save failed:", error.message, "\n(Did you run the SQL for reference_pages?)"); process.exit(1); }
console.log(`saved ${rows.length} pages. Done.`);

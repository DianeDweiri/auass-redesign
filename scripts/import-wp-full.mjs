import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import sharp from "sharp";
import { createHash } from "crypto";
import fs from "fs";
import { cleanText, assessPost, stripInjected } from "./spam.mjs";

const SITE = "https://auass.com/";
const WP = SITE + "wp-json/wp/v2";
const UA = { "User-Agent": "Mozilla/5.0" };
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; })
);
const RUN = args.run === true;
const REFRESH = args.refresh === true;
const FILES = args.files !== "no";
const LIMIT = { news: Number(args.news ?? 5000), articles: Number(args.articles ?? 5000), activities: Number(args.activities ?? 5000) };
const BUCKET = "content";
const AVG_MB = 0.085; // measured average of the images already stored

const CATS = { articles: [40, 281, 333, 285, 336], activities: [35, 339], news: [43, 85, 279, 324, 15] };
const SKIP = new Set([301, 303]);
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
const titleOf = (p) => decode(p.title.rendered.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim() || "(بدون عنوان)";
const h16 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 16);

const attr = (tag, n) => (tag.match(new RegExp("\\s" + n + "=[\"']([^\"']*)[\"']", "i")) || [])[1];
const abs = (u) => {
  try { return new URL(decode(u).trim(), SITE).href.split("#")[0].replace(/^http:\/\//i, "https://"); } catch { return null; }
};
const fullSize = (u) => u.replace(/-\d+x\d+(?=\.(png|jpe?g|webp|gif)(\?|$))/i, "");
const norm = (u) => { const a = abs(u); return a ? fullSize(a) : null; };
const SKIP_IMG = /wp-includes|emoji|gravatar|\/plugins\/|spinner/i;

const OWN = (u) => { try { const h = new URL(u).hostname; return h === "auass.com" || h.endsWith(".auass.com"); } catch { return false; } };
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
const postImgs = (html) => [...new Set([...html.matchAll(/<img\b[^>]*>/gi)].map((m) => imgSrc(m[0])).filter(Boolean))];

const FILE_RE = /\.(pdf|docx?|pptx?|xlsx?|zip|rar|mp3)$/i;
function postFiles(html) {
  const out = [];
  for (const m of html.matchAll(/<a\s[^>]*href=["']([^"']+)["']/gi)) {
    const a = abs(m[1]);
    if (!a) continue;
    let u; try { u = new URL(a); } catch { continue; }
    if (u.hostname.endsWith("auass.com") && u.pathname.includes("/wp-content/uploads/") && FILE_RE.test(u.pathname)) out.push(a);
  }
  return out;
}
const CT = {
  pdf: "application/pdf", doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  zip: "application/zip", rar: "application/vnd.rar", mp3: "audio/mpeg",
};
function fileName(key) {
  let base = "file";
  try { base = decodeURIComponent(new URL(key).pathname.split("/").pop() || "file"); } catch {}
  const ext = ((base.match(/\.(\w+)$/) || [])[1] || "bin").toLowerCase();
  const ascii = base.replace(/\.\w+$/, "").normalize("NFKD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "file";
  return `${h16(key).slice(0, 8)}-${ascii}.${ext}`;
}
const imgName = (k) => h16(k) + ".webp";

if (RUN && !process.env.SUPABASE_SERVICE_ROLE_KEY) { console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local"); process.exit(1); }
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
const pubUrl = (path) => sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
console.log(RUN ? "MODE: REAL RUN" : "MODE: DRY RUN (nothing is written)", REFRESH ? "| REFRESH existing rows" : "", FILES ? "| with files" : "| no files");
if (RUN) await sb.storage.createBucket(BUCKET, { public: true });

async function fetchGroup(g) {
  const out = [];
  for (let page = 1; out.length < LIMIT[g]; page++) {
    const u = `${WP}/posts?categories=${CATS[g].join(",")}&per_page=100&page=${page}&orderby=date&order=desc&_embed=wp:featuredmedia&_fields=id,date_gmt,link,title,content,categories,_embedded`;
    const r = await fetch(u, { headers: UA });
    if (!r.ok) break;
    const d = await r.json();
    const tp = Number(r.headers.get("x-wp-totalpages") || 1);
    for (const p of d) if (classify(p.categories) === g && out.length < LIMIT[g]) { p.content.rendered = stripInjected(p.content.rendered); out.push(p); }
    process.stdout.write(`\r  ${g}: fetched ${out.length} (page ${page}/${tp})   `);
    if (page >= tp) break;
  }
  console.log();
  return out;
}

async function existingRows(table) {
  const m = new Map();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select("wp_id,image_url,wp_link").not("wp_id", "is", null).range(from, from + 999);
    if (error) { console.log(`! cannot read ${table}: ${error.message}\n  Run the ALTER TABLE ... wp_link SQL first.`); process.exit(1); }
    data.forEach((r) => m.set(Number(r.wp_id), r));
    if (data.length < 1000) break;
  }
  return m;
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
async function pool(label, items, n, fn) {
  let i = 0, done = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const it = items[i++]; await fn(it); done++; process.stdout.write(`\r  ${label}: ${done}/${items.length}   `); }
  }));
  if (items.length) console.log();
}

console.log("\nReading the old site...");
const groups = {};
for (const g of ["news", "articles", "activities"]) groups[g] = await fetchGroup(g);
const spamSkipped = [], spamCleaned = [];
for (const g of Object.keys(groups)) {
  groups[g] = groups[g].filter((p) => {
    const a = assessPost(titleOf(p), p.content.rendered);
    if (a.junk) { spamSkipped.push(`${g} #${p.id} | ${titleOf(p).slice(0, 70)} | ${p.link}`); return false; }
    if (a.removed.length) spamCleaned.push(`${g} #${p.id} | ${titleOf(p).slice(0, 50)}\n    - ${a.removed.map((x) => x.slice(0, 140)).join("\n    - ")}`);
    return true;
  });
}
fs.writeFileSync("/tmp/wp-spam-skipped.txt", spamSkipped.join("\n"));
fs.writeFileSync("/tmp/wp-spam-cleaned.txt", spamCleaned.join("\n"));
console.log(`spam: ${spamSkipped.length} posts skipped (/tmp/wp-spam-skipped.txt), ${spamCleaned.length} posts cleaned of spam lines (/tmp/wp-spam-cleaned.txt)`);
const have = {};
for (const g of Object.keys(groups)) have[g] = await existingRows(TABLE[g]);

const items = [];
for (const g of Object.keys(groups)) for (const p of groups[g]) items.push({ g, p, isNew: !have[g].has(p.id) });
const work = items.filter((x) => x.isNew || REFRESH);

const imgKeys = new Map(), fileKeys = new Set();
let videoPosts = 0;
for (const { p } of work) {
  const html = p.content.rendered;
  const feat = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  for (const s of [feat && abs(feat), ...postImgs(html)]) {
    if (!s) continue;
    const k = norm(s);
    if (!imgKeys.has(k)) imgKeys.set(k, [k]);
    if (!imgKeys.get(k).includes(s)) imgKeys.get(k).push(s);
  }
  if (FILES) postFiles(html).forEach((f) => fileKeys.add(f));
  if (/<video/i.test(html)) videoPosts++;
}

const existingInline = await listFolder("wp/inline");
const existingFiles = await listFolder("wp/files");
const wantedNames = new Set([...imgKeys.keys()].map(imgName));
const coverUrls = new Set();
for (const g of Object.keys(have)) for (const r of have[g].values()) if (r.image_url) coverUrls.add(r.image_url);
const fullRun = args.news === undefined && args.articles === undefined && args.activities === undefined;
const prune = REFRESH && fullRun ? [...existingInline].filter((n) => !wantedNames.has(n) && !coverUrls.has(pubUrl("wp/inline/" + n))) : [];
const imgMap = new Map(), fileMap = new Map();
const toUpImgs = [], toUpFiles = [];
for (const k of imgKeys.keys()) {
  if (existingInline.has(imgName(k)) || !RUN) imgMap.set(k, pubUrl(`wp/inline/${imgName(k)}`));
  if (!existingInline.has(imgName(k))) toUpImgs.push(k);
}
for (const k of fileKeys) {
  if (existingFiles.has(fileName(k)) || !RUN) fileMap.set(k, pubUrl(`wp/files/${fileName(k)}`));
  if (!existingFiles.has(fileName(k))) toUpFiles.push(k);
}

function toTextRaw(html) {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/<iframe[^>]+src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (_, u) =>
      "\n\n" + u.replace(/^\/\//, "https://").replace("youtube.com/embed/", "youtube.com/watch?v=").replace("youtube-nocookie.com/embed/", "youtube.com/watch?v=") + "\n\n")
    .replace(/<video[\s\S]*?<\/video>/gi, (v) => {
      const u = (v.match(/src=["']([^"']+)["']/i) || [])[1];
      const a = u && abs(u);
      return a ? "\n\n" + a + "\n\n" : "";
    })
    .replace(/<img\b[^>]*>/gi, (tag) => {
      const src = imgSrc(tag);
      const url = src && imgMap.get(norm(src));
      if (!url) return "";
      const alt = decode(attr(tag, "alt") || "").replace(/[\[\]()\n\r]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
      return `\n\n![${alt}](${url})\n\n`;
    })
    .replace(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
      if (/!\[/.test(inner)) return inner.replace(/<[^>]+>/g, "");
      const text = inner.replace(/<[^>]+>/g, "").replace(/\*\*/g, "").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim();
      let url = decode(href).trim();
      const a = abs(url);
      if (a && fileMap.get(a)) url = fileMap.get(a);
      if (!text || !/^(https?:\/\/|mailto:)/i.test(url)) return text;
      if (text === url) return url;
      return `[${text}](${url.replace(/\s/g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29")})`;
    })
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, t) => {
      const x = t.replace(/<[^>]+>/g, "").trim();
      if (!x) return "";
      return /\]\(|!\[/.test(x) ? `\n\n${x}\n\n` : `\n\n**${x.replace(/\*\*/g, "")}**\n\n`;
    })
    .replace(/<(strong|b)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (_, __, ___, t) => {
      const x = t.replace(/<[^>]+>/g, "").trim();
      if (!x) return "";
      return /\]\(|!\[/.test(x) ? x : `**${x.replace(/\*\*/g, "")}**`;
    })
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/li>/gi, "")
    .replace(/<\/?(ul|ol)[^>]*>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|blockquote|table|tr|figure)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");
  return decode(s)
    .replace(/[ \t\u00a0]+/g, " ")
    .split("\n").map((l) => l.trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
const toText = (html) => cleanText(toTextRaw(html)).text;
const isEnglish = (title, text) => {
  const t = title + " " + text;
  const a = (t.match(/[\u0600-\u06FF]/g) || []).length, l = (t.match(/[A-Za-z]/g) || []).length;
  return l > 20 && a < l * 0.1;
};
function coverFor(p, html) {
  const feat = p._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  for (const c of [feat && abs(feat), ...postImgs(html)]) {
    if (!c) continue;
    const u = imgMap.get(norm(c));
    if (u) return u;
  }
  return null;
}
function buildRow(g, p, text, cover) {
  const title = titleOf(p), en = isEnglish(title, text);
  const date = p.date_gmt ? p.date_gmt + "Z" : undefined;
  const base = { wp_id: p.id, wp_link: p.link, title_ar: title, title_en: en ? title : "", content_ar: text, content_en: en ? text : "", image_url: cover, created_at: date };
  if (g === "articles") return { ...base, published: true };
  if (g === "activities") return { ...base, type: "activity", event_date: date ? date.slice(0, 10) : null, summary_ar: null, summary_en: null };
  return base;
}

const newItems = items.filter((x) => x.isNew);
const exItems = items.filter((x) => !x.isNew);
const backfill = exItems.filter((x) => !have[x.g].get(x.p.id)?.wp_link);
const enNew = newItems.filter((x) => isEnglish(titleOf(x.p), x.p.content.rendered.replace(/<[^>]+>/g, " "))).length;

console.log("\n=== PLAN ===");
for (const g of Object.keys(groups)) {
  const a = items.filter((x) => x.g === g);
  console.log(`${g.padEnd(11)} on old site: ${a.length} | already imported: ${a.filter((x) => !x.isNew).length} | new: ${a.filter((x) => x.isNew).length}`);
}
console.log(`English-language posts among the new ones: ${enNew}`);
console.log(`unique images referenced: ${imgKeys.size} | already in storage: ${imgKeys.size - toUpImgs.length} | to upload: ${toUpImgs.length} (~${Math.round(toUpImgs.length * AVG_MB)} MB)`);
console.log(`linked files (pdf/doc/...): ${fileKeys.size} unique | to copy: ${toUpFiles.length} (size unknown, up to ~230 MB for all PDFs)`);
console.log(`posts containing <video>: ${videoPosts} (they get a link to the old file for now)`);
console.log(`existing rows to backfill wp_link: ${backfill.length}${REFRESH ? ` | existing rows to REFRESH (content rewritten): ${exItems.length}` : " (add --refresh to also rewrite their text with images)"}`);

console.log(`stored images from other sites that no post uses: ${prune.length}${args.prune ? " | will be deleted" : " (add --prune to delete them)"}`);
if (!RUN) {
  const sample = work.find((x) => postImgs(x.p.content.rendered).length >= 2) || work[0];
  if (sample) console.log(`\n--- SAMPLE (${sample.g} #${sample.p.id}: ${titleOf(sample.p).slice(0, 50)}) ---\n${toText(sample.p.content.rendered).slice(0, 700)}\n-----`);
  console.log("\nDry run finished. Nothing was written.");
  process.exit(0);
}

async function download(urls, maxBytes) {
  for (const u of urls) {
    for (let t = 0; t < 2; t++) {
      try {
        const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(60000) });
        if (!r.ok) break;
        if (Number(r.headers.get("content-length") || 0) > maxBytes) return null;
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > maxBytes) return null;
        return { buf, type: (r.headers.get("content-type") || "").split(";")[0] };
      } catch {}
    }
  }
  return null;
}
const failed = [];

console.log("\nCopying images...");
await pool("images", toUpImgs, 6, async (k) => {
  const path = `wp/inline/${imgName(k)}`;
  const got = await download(imgKeys.get(k), 30e6);
  if (!got || !/^image\//.test(got.type) || got.type.includes("svg") || got.buf.length < 1500) { failed.push("IMG " + k); return; }
  try {
    const gif = got.type === "image/gif";
    let pipe = sharp(got.buf, gif ? { animated: true } : {});
    if (!gif) pipe = pipe.rotate();
    const out = await pipe.resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    const { error } = await sb.storage.from(BUCKET).upload(path, out, { contentType: "image/webp", upsert: true });
    if (error) throw error;
    imgMap.set(k, pubUrl(path));
  } catch { failed.push("IMG " + k); }
});

if (toUpFiles.length) {
  console.log("Copying files...");
  await pool("files", toUpFiles, 3, async (k) => {
    const name = fileName(k), path = `wp/files/${name}`;
    const got = await download([k], 45 * 1024 * 1024);
    if (!got) { failed.push("FILE " + k); return; }
    const ext = name.split(".").pop();
    const { error } = await sb.storage.from(BUCKET).upload(path, got.buf, { contentType: CT[ext] || "application/octet-stream", upsert: true });
    if (error) { failed.push("FILE " + k + " (" + error.message + ")"); return; }
    fileMap.set(k, pubUrl(path));
  });
}

async function insertRows(table, rows) {
  let ok = 0, bad = 0;
  for (let i = 0; i < rows.length; i += 50) {
    const chunk = rows.slice(i, i + 50);
    const { error } = await sb.from(table).insert(chunk);
    if (!error) { ok += chunk.length; continue; }
    for (const r of chunk) {
      const { error: e2 } = await sb.from(table).insert(r);
      if (e2) { bad++; console.log(`\n  insert failed (wp_id ${r.wp_id}): ${e2.message}`); } else ok++;
    }
  }
  return { ok, bad };
}

console.log("Writing rows...");
for (const g of Object.keys(groups)) {
  const rows = newItems.filter((x) => x.g === g).map(({ p }) => {
    const html = p.content.rendered;
    return buildRow(g, p, toText(html), coverFor(p, html));
  });
  const r = await insertRows(TABLE[g], rows);
  console.log(`  ${g}: inserted ${r.ok}, failed ${r.bad}`);
}

const updates = [];
for (const x of exItems) {
  const row = have[x.g].get(x.p.id);
  if (REFRESH) {
    const html = x.p.content.rendered, text = toText(html), title = titleOf(x.p), en = isEnglish(title, text);
    const patch = { wp_link: x.p.link, content_ar: text };
    if (en) { patch.title_en = title; patch.content_en = text; }
    if (!row.image_url) { const c = coverFor(x.p, html); if (c) patch.image_url = c; }
    updates.push({ x, patch });
  } else if (!row.wp_link) updates.push({ x, patch: { wp_link: x.p.link } });
}
await pool("updating existing rows", updates, 4, async ({ x, patch }) => {
  const { error } = await sb.from(TABLE[x.g]).update(patch).eq("wp_id", x.p.id);
  if (error) failed.push(`UPDATE ${x.g} ${x.p.id}: ${error.message}`);
});

if (args.prune && prune.length) {
  for (let i = 0; i < prune.length; i += 100) {
    const { error } = await sb.storage.from(BUCKET).remove(prune.slice(i, i + 100).map((n) => "wp/inline/" + n));
    if (error) console.log("prune error:", error.message);
  }
  console.log("deleted", prune.length, "unused images from storage");
}
if (failed.length) { fs.writeFileSync("/tmp/wp-failed.txt", failed.join("\n")); console.log(`\n${failed.length} items failed, listed in /tmp/wp-failed.txt`); }
console.log("\nDone.");

import { createClient } from "@supabase/supabase-js";
import ws from "ws";

const BUCKET = "content", PUB = "/storage/v1/object/public/" + BUCKET + "/";
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) console.log("note: no service key found, the storage listing may come back empty");
const n = (x) => Number(x).toLocaleString("en");
const toPath = (u) => {
  if (!u) return null;
  const i = u.indexOf(PUB);
  if (i < 0) return null;
  try { return decodeURIComponent(u.slice(i + PUB.length).split("?")[0]); } catch { return null; }
};

async function all(table, cols) {
  const out = [], size = 300;
  for (let from = 0; ; from += size) {
    const { data, error } = await sb.from(table).select(cols).order("id", { ascending: true }).range(from, from + size - 1);
    if (error) { console.log(`! cannot read ${table}: ${error.message}`); return null; }
    out.push(...data);
    if (data.length < size) break;
  }
  return out;
}

// every file in storage
const stored = new Map();
for (const f of ["wp/inline", "wp/files", "wp", "gallery", "pubs"]) {
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.storage.from(BUCKET).list(f, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error || !data) { console.log(`! cannot list ${f}: ${error?.message}`); break; }
    for (const o of data) if (o.id) stored.set(f + "/" + o.name, Number(o.metadata?.size || 0));
    if (data.length < 1000) break;
  }
}
const used = new Set();
const OLDUP = /https?:\/\/(?:www\.)?auass\.com\/[^\s)\]]*(?:wp-content\/uploads|public_html)\/[^\s)\]]+/gi;
const IMG = /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g;
const T = { broken: 0, cover: 0, old: 0, uniq: new Set() };

async function scan(table) {
  const rows = await all(table, "id,wp_id,image_url,content_ar,content_en" + (table === "articles" ? ",published" : ""));
  if (!rows) return;
  const s = { fromOld: 0, hidden: 0, noCover: 0, coverOk: 0, coverMissing: 0, coverExt: 0, withInline: 0, refs: 0, uniq: new Set(), broken: [], old: new Set(), oldPosts: 0 };
  for (const r of rows) {
    if (r.wp_id != null) s.fromOld++;
    if (table === "articles" && r.published === false) s.hidden++;
    const cp = toPath(r.image_url);
    if (!r.image_url) s.noCover++;
    else if (cp) { used.add(cp); stored.has(cp) ? s.coverOk++ : s.coverMissing++; }
    else s.coverExt++;
    const text = (r.content_ar || "") + "\n" + (r.content_en || "");
    const seen = new Set();
    for (const m of text.matchAll(IMG)) {
      const p = toPath(m[1]);
      if (!p || seen.has(p)) continue;
      seen.add(p); used.add(p); s.refs++; s.uniq.add(p); T.uniq.add(p);
      if (!stored.has(p)) s.broken.push(`${table} #${r.id} -> ${p}`);
    }
    if (seen.size) s.withInline++;
    for (const m of text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) { const p = toPath(m[1]); if (p) used.add(p); }
    const old = [...new Set(text.match(OLDUP) || [])];
    if (old.length) { s.oldPosts++; old.forEach((u) => s.old.add(u)); }
  }
  T.broken += s.broken.length; T.cover += s.coverMissing; T.old += s.old.size;
  console.log(`\n== ${table.toUpperCase()}: ${n(rows.length)} rows (${n(s.fromOld)} from the old site${s.hidden ? ", " + s.hidden + " hidden" : ""})`);
  console.log(`   cover image   : ${n(s.coverOk)} ok | ${s.noCover} without a cover | ${s.coverMissing} MISSING from storage | ${s.coverExt} on other sites`);
  console.log(`   images in text: ${n(s.withInline)} posts have them | ${n(s.refs)} references | ${n(s.uniq.size)} unique | ${s.broken.length} BROKEN`);
  console.log(`   still on the OLD site: ${s.old.size} files/images/videos linked from ${s.oldPosts} posts (they die with the old site)`);
  s.broken.slice(0, 5).forEach((b) => console.log("     BROKEN:", b));
  [...s.old].slice(0, 3).forEach((u) => console.log("     old:", decodeURIComponent(u).slice(0, 110)));
}
for (const t of ["news", "articles", "events"]) await scan(t);

// gallery
const photos = (await all("photos", "id,album_id,url")) ?? [];
const albums = (await all("albums", "id,photo_count,cover_url")) ?? [];
const perAlbum = {};
let photoBad = 0, countOff = 0, albumCoverBad = 0;
for (const p of photos) {
  perAlbum[p.album_id] = (perAlbum[p.album_id] || 0) + 1;
  const k = toPath(p.url);
  if (k) used.add(k);
  if (!k || !stored.has(k)) photoBad++;
}
for (const a of albums) {
  if ((perAlbum[a.id] || 0) !== a.photo_count) countOff++;
  const k = toPath(a.cover_url);
  if (k) used.add(k);
  if (!k || !stored.has(k)) albumCoverBad++;
}
console.log(`\n== GALLERY: ${n(albums.length)} albums | ${n(photos.length)} photos | ${photoBad} photos not found in storage | ${albumCoverBad} album covers missing | ${countOff} albums whose photo count is off`);

// publications
const pubs = (await all("publications", "id,wp_id,cover_image_url,file_url")) ?? [];
let pubOld = 0, pubBad = 0, pubNoCover = 0;
for (const p of pubs) {
  const f = toPath(p.file_url);
  if (f) { used.add(f); if (!stored.has(f)) pubBad++; } else if (/auass\.com/.test(p.file_url || "")) pubOld++;
  const c = toPath(p.cover_image_url);
  if (!p.cover_image_url) pubNoCover++; else if (c) { used.add(c); if (!stored.has(c)) pubBad++; }
}
console.log(`\n== PUBLICATIONS: ${pubs.length} | ${pubNoCover} without a cover | ${pubOld} file links still on the OLD site | ${pubBad} missing from storage`);

// reference pages
const refs = (await all("reference_pages", "id,cover_url,content_ar")) ?? [];
for (const r of refs) {
  for (const m of (r.content_ar || "").matchAll(/\((https?:\/\/[^)\s]+)\)/g)) { const k = toPath(m[1]); if (k) used.add(k); }
  const c = toPath(r.cover_url); if (c) used.add(c);
}
console.log(`\n== REFERENCE PAGES: ${refs.length}`);

// storage
const by = {};
let totalBytes = 0;
for (const [k, size] of stored) {
  const f = k.split("/").slice(0, -1).join("/");
  const e = (by[f] ||= { files: 0, bytes: 0, unused: 0 });
  e.files++; e.bytes += size; totalBytes += size;
  if (!used.has(k)) e.unused++;
}
console.log("\n== STORAGE (files | MB | not used by any row)");
for (const [f, e] of Object.entries(by).sort()) console.log(`   ${f.padEnd(11)} ${String(n(e.files)).padStart(6)} | ${String(Math.round(e.bytes / 1048576)).padStart(4)} MB | ${e.unused}`);
console.log(`   TOTAL       ${String(n(stored.size)).padStart(6)} | ${String(Math.round(totalBytes / 1048576)).padStart(4)} MB   (compare with your plan's limit in the Supabase dashboard)`);

console.log("\n== FROM THE OLD SITE'S AUDIT, BEFORE IT WAS HIJACKED");
console.log("   posts: 1,205 news + 153 articles + 6 activities | own images used inside posts: 1,649, of which 105 no longer exist on the old server");
console.log("   media library: 3,967 images, 408 PDFs, 57 videos (661 MB, not copied)");
console.log("   gallery before the 2018-2020 top-up: about 800 photos in 43 albums");

const bad = T.broken + T.cover + photoBad + albumCoverBad + pubBad;
console.log(bad === 0
  ? "\nRESULT: every image link in the database points to a file that exists."
  : `\nRESULT: ${bad} broken image links. Look for the lines marked BROKEN or MISSING above.`);
console.log(`Inline images used by posts: ${n(T.uniq.size)} unique | links still on the old site: ${n(T.old + pubOld)}`);

import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import fs from "fs";
import { mapPage } from "./page-map.mjs";

const SITE = "https://auass.com";
const UA = { "User-Agent": "Mozilla/5.0" };
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);

const TABLES = [
  { table: "news", base: "news" },
  { table: "articles", base: "articles" },
  { table: "events", base: "media-center/events" },
];
// old pages we rebuilt by hand. Key = old path without slashes at the ends.
const PAGES = {
  "payments": "/ar/payments",
  "product/membership": "/ar/payments",
  "auass-presedents-speech": "/ar/structure/president",
};

const hasArabic = (s) => /[\u0600-\u06FF]/.test(s || "");
const keyOf = (link) => {
  try {
    let p = new URL(link).pathname;
    try { p = decodeURIComponent(p); } catch {}
    return p.replace(/^\/+|\/+$/g, "");
  } catch { return null; }
};
const dec = (s) => s.replace(/<[^>]+>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, "&").trim();

const bySlug = {}, byId = {}, samples = [];
let total = 0, noLink = 0, dup = 0;
for (const { table, base } of TABLES) {
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select("id,wp_id,wp_link,title_ar").not("wp_id", "is", null).range(from, from + 999);
    if (error) { console.log(`cannot read ${table}: ${error.message}`); process.exit(1); }
    for (const r of data) {
      total++;
      const target = `/${hasArabic(r.title_ar) ? "ar" : "en"}/${base}/${r.id}`;
      byId[String(r.wp_id)] = target;
      const k = r.wp_link ? keyOf(r.wp_link) : null;
      if (!k) { noLink++; continue; }
      if (bySlug[k]) dup++;
      bySlug[k] = target;
      if (samples.length < 3 && table === "news") samples.push([r.wp_link, target]);
    }
    if (data.length < 1000) break;
  }
}

const pages = [];
for (let p = 1; ; p++) {
  const r = await fetch(`${SITE}/wp-json/wp/v2/pages?per_page=100&page=${p}&_fields=id,link,title,parent`, { headers: UA });
  if (!r.ok) break;
  pages.push(...await r.json());
  if (p >= (+r.headers.get("x-wp-totalpages") || 1)) break;
}
const top = pages.filter((p) => !p.parent).map((p) => `${keyOf(p.link)} | ${dec(p.title.rendered).slice(0, 45)}`).sort();
fs.writeFileSync("/tmp/legacy-pages.txt", top.join("\n"));

fs.mkdirSync("src/data", { recursive: true });
const refMap = {};
{
  const { data: refs, error: refErr } = await sb.from("reference_pages").select("id,wp_link,title_ar");
  if (refErr) console.log("reference_pages not readable yet: " + refErr.message);
  for (const r of refs ?? []) {
    const k = r.wp_link ? keyOf(r.wp_link) : null;
    if (k) refMap[k] = "/" + (hasArabic(r.title_ar) ? "ar" : "en") + "/reference/" + r.id;
  }
}
const pageMap = {}, unmapped = [];
for (const p of pages) {
  const k = keyOf(p.link);
  if (!k) continue;
  const t = mapPage(k);
  if (t) pageMap[k] = t; else unmapped.push(k + " | " + dec(p.title.rendered).slice(0, 45));
}
fs.writeFileSync("/tmp/legacy-unmapped.txt", unmapped.sort().join("\n"));
fs.writeFileSync("src/data/legacy-redirects.json", JSON.stringify({ bySlug, byId, pages: { ...pageMap, ...refMap, ...PAGES } }));
console.log("pages mapped: " + Object.keys(pageMap).length + " of " + pages.length + " | unmapped: " + unmapped.length + " (/tmp/legacy-unmapped.txt)");
const kb = Math.round(fs.statSync("src/data/legacy-redirects.json").size / 1024);
console.log(`rows: ${total} | slugs mapped: ${Object.keys(bySlug).length} | ?p=ID links: ${Object.keys(byId).length} | rows without wp_link: ${noLink} | duplicate slugs: ${dup} | file: ${kb} KB`);
console.log(`old site has ${pages.length} pages, ${top.length} top-level (saved to /tmp/legacy-pages.txt)`);
console.log("\nTest commands (run them after step 2, with the dev server running):");
for (const [link, target] of samples) console.log(`curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}   (expect ${target})\\n" "http://localhost:3000${new URL(link).pathname}"`);
console.log(`curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\\n" "http://localhost:3000/auass-presedents-speech/"`);

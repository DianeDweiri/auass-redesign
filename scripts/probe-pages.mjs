import fs from "fs";
import { stripInjected, plain } from "./spam.mjs";

const B = "https://auass.com/wp-json/wp/v2", H = { headers: { "User-Agent": "Mozilla/5.0" } };
const want = new Set(
  fs.readFileSync("/tmp/legacy-unmapped.txt", "utf8").split("\n").map((l) => l.split(" | ")[0]).filter((k) => k && k !== "test" && !/elementor-\d+$/.test(k))
);
const keyOf = (link) => { try { let p = new URL(link).pathname; try { p = decodeURIComponent(p); } catch {} return p.replace(/^\/+|\/+$/g, ""); } catch { return null; } };

const pages = [];
for (let p = 1; ; p++) {
  const r = await fetch(`${B}/pages?per_page=100&page=${p}&_fields=id,link,title,content`, H);
  if (!r.ok) break;
  pages.push(...await r.json());
  if (p >= (+r.headers.get("x-wp-totalpages") || 1)) break;
}
const rows = [];
let spanPages = 0;
for (const p of pages) {
  const k = keyOf(p.link);
  if (!want.has(k)) continue;
  const raw = p.content.rendered;
  const spans = (raw.match(/<span\s+id=["'][0-9a-f]{6,12}["']/gi) || []).length;
  if (spans) spanPages++;
  const h = stripInjected(raw);
  rows.push({
    k, spans,
    chars: plain(h).replace(/\s+/g, " ").trim().length,
    imgs: (h.match(/<img\b/gi) || []).length,
    frames: (h.match(/<iframe\b/gi) || []).length,
    links: (h.match(/<a\s/gi) || []).length,
  });
}
rows.sort((a, b) => b.chars - a.chars);
console.log("chars  imgs frames links spam  page");
for (const r of rows) console.log(`${String(r.chars).padStart(5)}  ${String(r.imgs).padStart(4)} ${String(r.frames).padStart(6)} ${String(r.links).padStart(5)}  ${r.spans ? "YES " : "no  "} ${r.k.slice(0, 50)}`);
const usable = rows.filter((r) => r.chars >= 300).length;
const media = rows.filter((r) => r.chars < 300 && (r.imgs || r.frames)).length;
console.log(`\npages checked: ${rows.length} | usable text (300+ chars): ${usable} | mostly images/video: ${media} | nearly empty: ${rows.length - usable - media} | with injected spam blocks: ${spanPages}`);

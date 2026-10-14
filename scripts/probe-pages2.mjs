import { stripInjected, plain } from "./spam.mjs";
const B = "https://auass.com/wp-json/wp/v2", H = { headers: { "User-Agent": "Mozilla/5.0" } };
const KEYS = ["solar-system","astronomical-dictionary","الأقمار-الصناعية-2","names-of-arab-stars","star-clusters","accurate-timings-program","arabic-names-of-star-groups","astronomical-discoveries","علماء-فلك-عرب","تقارير-لجنة-استخدام-الفضاء-الخارجي-في","lunar-craters-with-arab-and-muslim-names","astronomy-apps-for-mobile","astrotourism","السياحة-الفلكية-وادي-رم","globe-observer-app","bright-asteroids"];
const keyOf = (l) => { try { let p = new URL(l).pathname; try { p = decodeURIComponent(p); } catch {} return p.replace(/^\/+|\/+$/g, ""); } catch { return ""; } };
const pages = [];
for (let p = 1; ; p++) {
  const r = await fetch(`${B}/pages?per_page=100&page=${p}&_fields=id,link,content`, H);
  if (!r.ok) break;
  pages.push(...await r.json());
  if (p >= (+r.headers.get("x-wp-totalpages") || 1)) break;
}
const n = (h, re) => (h.match(re) || []).length;
for (const k of KEYS) {
  const p = pages.find((x) => keyOf(x.link) === k);
  if (!p) { console.log("NOT FOUND", k); continue; }
  const h = stripInjected(p.content.rendered);
  console.log(`\n=== ${k} | id ${p.id} | text ${plain(h).replace(/\s+/g, " ").trim().length} chars`);
  console.log(`tables ${n(h,/<table\b/gi)} rows ${n(h,/<tr\b/gi)} | headings ${n(h,/<h[1-6]\b/gi)} | list items ${n(h,/<li\b/gi)} | paragraphs ${n(h,/<p\b/gi)} | images ${n(h,/<img\b/gi)} | links ${n(h,/<a\s/gi)} | elementor ${/elementor/i.test(h) ? "yes" : "no"} | shortcodes ${n(h,/\[[a-z_]+[^\]]*\]/gi)}`);
  console.log(h.replace(/\s+/g, " ").slice(0, 280));
}

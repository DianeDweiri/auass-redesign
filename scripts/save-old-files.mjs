import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";
import { Readable } from "stream";

const DL = process.argv.includes("--download");
const OUT = path.join(process.env.HOME, "auass-old-files");
const UA = { "User-Agent": "Mozilla/5.0" };
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
const OLDUP = /https?:\/\/(?:www\.)?auass\.com\/[^\s)\]]*(?:wp-content\/uploads|public_html)\/[^\s)\]]+/gi;
const mb = (b) => (b / 1048576).toFixed(0);

const links = new Map();
for (const t of ["news", "articles", "events"]) {
  for (let from = 0; ; from += 300) {
    const { data, error } = await sb.from(t).select("id,content_ar,content_en").order("id", { ascending: true }).range(from, from + 299);
    if (error) { console.log(`cannot read ${t}: ${error.message}`); process.exit(1); }
    for (const r of data)
      for (const m of ((r.content_ar || "") + "\n" + (r.content_en || "")).matchAll(OLDUP)) {
        const u = m[0].replace(/[.,;:!?،]+$/, "");
        if (!links.has(u)) links.set(u, []);
        links.get(u).push(`${t}#${r.id}`);
      }
    if (data.length < 300) break;
  }
}

const rel = (u) => {
  let p = new URL(u).pathname;
  try { p = decodeURIComponent(p); } catch {}
  const i = p.indexOf("/wp-content/uploads/");
  p = i >= 0 ? p.slice(i + 20) : p.replace(/^\/+/, "").replace(/\//g, "_");
  return p.replace(/[<>:"|?*\x00-\x1f]/g, "_").replace(/\.{2,}/g, "_").replace(/^\/+/, "");
};
const extOf = (u) => ((u.split("?")[0].match(/\.([A-Za-z0-9]+)$/) || [])[1] || "other").toLowerCase();
const items = [...links].flatMap(([u, posts]) => {
  try { return [{ u, posts, dest: path.join(OUT, rel(u)), ext: extOf(u) }]; } catch { return []; }
});
console.log(DL ? "MODE: DOWNLOAD" : "MODE: CHECK ONLY (nothing is downloaded)", "| unique old-site files linked from posts:", items.length);

async function probe(u) {
  for (const init of [{ method: "HEAD" }, { method: "GET", headers: { Range: "bytes=0-0" } }]) {
    try {
      const r = await fetch(u, { method: init.method, headers: { ...UA, ...(init.headers || {}) }, signal: AbortSignal.timeout(30000) });
      try { await r.body?.cancel(); } catch {}
      if (r.status === 200 || r.status === 206) {
        const cr = r.headers.get("content-range");
        return { status: r.status, type: (r.headers.get("content-type") || "").split(";")[0], size: cr ? Number(cr.split("/")[1]) : Number(r.headers.get("content-length") || 0) };
      }
      if (init.method === "HEAD" && r.status === 404) return { status: 404, type: "", size: 0 };
    } catch {}
  }
  return { status: 0, type: "", size: 0 };
}
async function pool(list, n, fn) {
  let i = 0, done = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < list.length) { const it = list[i++]; await fn(it); done++; process.stdout.write(`\r  ${done}/${list.length}   `); }
  }));
  console.log();
}
await pool(items, 6, async (it) => { Object.assign(it, await probe(it.u)); });

const alive = (it) => (it.status === 200 || it.status === 206) && it.type !== "text/html";
const by = {};
for (const it of items) {
  const e = (by[it.ext] ||= { n: 0, ok: 0, dead: 0, html: 0, bytes: 0 });
  e.n++;
  if (it.status !== 200 && it.status !== 206) e.dead++;
  else if (it.type === "text/html") e.html++;
  else { e.ok++; e.bytes += it.size; }
}
console.log("\next      files   ok  gone  html(spam page)       MB");
let total = 0;
for (const [e, v] of Object.entries(by).sort((a, b) => b[1].bytes - a[1].bytes)) {
  total += v.bytes;
  console.log(e.padEnd(7), String(v.n).padStart(5), String(v.ok).padStart(5), String(v.dead).padStart(5), String(v.html).padStart(8), String(mb(v.bytes)).padStart(15));
}
console.log(`\nstill served by the old site: ${items.filter(alive).length} files, about ${mb(total)} MB`);
const gone = items.filter((it) => it.status !== 200 && it.status !== 206);
console.log(`already gone: ${gone.length}`);
gone.slice(0, 5).forEach((it) => console.log("   gone:", decodeURIComponent(it.u).slice(0, 100), "|", it.posts[0]));

if (!DL) { console.log(`\nCheck free disk space (df -h ~), then run again with --download to save them to ${OUT}`); process.exit(0); }

async function grab(u, dest, size) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && size && fs.statSync(dest).size === size) return "have";
  const tmp = dest + ".part";
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30 * 60 * 1000) });
      if (!r.ok || !r.body) continue;
      await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(tmp));
      const fd = fs.openSync(tmp, "r"), b = Buffer.alloc(16);
      fs.readSync(fd, b, 0, 16, 0); fs.closeSync(fd);
      const head = b.toString("latin1");
      if (/^\s*<(!doctype|html)/i.test(head)) { fs.unlinkSync(tmp); return "html"; }
      fs.renameSync(tmp, dest);
      if (/\.(mp4|mov|m4v|3gp)$/i.test(dest) && head.slice(4, 8) !== "ftyp") return "odd";
      return "ok";
    } catch {}
  }
  try { fs.unlinkSync(tmp); } catch {}
  return "failed";
}
fs.mkdirSync(OUT, { recursive: true });
const todo = items.filter(alive);
const res = { ok: 0, have: 0, html: 0, odd: 0, failed: 0 };
await pool(todo, 3, async (it) => {
  const r = await grab(it.u, it.dest, it.size);
  res[r]++;
  if (r !== "ok" && r !== "have") console.log(`\n  ${r}: ${it.u}`);
});
fs.writeFileSync(path.join(OUT, "_index.tsv"), "file\turl\tposts\n" + todo.map((it) => `${path.relative(OUT, it.dest)}\t${it.u}\t${[...new Set(it.posts)].join(",")}`).join("\n"));
console.log("\nresult:", JSON.stringify(res), "| saved in", OUT);

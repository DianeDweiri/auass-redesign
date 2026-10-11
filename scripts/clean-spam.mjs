import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import fs from "fs";
import { SPAM, cleanText } from "./spam.mjs";

const RUN = process.argv.includes("--run");
const DEL = process.argv.includes("--delete-junk");
if (RUN && !process.env.SUPABASE_SERVICE_ROLE_KEY) { console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local"); process.exit(1); }
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
console.log(RUN ? "MODE: REAL RUN" : "MODE: DRY RUN (nothing is written)", DEL ? "| deleting junk rows" : "");

const report = [], domains = {};
for (const t of ["news", "articles", "events"]) {
  const rows = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await sb.from(t).select("id,wp_id,title_ar,title_en,content_ar,content_en").not("wp_id", "is", null).range(from, from + 499);
    if (error) { console.log(`cannot read ${t}: ${error.message}`); process.exit(1); }
    rows.push(...data);
    if (data.length < 500) break;
  }
  const upd = [], junk = [];
  for (const r of rows) {
    const a = cleanText(r.content_ar || ""), b = cleanText(r.content_en || "");
    const removed = [...a.removed, ...b.removed];
    const left = a.text.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\s/g, "").length;
    const hasImg = /!\[[^\]]*\]\(/.test(a.text);
    if (SPAM.test((r.title_ar || "") + " " + (r.title_en || "")) || (removed.length && left < 60 && !hasImg)) {
      junk.push(r);
      report.push(`JUNK  ${t} #${r.id} (wp ${r.wp_id}) | ${(r.title_ar || "").slice(0, 70)}`);
      continue;
    }
    if (removed.length) {
      upd.push({ r, removed, patch: { content_ar: a.text, content_en: r.content_en == null ? null : b.text } });
      report.push(`CLEAN ${t} #${r.id} (wp ${r.wp_id}) | ${(r.title_ar || "").slice(0, 60)}\n   - ${removed.map((x) => x.slice(0, 160)).join("\n   - ")}`);
    }
    for (const m of (a.text + "\n" + b.text).matchAll(/\]\(https?:\/\/([^/)\s]+)/g)) {
      const d = m[1].replace(/^www\./, "").toLowerCase();
      if (!/auass\.com$|supabase\.co$/.test(d)) domains[d] = (domains[d] || 0) + 1;
    }
  }
  console.log(`\n${t}: scanned ${rows.length} | to clean ${upd.length} | junk ${junk.length}`);
  upd.slice(0, 6).forEach(({ r, removed }) => console.log(`   #${r.id} ${(r.title_ar || "").slice(0, 40)} -> removes: ${removed[0].slice(0, 110)}`));
  if (RUN) {
    for (const { r, patch } of upd) {
      const { error } = await sb.from(t).update(patch).eq("id", r.id);
      if (error) console.log(`   update failed #${r.id}: ${error.message}`);
    }
    if (DEL) for (const r of junk) {
      const { error } = await sb.from(t).delete().eq("id", r.id);
      if (error) console.log(`   delete failed #${r.id}: ${error.message}`);
    }
    console.log(`   cleaned ${upd.length}${DEL ? `, deleted ${junk.length}` : junk.length ? ", junk NOT deleted (add --delete-junk after reviewing)" : ""}`);
  }
}
fs.writeFileSync("/tmp/spam-clean-report.txt", report.join("\n"));
console.log("\nfull report: /tmp/spam-clean-report.txt");
console.log("\nexternal link domains still in the text (top 25). Look for any that are not news, social or science sites:");
Object.entries(domains).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([d, n]) => console.log(String(n).padStart(4), d));

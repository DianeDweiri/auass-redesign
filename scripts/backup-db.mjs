import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import fs from "fs";

const dir = `${process.env.HOME}/auass-db-backup/${new Date().toISOString().slice(0, 10)}`;
fs.mkdirSync(dir, { recursive: true });
const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: ws } }
);
for (const t of ["news", "articles", "events", "albums", "photos", "publications", "library_items", "reference_pages", "payments"]) {
  const rows = [];
  let failed = false;
  for (let from = 0; ; from += 500) {
    const { data, error } = await sb.from(t).select("*").order("id", { ascending: true }).range(from, from + 499);
    if (error) { console.log(`${t.padEnd(16)} cannot read: ${error.message}`); failed = true; break; }
    rows.push(...data);
    if (data.length < 500) break;
  }
  if (!failed) { fs.writeFileSync(`${dir}/${t}.json`, JSON.stringify(rows)); console.log(`${t.padEnd(16)} ${rows.length} rows`); }
}
console.log("saved in", dir);

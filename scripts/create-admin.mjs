import { createClient } from "@supabase/supabase-js";
import ws from "ws";
import { randomBytes, scryptSync } from "crypto";

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const pw = process.env.ADMIN_PW || "";
if (!/^\S+@\S+\.\S+$/.test(email)) { console.log("Invalid email"); process.exit(1); }
if (pw.length < 12) { console.log("The password must be at least 12 characters"); process.exit(1); }
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) { console.log("SUPABASE_SERVICE_ROLE_KEY is empty in .env.local"); process.exit(1); }
const salt = randomBytes(16);
const hash = `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}`;
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }, realtime: { transport: ws },
});
const { error } = await sb.from("admin_users").upsert({ email, password_hash: hash }, { onConflict: "email" });
console.log(error ? "failed: " + error.message : `admin saved: ${email} (run this again with the same email to change the password)`);

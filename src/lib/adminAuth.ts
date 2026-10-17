import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { admin } from "./supabaseAdmin";

const COOKIE = "auass_admin";
const MAX_AGE = 8 * 60 * 60; // seconds
const WINDOW = 15 * 60 * 1000;

function secret(): string {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET is missing or too short");
  return s;
}

// stored format: scrypt$<salt hex>$<hash hex> (scripts/create-admin.mjs writes the same format)
function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}`;
}
function checkPassword(pw: string, stored: string): boolean {
  const [alg, saltHex, hashHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(pw, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
let dummy: string | null = null;
const dummyHash = () => (dummy ??= hashPassword("not-a-real-password"));

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");
function makeSession(email: string): string {
  const payload = Buffer.from(JSON.stringify({ e: email, x: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
function readSession(value: string | undefined): string | null {
  if (!value) return null;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { e, x } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof e === "string" && typeof x === "number" && x > Date.now() ? e : null;
  } catch {
    return null;
  }
}

// brute-force limiter (kept in memory, so it resets when the server restarts)
const fails = new Map<string, { n: number; reset: number }>();
const isBlocked = (key: string, limit: number) => {
  const f = fails.get(key);
  return !!f && f.reset > Date.now() && f.n >= limit;
};
const addFail = (key: string) => {
  const f = fails.get(key), now = Date.now();
  if (f && f.reset > now) f.n++;
  else fails.set(key, { n: 1, reset: now + WINDOW });
};

export async function login(emailRaw: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const email = emailRaw.trim().toLowerCase();
  if (email.length > 200 || password.length > 200) return { ok: false, error: "البريد أو كلمة المرور غير صحيحة." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const kIp = `ip:${ip}`, kAcc = `acc:${email}`;
  if (isBlocked(kIp, 20) || isBlocked(kAcc, 8)) return { ok: false, error: "محاولات كثيرة. حاول بعد 15 دقيقة." };

  const { data } = await admin.from("admin_users").select("email,password_hash").eq("email", email).maybeSingle();
  const ok = checkPassword(password, data?.password_hash ?? dummyHash());
  if (!data || !ok) {
    addFail(kIp);
    addFail(kAcc);
    return { ok: false, error: "البريد أو كلمة المرور غير صحيحة." };
  }
  let value: string;
  try {
    value = makeSession(email);
  } catch {
    return { ok: false, error: "إعداد الخادم ناقص (ADMIN_SESSION_SECRET)." };
  }
  fails.delete(kIp);
  fails.delete(kAcc);
  const store = await cookies();
  store.set(COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: MAX_AGE });
  return { ok: true };
}

export async function logout() {
  const store = await cookies();
  store.set(COOKIE, "", { httpOnly: true, path: "/admin", maxAge: 0 });
}

// the account must still exist in admin_users, so deleting a row logs that person out at once
export async function getAdmin(): Promise<string | null> {
  const store = await cookies();
  const email = readSession(store.get(COOKIE)?.value);
  if (!email) return null;
  const { data } = await admin.from("admin_users").select("email").eq("email", email).maybeSingle();
  return data ? email : null;
}

export async function requireAdmin(): Promise<string> {
  const email = await getAdmin();
  if (!email) redirect("/admin/login");
  return email;
}

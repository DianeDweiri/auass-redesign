import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    let ok = false;
    try { ok = new URL(origin).host === host; } catch {}
    if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await getAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "لم يتم اختيار ملف" }, { status: 400 });
  if (file.size > 45 * 1024 * 1024) return NextResponse.json({ error: "الملف أكبر من 45 ميغابايت. ارفعه في مكان آخر والصق رابطه." }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 4).toString("latin1") !== "%PDF") return NextResponse.json({ error: "الملف ليس PDF صالحًا" }, { status: 400 });

  const base = file.name.replace(/\.pdf$/i, "").normalize("NFKD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "file";
  const name = `admin/files/${new Date().toISOString().slice(0, 10)}-${randomBytes(4).toString("hex")}-${base}.pdf`;
  const { error } = await admin.storage.from("content").upload(name, buf, { contentType: "application/pdf", upsert: false });
  if (error) return NextResponse.json({ error: "تعذر رفع الملف: " + error.message }, { status: 500 });
  return NextResponse.json({ url: admin.storage.from("content").getPublicUrl(name).data.publicUrl });
}

import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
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
  if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "الصورة أكبر من 15 ميغابايت" }, { status: 413 });

  let out: Buffer;
  try {
    out = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  } catch {
    return NextResponse.json({ error: "الملف ليس صورة صالحة" }, { status: 400 });
  }
  const name = `admin/${new Date().toISOString().slice(0, 10)}-${randomBytes(6).toString("hex")}.webp`;
  const { error } = await admin.storage.from("content").upload(name, out, { contentType: "image/webp", upsert: false });
  if (error) return NextResponse.json({ error: "تعذر رفع الصورة: " + error.message }, { status: 500 });
  return NextResponse.json({ url: admin.storage.from("content").getPublicUrl(name).data.publicUrl });
}

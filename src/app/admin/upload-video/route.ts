import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
const EXT: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    let ok = false;
    try { ok = new URL(origin).host === host; } catch {}
    if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await getAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const ext = EXT[String(body?.type ?? "")];
  if (!ext) return NextResponse.json({ error: "الصيغة غير مدعومة (MP4 / WebM / MOV فقط)" }, { status: 400 });

  const name = `admin/videos/${new Date().toISOString().slice(0, 10)}-${randomBytes(6).toString("hex")}.${ext}`;
  const { data, error } = await admin.storage.from("content").createSignedUploadUrl(name);
  if (error || !data) return NextResponse.json({ error: "تعذر تجهيز الرفع: " + (error?.message ?? "") }, { status: 500 });
  return NextResponse.json({ signedUrl: data.signedUrl, url: admin.storage.from("content").getPublicUrl(name).data.publicUrl });
}

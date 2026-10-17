"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";

const clean = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\r\n/g, "\n").trim();

export async function saveNews(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  await requireAdmin();
  const id = clean(fd.get("id"));
  const title_ar = clean(fd.get("title_ar"));
  const title_en = clean(fd.get("title_en"));
  const content_ar = clean(fd.get("content_ar"));
  const content_en = clean(fd.get("content_en"));
  const image = clean(fd.get("image_url"));
  const date = clean(fd.get("date"));
  const dateOrig = clean(fd.get("date_orig"));

  if (title_ar.length < 3) return { error: "العنوان بالعربية مطلوب (3 أحرف على الأقل)." };
  if (content_ar.length < 3) return { error: "نص الخبر بالعربية مطلوب." };
  if (title_ar.length > 300 || title_en.length > 300) return { error: "العنوان طويل جدًا." };
  if (content_ar.length > 200000 || content_en.length > 200000) return { error: "النص طويل جدًا." };
  if (image && !/^https:\/\/\S+$/i.test(image)) return { error: "رابط الصورة يجب أن يبدأ بـ https://" };
  if (id && !/^\d+$/.test(id)) return { error: "معرّف غير صالح." };

  const row: Record<string, unknown> = { title_ar, title_en, content_ar, content_en, image_url: image || null };
  if (/^\d{4}-\d{2}-\d{2}$/.test(date) && date !== dateOrig) row.created_at = `${date}T12:00:00Z`;

  const { data, error } = id
    ? await admin.from("news").update(row).eq("id", id).select("id").maybeSingle()
    : await admin.from("news").insert(row).select("id").maybeSingle();
  if (error || !data) return { error: "تعذر الحفظ: " + (error?.message ?? "الخبر غير موجود") };
  redirect(`/admin/news/${data.id}?saved=1`);
}

export async function deleteNews(fd: FormData) {
  await requireAdmin();
  const id = clean(fd.get("id"));
  if (!/^\d+$/.test(id)) return;
  await admin.from("news").delete().eq("id", id);
  redirect("/admin/news?deleted=1");
}

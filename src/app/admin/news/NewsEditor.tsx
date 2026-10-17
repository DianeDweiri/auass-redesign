"use client";
import { useActionState, useRef, useState } from "react";
import RichText from "@/components/RichText";
import { saveNews, deleteNews } from "./actions";

type Row = {
  id: number; title_ar: string; title_en: string | null; content_ar: string; content_en: string | null;
  image_url: string | null; created_at: string; wp_id: number | null;
};

const field = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base outline-none focus:border-amber-400/60";
const tb = "rounded-lg border border-white/15 px-2.5 py-1 text-xs hover:border-amber-400/60 disabled:opacity-50";

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/admin/upload", { method: "POST", body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.url) throw new Error(d.error || "فشل رفع الصورة");
  return d.url as string;
}

function TextEditor({ name, label, value, onChange, dir }: {
  name: string; label: string; value: string; onChange: (v: string) => void; dir: "rtl" | "ltr";
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  function edit(fn: (v: string, s: number, e: number) => { text: string; from: number; to: number }) {
    const el = ref.current;
    if (!el) return;
    const r = fn(el.value, el.selectionStart, el.selectionEnd);
    onChange(r.text);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.from, r.to); });
  }
  const wrap = (before: string, after: string, placeholder: string) =>
    edit((v, s, e) => {
      const sel = v.slice(s, e) || placeholder;
      return { text: v.slice(0, s) + before + sel + after + v.slice(e), from: s + before.length, to: s + before.length + sel.length };
    });
  const addLink = () => {
    const url = window.prompt("الرابط (يبدأ بـ https://)");
    if (!url) return;
    if (!/^https?:\/\/\S+$/i.test(url)) { window.alert("الرابط غير صالح."); return; }
    wrap("[", `](${url.replace(/\)/g, "%29")})`, "نص الرابط");
  };
  const bullets = () =>
    edit((v, s, e) => {
      const start = s === 0 ? 0 : v.lastIndexOf("\n", s - 1) + 1;
      const idx = v.indexOf("\n", e);
      const end = idx === -1 ? v.length : idx;
      const block = v.slice(start, end).split("\n").map((l) => (l.startsWith("- ") ? l : "- " + l)).join("\n");
      return { text: v.slice(0, start) + block + v.slice(end), from: start, to: start + block.length };
    });
  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImage(file);
      edit((v, s, e) => {
        const ins = `\n\n![](${url})\n\n`;
        return { text: v.slice(0, s) + ins + v.slice(e), from: s + ins.length, to: s + ins.length };
      });
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "فشل رفع الصورة");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm text-gray-300">{label}</label>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => wrap("**", "**", "نص غامق")} className={tb}><b>B</b></button>
          <button type="button" onClick={addLink} className={tb}>رابط</button>
          <button type="button" onClick={bullets} className={tb}>قائمة</button>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={tb}>{busy ? "جارٍ الرفع…" : "صورة"}</button>
          <button type="button" onClick={() => setPreview((p) => !p)} className={tb}>{preview ? "تحرير" : "معاينة"}</button>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <textarea
        ref={ref} name={name} dir={dir} rows={14} value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${field} leading-7 ${preview ? "hidden" : ""}`}
      />
      {preview && (
        <div dir={dir} className="min-h-40 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <RichText images text={value} className="leading-8 text-gray-200" />
        </div>
      )}
    </div>
  );
}

export default function NewsEditor({ row, saved }: { row: Row | null; saved: boolean }) {
  const [titleAr, setTitleAr] = useState(row?.title_ar ?? "");
  const [titleEn, setTitleEn] = useState(row?.title_en ?? "");
  const [contentAr, setContentAr] = useState(row?.content_ar ?? "");
  const [contentEn, setContentEn] = useState(row?.content_en ?? "");
  const [image, setImage] = useState(row?.image_url ?? "");
  const [date, setDate] = useState(row?.created_at ? row.created_at.slice(0, 10) : "");
  const [coverBusy, setCoverBusy] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);
  const [state, formAction, pending] = useActionState(saveNews, {} as { error?: string });

  async function onCover(file: File | undefined) {
    if (!file) return;
    setCoverBusy(true);
    try { setImage(await uploadImage(file)); }
    catch (err) { window.alert(err instanceof Error ? err.message : "فشل رفع الصورة"); }
    finally { setCoverBusy(false); if (coverRef.current) coverRef.current.value = ""; }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{row ? "تعديل خبر" : "خبر جديد"}</h1>
        <div className="flex gap-4 text-sm">
          {row && <a href={`/ar/news/${row.id}`} target="_blank" rel="noopener" className="text-amber-300 hover:underline">عرض على الموقع ↗</a>}
          <a href="/admin/news" className="text-gray-400 hover:text-white">← كل الأخبار</a>
        </div>
      </div>

      {saved && <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">تم الحفظ.</p>}

      <form action={formAction} className="space-y-6">
        <input type="hidden" name="id" value={row?.id ?? ""} />
        <input type="hidden" name="date_orig" value={row?.created_at ? row.created_at.slice(0, 10) : ""} />
        <input type="hidden" name="image_url" value={image} />

        <div>
          <label className="mb-1.5 block text-sm text-gray-300">العنوان بالعربية *</label>
          <input name="title_ar" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} required className={field} />
        </div>
        <TextEditor name="content_ar" label="نص الخبر بالعربية *" value={contentAr} onChange={setContentAr} dir="rtl" />

        <div>
          <label className="mb-1.5 block text-sm text-gray-300">Title in English (اختياري)</label>
          <input name="title_en" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} dir="ltr" className={field} />
        </div>
        <TextEditor name="content_en" label="Text in English (اختياري)" value={contentEn} onChange={setContentEn} dir="ltr" />

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="mb-3 text-sm text-gray-300">صورة الغلاف (تظهر في بطاقة الخبر)</p>
          {image && <img src={image} alt="" className="mb-3 max-h-48 rounded-xl border border-white/10" />}
          <input ref={coverRef} type="file" accept="image/*" hidden onChange={(e) => onCover(e.target.files?.[0])} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => coverRef.current?.click()} disabled={coverBusy} className={tb}>{coverBusy ? "جارٍ الرفع…" : image ? "تغيير الصورة" : "رفع صورة"}</button>
            {image && <button type="button" onClick={() => setImage("")} className={tb}>إزالة</button>}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm text-gray-300">التاريخ (اختياري، الافتراضي اليوم)</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} name="date" dir="ltr" className={`${field} max-w-48`} />
        </div>

        {state?.error && <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}

        <button disabled={pending} className="rounded-xl bg-amber-400 px-8 py-3 font-semibold text-[#050816] hover:bg-amber-300 disabled:opacity-60">
          {pending ? "جارٍ الحفظ…" : "حفظ"}
        </button>
      </form>

      {row && (
        <form
          action={deleteNews}
          onSubmit={(e) => { if (!window.confirm("حذف هذا الخبر نهائيًا؟")) e.preventDefault(); }}
          className="mt-10 border-t border-white/10 pt-6"
        >
          <input type="hidden" name="id" value={row.id} />
          {row.wp_id && <p className="mb-3 text-sm text-amber-200">تنبيه: هذا الخبر له رابط قديم على الموقع السابق. حذفه سيجعل الرابط القديم يعطي صفحة غير موجودة.</p>}
          <button className="rounded-xl border border-red-500/40 px-5 py-2.5 text-sm text-red-300 hover:bg-red-500/10">حذف الخبر</button>
        </form>
      )}
    </div>
  );
}

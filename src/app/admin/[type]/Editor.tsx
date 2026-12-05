"use client";
import { useActionState, useRef, useState } from "react";
import RichText from "@/components/RichText";
import type { ContentType } from "@/lib/adminConfig";
import { saveContent, deleteContent } from "./actions";

type Row = Record<string, unknown>;
type Vals = Record<string, string | boolean>;

const input = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base outline-none focus:border-amber-400/60";
const tb = "rounded-lg border border-white/15 px-2.5 py-1 text-xs hover:border-amber-400/60 disabled:opacity-50";
const box = "rounded-2xl border border-white/10 bg-white/[0.03] p-4";
const lab = "mb-1.5 block text-sm text-gray-300";

async function upload(endpoint: string, file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch(endpoint, { method: "POST", body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.url) throw new Error(d.error || "فشل الرفع");
  return d.url as string;
}

async function uploadVideo(file: File): Promise<string> {
  if (file.size > 50 * 1024 * 1024) throw new Error("الفيديو أكبر من 50 ميغابايت. ارفعه على يوتيوب والصق الرابط.");
  const r = await fetch("/admin/upload-video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: file.type }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.signedUrl) throw new Error(d.error || "فشل الرفع");
  const fd = new FormData();
  fd.append("cacheControl", "31536000");
  fd.append("", file);
  const p = await fetch(d.signedUrl, { method: "PUT", headers: { "x-upsert": "false" }, body: fd });
  if (!p.ok) throw new Error("فشل الرفع (" + p.status + ")");
  return d.url as string;
}

function initial(cfg: ContentType, row: Row | null): Vals {
  const v: Vals = {};
  for (const f of cfg.fields) {
    const raw = row ? row[f.name] : undefined;
    if (f.kind === "bool") v[f.name] = row ? raw === true : f.def === true;
    else if (f.kind === "date") v[f.name] = typeof raw === "string" ? raw.slice(0, 10) : "";
    else if (raw === null || raw === undefined) v[f.name] = row || f.def === undefined ? "" : String(f.def);
    else v[f.name] = String(raw);
  }
  return v;
}

function RichField({ name, label, value, onChange, dir, onImages, onVideos }: {
  name: string; label: string; value: string; onChange: (v: string) => void; dir: "rtl" | "ltr";
  onImages?: (urls: string[]) => void; onVideos?: (urls: string[]) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const vidRef = useRef<HTMLInputElement>(null);
  const [vbusy, setVbusy] = useState("");

  function insertVideos(urls: string[]) {
    const ins = urls.map((u) => `\n\n@[video](${u})\n\n`).join("");
    edit((v, s, e) => ({ text: v.slice(0, s) + ins + v.slice(e), from: s + ins.length, to: s + ins.length }));
    onVideos?.(urls);
  }
  async function onVideoFiles(files: FileList | null) {
    const list = Array.from(files ?? []);
    if (!list.length) return;
    const urls: string[] = [];
    try {
      for (let i = 0; i < list.length; i++) {
        setVbusy(`${i + 1}/${list.length}`);
        try { urls.push(await uploadVideo(list[i])); }
        catch (err) { window.alert((err instanceof Error ? err.message : "فشل رفع الفيديو") + " — " + list[i].name); }
      }
      if (urls.length) insertVideos(urls);
    } finally { setVbusy(""); if (vidRef.current) vidRef.current.value = ""; }
  }
  const addVideoLink = () => {
    const url = window.prompt("رابط الفيديو (YouTube / Instagram / Facebook / TikTok / Vimeo)")?.trim();
    if (!url) return;
    if (!/^https:\/\/\S+$/i.test(url)) { window.alert("الرابط يجب أن يبدأ بـ https://"); return; }
    insertVideos([url]);
  };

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
  async function onFiles(files: FileList | null) {
    const list = Array.from(files ?? []);
    if (!list.length) return;
    setBusy(true);
    const urls: string[] = [];
    try {
      for (const file of list) {
        try { urls.push(await upload("/admin/upload", file)); }
        catch (err) { window.alert((err instanceof Error ? err.message : "فشل رفع الصورة") + " — " + file.name); }
      }
      if (urls.length) {
        const ins = urls.map((u) => `\n\n![](${u})\n\n`).join("");
        edit((v, s, e) => ({ text: v.slice(0, s) + ins + v.slice(e), from: s + ins.length, to: s + ins.length }));
        onImages?.(urls);
      }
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
          <button type="button" onClick={() => vidRef.current?.click()} disabled={!!vbusy} className={tb}>{vbusy ? `جارٍ الرفع ${vbusy}…` : "فيديو"}</button>
          <button type="button" onClick={addVideoLink} className={tb}>رابط فيديو</button>
          <button type="button" onClick={() => setPreview((p) => !p)} className={tb}>{preview ? "تحرير" : "معاينة"}</button>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      <input ref={vidRef} type="file" accept="video/mp4,video/webm,video/quicktime" multiple hidden onChange={(e) => onVideoFiles(e.target.files)} />
      <textarea
        ref={ref} name={name} dir={dir} rows={14} value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${input} leading-7 ${preview ? "hidden" : ""}`}
      />
      {preview && (
        <div dir={dir} className="min-h-40 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <RichText images text={value} className="leading-8 text-gray-200" />
        </div>
      )}
    </div>
  );
}

function ImageField({ name, label, value, onChange }: { name: string; label: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try { onChange(await upload("/admin/upload", file)); }
    catch (err) { window.alert(err instanceof Error ? err.message : "فشل رفع الصورة"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  }
  return (
    <div className={box}>
      <p className="mb-3 text-sm text-gray-300">{label}</p>
      {value && <img src={value} alt="" className="mb-3 max-h-48 rounded-xl border border-white/10" />}
      <input type="hidden" name={name} value={value} />
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={tb}>{busy ? "جارٍ الرفع…" : value ? "تغيير الصورة" : "رفع صورة"}</button>
        {value && <button type="button" onClick={() => onChange("")} className={tb}>إزالة</button>}
      </div>
    </div>
  );
}

function FileField({ name, label, value, onChange, help }: { name: string; label: string; value: string; onChange: (v: string) => void; help?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try { onChange(await upload("/admin/upload-file", file)); }
    catch (err) { window.alert(err instanceof Error ? err.message : "فشل رفع الملف"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  }
  return (
    <div className={box}>
      <p className="mb-1 text-sm text-gray-300">{label}</p>
      {help && <p className="mb-3 text-xs text-gray-500">{help}</p>}
      <input ref={ref} type="file" accept="application/pdf" hidden onChange={(e) => pick(e.target.files?.[0])} />
      <input name={name} value={value} onChange={(e) => onChange(e.target.value)} dir="ltr" placeholder="https://..." className={`${input} mb-3`} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className={tb}>{busy ? "جارٍ الرفع…" : "رفع ملف PDF"}</button>
        {value && <a href={value} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-300 hover:underline">فتح الملف الحالي ↗</a>}
      </div>
    </div>
  );
}

export default function Editor({ cfg, row, saved }: { cfg: ContentType; row: Row | null; saved: boolean }) {
  const [vals, setVals] = useState<Vals>(() => initial(cfg, row));
  const [state, formAction, pending] = useActionState(saveContent, {} as { error?: string });
  const set = (name: string, v: string | boolean) => setVals((p) => ({ ...p, [name]: v }));
  const str = (name: string) => String(vals[name] ?? "");
  const id = row ? String(row.id) : "";
  const viewHref = cfg.view ? (cfg.view.includes("{id}") ? (row ? cfg.view.replace("{id}", id) : null) : cfg.view) : null;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{row ? "تعديل" : "إضافة"} {cfg.single}</h1>
        <div className="flex gap-4 text-sm">
          {viewHref && <a href={viewHref} target="_blank" rel="noopener noreferrer" className="text-amber-300 hover:underline">عرض على الموقع ↗</a>}
          <a href={`/admin/${cfg.key}`} className="text-gray-400 hover:text-white">← {cfg.label}</a>
        </div>
      </div>

      {saved && <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">تم الحفظ.</p>}

      <form action={formAction} className="space-y-6">
        <input type="hidden" name="_section" value={cfg.key} />
        <input type="hidden" name="id" value={id} />

        {cfg.fields.map((f) => {
          const label = f.label + (f.required ? " *" : "");
          switch (f.kind) {
            case "text":
              return (
                <div key={f.name}>
                  <label className={lab}>{label}</label>
                  <input name={f.name} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} dir={f.dir ?? "rtl"} required={f.required} maxLength={f.max ?? 300} className={input} />
                </div>
              );
            case "area":
              return (
                <div key={f.name}>
                  <label className={lab}>{label}</label>
                  <textarea name={f.name} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} dir={f.dir ?? "rtl"} rows={4} maxLength={f.max ?? 2000} className={`${input} leading-7`} />
                </div>
              );
            case "rich":
              return (
                <RichField
                  key={f.name} name={f.name} label={label} value={str(f.name)} onChange={(v) => set(f.name, v)} dir={f.dir ?? "rtl"}
                  onVideos={f.name.endsWith("_ar") && cfg.fields.some((x) => x.name === f.name.replace(/_ar$/, "_en")) ? (urls) => {
                    const k = f.name.replace(/_ar$/, "_en");
                    const cur = str(k);
                    const add = urls.filter((u) => !cur.includes(u)).map((u) => `@[video](${u})`).join("\n\n");
                    if (add) set(k, (cur.trim() ? cur.trim() + "\n\n" : "") + add);
                  } : undefined}
                  onImages={f.name.endsWith("_ar") && cfg.fields.some((x) => x.name === f.name.replace(/_ar$/, "_en")) ? (urls) => {
                    const k = f.name.replace(/_ar$/, "_en");
                    const cur = str(k);
                    const add = urls.filter((u) => !cur.includes(u)).map((u) => `![](${u})`).join("\n\n");
                    if (add) set(k, (cur.trim() ? cur.trim() + "\n\n" : "") + add);
                  } : undefined}
                />
              );
            case "image":
              return <ImageField key={f.name} name={f.name} label={label} value={str(f.name)} onChange={(v) => set(f.name, v)} />;
            case "file":
              return <FileField key={f.name} name={f.name} label={label} value={str(f.name)} onChange={(v) => set(f.name, v)} help={f.help} />;
            case "date":
              return (
                <div key={f.name}>
                  <label className={lab}>{label}</label>
                  <input type="hidden" name={`orig:${f.name}`} value={row && typeof row[f.name] === "string" ? String(row[f.name]).slice(0, 10) : ""} />
                  <input type="date" name={f.name} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} dir="ltr" className={`${input} max-w-52`} />
                </div>
              );
            case "select":
              return (
                <div key={f.name}>
                  <label className={lab}>{label}</label>
                  <select name={f.name} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} required={f.required} className={`${input} max-w-72`}>
                    <option value="">{f.required ? "اختر…" : "—"}</option>
                    {f.options?.map((o) => <option key={o.value} value={o.value} className="bg-[#050816]">{o.label}</option>)}
                  </select>
                </div>
              );
            case "number":
              return (
                <div key={f.name}>
                  <label className={lab}>{label}</label>
                  <input type="number" name={f.name} value={str(f.name)} onChange={(e) => set(f.name, e.target.value)} dir="ltr" className={`${input} max-w-40`} />
                </div>
              );
            case "bool":
              return (
                <label key={f.name} className={`${box} flex cursor-pointer items-center gap-3 text-sm`}>
                  <input type="checkbox" name={f.name} checked={vals[f.name] === true} onChange={(e) => set(f.name, e.target.checked)} className="h-5 w-5 accent-amber-400" />
                  {f.label}
                </label>
              );
            default:
              return null;
          }
        })}

        {state?.error && <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}

        <button disabled={pending} className="rounded-xl bg-amber-400 px-8 py-3 font-semibold text-[#050816] hover:bg-amber-300 disabled:opacity-60">
          {pending ? "جارٍ الحفظ…" : "حفظ"}
        </button>
      </form>

      {row && (
        <form
          action={deleteContent}
          onSubmit={(e) => { if (!window.confirm("حذف هذا العنصر نهائيًا؟")) e.preventDefault(); }}
          className="mt-10 border-t border-white/10 pt-6"
        >
          <input type="hidden" name="_section" value={cfg.key} />
          <input type="hidden" name="id" value={id} />
          {row.wp_id != null && <p className="mb-3 text-sm text-amber-200">تنبيه: له رابط قديم على الموقع السابق. حذفه سيجعل الرابط القديم يعطي صفحة غير موجودة.</p>}
          <button className="rounded-xl border border-red-500/40 px-5 py-2.5 text-sm text-red-300 hover:bg-red-500/10">حذف</button>
        </form>
      )}
    </div>
  );
}

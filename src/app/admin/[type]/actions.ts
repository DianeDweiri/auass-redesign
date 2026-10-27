"use server";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";
import { getType, type Field } from "@/lib/adminConfig";

type State = { error?: string };
type Read = { skip?: true; value?: unknown; error?: string };

const ID = {
  int: /^\d+$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
};
const clean = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\r\n/g, "\n").trim();

// every value is checked against the field's definition; only configured columns are ever written
function readField(f: Field, fd: FormData): Read {
  const raw = clean(fd.get(f.name));
  const need: Read = { error: `الحقل «${f.label}» مطلوب.` };
  switch (f.kind) {
    case "text":
      if (f.required && raw.length < 2) return need;
      if (raw.length > (f.max ?? 300)) return { error: `«${f.label}» طويل جدًا.` };
      return { value: raw };
    case "area":
      if (raw.length > (f.max ?? 2000)) return { error: `«${f.label}» طويل جدًا.` };
      return { value: raw };
    case "rich":
      if (f.required && raw.length < 3) return need;
      if (raw.length > 200000) return { error: `«${f.label}» طويل جدًا.` };
      return { value: raw };
    case "image":
    case "file":
      if (!raw) return f.required ? need : { value: null };
      if (raw.length > 2000 || !/^https:\/\/\S+$/i.test(raw)) return { error: `«${f.label}»: الرابط يجب أن يبدأ بـ https://` };
      return { value: raw };
    case "date":
      if (!raw) return f.ts ? { skip: true } : f.required ? need : { value: null };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(raw))) return { error: `«${f.label}»: تاريخ غير صالح.` };
      if (f.ts) return raw === clean(fd.get("orig:" + f.name)) ? { skip: true } : { value: `${raw}T12:00:00Z` };
      return { value: raw };
    case "select":
      if (!raw) return f.required ? need : { value: "" };
      if (!f.options?.some((o) => o.value === raw)) return { error: `«${f.label}»: قيمة غير صالحة.` };
      return { value: raw };
    case "number":
      if (!raw) return { value: null };
      if (!/^-?\d{1,9}$/.test(raw)) return { error: `«${f.label}»: يجب أن يكون رقمًا صحيحًا.` };
      return { value: Number(raw) };
    case "bool":
      return { value: fd.get(f.name) === "on" };
    default:
      return { skip: true };
  }
}

export async function saveContent(_prev: State, fd: FormData): Promise<State> {
  await requireAdmin();
  const cfg = getType(clean(fd.get("_section")));
  if (!cfg) return { error: "نوع غير معروف." };
  const id = clean(fd.get("id"));
  if (id && !ID[cfg.idKind].test(id)) return { error: "معرّف غير صالح." };

  const row: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    const r = readField(f, fd);
    if (r.error) return { error: r.error };
    if (!r.skip) row[f.name] = r.value;
  }

  const { data, error } = id
    ? await admin.from(cfg.table).update(row).eq("id", id).select("id").maybeSingle()
    : await admin.from(cfg.table).insert(row).select("id").maybeSingle();
  if (error || !data) return { error: "تعذر الحفظ: " + (error?.message ?? "العنصر غير موجود") };
  redirect(`/admin/${cfg.key}/${data.id}?saved=1`);
}

export async function deleteContent(fd: FormData) {
  await requireAdmin();
  const cfg = getType(clean(fd.get("_section")));
  const id = clean(fd.get("id"));
  if (!cfg || !ID[cfg.idKind].test(id)) return;
  await admin.from(cfg.table).delete().eq("id", id);
  redirect(`/admin/${cfg.key}?deleted=1`);
}

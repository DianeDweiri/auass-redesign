import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";
import { CONTENT_TYPES } from "@/lib/adminConfig";

export default async function AdminHome() {
  await requireAdmin();
  const counts = await Promise.all(
    CONTENT_TYPES.map(async (t) => {
      const { count } = await admin.from(t.table).select("id", { count: "exact", head: true });
      return count ?? 0;
    })
  );
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">لوحة التحكم</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CONTENT_TYPES.map((t, i) => (
          <div key={t.key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h2 className="text-lg font-semibold">{t.label}</h2>
            <p className="mt-1 text-3xl font-bold text-amber-300">{counts[i].toLocaleString("ar-EG")}</p>
            <div className="mt-4 flex gap-3 text-sm">
              <a href={`/admin/${t.key}`} className="rounded-lg border border-white/15 px-3 py-1.5 hover:border-amber-400/50">القائمة</a>
              <a href={`/admin/${t.key}/new`} className="rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-[#050816] hover:bg-amber-300">+ جديد</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

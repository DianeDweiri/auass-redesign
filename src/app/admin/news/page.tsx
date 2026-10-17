import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";
import Pagination from "@/components/Pagination";

const SIZE = 25;
type Row = { id: number; title_ar: string; created_at: string; wp_id: number | null };

export default async function AdminNewsList({
  searchParams,
}: { searchParams: Promise<{ page?: string; q?: string; deleted?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1") || 1);
  const q = (sp.q ?? "").replace(/[%_]/g, " ").trim().slice(0, 80);

  let query = admin
    .from("news")
    .select("id,title_ar,created_at,wp_id", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * SIZE, page * SIZE - 1);
  if (q) query = query.ilike("title_ar", `%${q}%`);
  const { data, count, error } = await query;
  const rows = (data ?? []) as Row[];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">الأخبار <span className="text-base font-normal text-gray-400">({(count ?? 0).toLocaleString("ar-EG")})</span></h1>
        <a href="/admin/news/new" className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#050816] hover:bg-amber-300">+ خبر جديد</a>
      </div>

      {sp.deleted && <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">تم حذف الخبر.</p>}
      {error && <p className="mb-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">تعذر تحميل الأخبار: {error.message}</p>}

      <form className="mb-6 flex gap-2">
        <input name="q" defaultValue={q} placeholder="ابحث في العناوين…" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-base outline-none focus:border-amber-400/60" />
        <button className="rounded-xl border border-white/15 px-5 hover:border-amber-400/50">بحث</button>
      </form>

      <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        {rows.map((r) => (
          <li key={r.id}>
            <a href={`/admin/news/${r.id}`} className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-white/[0.05]">
              <span className="line-clamp-2 font-medium">{r.title_ar}</span>
              <span className="flex shrink-0 items-center gap-3 text-xs text-gray-400">
                {r.wp_id && <span className="rounded-full border border-white/15 px-2 py-0.5">قديم</span>}
                {new Date(r.created_at).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" })}
              </span>
            </a>
          </li>
        ))}
        {!rows.length && <li className="px-4 py-8 text-center text-gray-500">لا توجد نتائج.</li>}
      </ul>

      <Pagination page={page} total={count ?? 0} size={SIZE} ar href={(p) => `/admin/news?page=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}`} />
    </div>
  );
}

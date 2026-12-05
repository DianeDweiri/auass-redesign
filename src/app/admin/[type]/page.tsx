import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { admin } from "@/lib/supabaseAdmin";
import { getType } from "@/lib/adminConfig";
import Pagination from "@/components/Pagination";

const SIZE = 25;

export default async function AdminList({
  params, searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ page?: string; q?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const { type } = await params;
  const cfg = getType(type);
  if (!cfg) notFound();
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1") || 1);
  const q = (sp.q ?? "").replace(/[%_]/g, " ").trim().slice(0, 80);

  const cols = [...new Set(["id", cfg.titleCol, cfg.dateCol, cfg.badgeCol, cfg.hasWp ? "wp_id" : null, cfg.publishedCol].filter(Boolean) as string[])].join(",");
  const orderCol = cfg.order?.col ?? cfg.dateCol ?? "id";
  const asc = cfg.order ? !!cfg.order.asc : false;
  let query = admin
    .from(cfg.table)
    .select(cols, { count: "exact" })
    .order(orderCol, { ascending: asc, nullsFirst: false })
    .range((page - 1) * SIZE, page * SIZE - 1);
  if (q) query = query.ilike(cfg.titleCol, `%${q}%`);
  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Record<string, unknown>[];

  const badgeOptions = cfg.badgeCol ? cfg.fields.find((f) => f.name === cfg.badgeCol)?.options ?? [] : [];
  const pill = "rounded-full border border-white/15 px-2 py-0.5";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {cfg.label} <span className="text-base font-normal text-gray-400">({(count ?? 0).toLocaleString("en-US")})</span>
        </h1>
        <a href={`/admin/${cfg.key}/new`} className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#050816] hover:bg-amber-300">+ {cfg.single} جديد</a>
      </div>

      {sp.deleted && <p className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">تم الحذف.</p>}
      {error && <p className="mb-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">تعذر التحميل: {error.message}</p>}

      <form className="mb-6 flex gap-2">
        <input name="q" defaultValue={q} placeholder="ابحث في العناوين…" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-base outline-none focus:border-amber-400/60" />
        <button className="rounded-xl border border-white/15 px-5 hover:border-amber-400/50">بحث</button>
      </form>

      <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        {rows.map((r) => {
          const badge = cfg.badgeCol ? badgeOptions.find((o) => o.value === r[cfg.badgeCol as string])?.label : null;
          const dateRaw = cfg.dateCol ? r[cfg.dateCol] : null;
          return (
            <li key={String(r.id)}>
              <a href={`/admin/${cfg.key}/${r.id}`} className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-white/[0.05]">
                <span className="line-clamp-2 font-medium">{String(r[cfg.titleCol] ?? "")}</span>
                <span className="flex shrink-0 flex-wrap items-center justify-end gap-2 text-xs text-gray-400">
                  {cfg.publishedCol && r[cfg.publishedCol] === false && <span className={`${pill} border-amber-400/40 text-amber-300`}>مخفي</span>}
                  {badge && <span className={pill}>{badge}</span>}
                  {cfg.hasWp && r.wp_id != null && <span className={pill}>قديم</span>}
                  {typeof dateRaw === "string" && dateRaw && new Date(dateRaw).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                </span>
              </a>
            </li>
          );
        })}
        {!rows.length && <li className="px-4 py-8 text-center text-gray-500">لا توجد نتائج.</li>}
      </ul>

      <Pagination page={page} total={count ?? 0} size={SIZE} ar latin href={(p) => `/admin/${cfg.key}?page=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}`} />
    </div>
  );
}

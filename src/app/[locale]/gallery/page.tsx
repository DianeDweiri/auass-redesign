import { getAlbumsPage } from "@/lib/gallery";
import Pagination from "@/components/Pagination";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "معرض الصور | Photo Gallery" };
const SIZE = 12;

export default async function GalleryPage({
  params, searchParams,
}: { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> }) {
  const { locale } = await params;
  const sp = await searchParams;
  const ar = locale === "ar";
  const page = Math.max(1, parseInt(sp.page ?? "1") || 1);
  const { items, total } = await getAlbumsPage(page, SIZE);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 md:py-24">
      <h1 className="text-center text-3xl font-bold md:text-4xl">{ar ? "معرض الصور" : "Photo Gallery"}</h1>
      <div className="mx-auto mb-14 mt-5 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      {items.length === 0 ? (
        <p className="text-center text-gray-500">{ar ? "لا توجد ألبومات حاليًا." : "No albums yet."}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <a
              key={a.id}
              href={`/${locale}/gallery/${a.id}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40"
            >
              <div className="aspect-[4/3] overflow-hidden bg-white/5">
                {a.cover_url && (
                  <img src={a.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
              </div>
              <div className="p-5">
                <p className="mb-1 text-xs text-amber-300/80">
                  {fmtDate(a.created_at, locale)} · {a.photo_count.toLocaleString(ar ? "ar-EG" : "en")} {ar ? "صورة" : "photos"}
                </p>
                <h2 className="line-clamp-2 font-semibold leading-snug transition-colors group-hover:text-amber-300">
                  {(ar ? a.title_ar : a.title_en) || a.title_ar}
                </h2>
              </div>
            </a>
          ))}
        </div>
      )}
      <Pagination page={page} total={total} size={SIZE} ar={ar} href={(p) => `/${locale}/gallery?page=${p}`} />
    </main>
  );
}

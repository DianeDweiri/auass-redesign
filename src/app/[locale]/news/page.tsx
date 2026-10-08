import { getNewsPage } from "@/lib/news";
import ContentCard from "@/components/ContentCard";
import Pagination from "@/components/Pagination";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "الأخبار | News" };
const SIZE = 12;

export default async function NewsPage({
  params, searchParams,
}: { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> }) {
  const { locale } = await params;
  const sp = await searchParams;
  const ar = locale === "ar";
  const page = Math.max(1, parseInt(sp.page ?? "1") || 1);
  const { items, total } = await getNewsPage(page, SIZE);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 md:py-24">
      <h1 className="text-center text-3xl font-bold md:text-4xl">{ar ? "الأخبار" : "News"}</h1>
      <div className="mx-auto mb-14 mt-5 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      {items.length === 0 ? (
        <p className="text-center text-gray-500">{ar ? "لا توجد أخبار حاليًا." : "No news available yet."}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((n) => (
            <ContentCard
              key={n.id}
              ar={ar}
              href={`/${locale}/news/${n.id}`}
              image={n.image_url}
              title={(ar ? n.title_ar : n.title_en) || n.title_ar}
              date={fmtDate(n.created_at, locale)}
              text={excerpt(ar ? n.content_ar : n.content_en) || excerpt(n.content_ar)}
            />
          ))}
        </div>
      )}
      <Pagination page={page} total={total} size={SIZE} ar={ar} href={(p) => `/${locale}/news?page=${p}`} />
    </main>
  );
}

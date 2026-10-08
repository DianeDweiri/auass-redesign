import { getArticlesPage } from "@/lib/articles";
import ContentCard from "@/components/ContentCard";
import Pagination from "@/components/Pagination";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "مقالات | Articles" };
const SIZE = 12;

export default async function ArticlesPage({
  params, searchParams,
}: { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> }) {
  const { locale } = await params;
  const sp = await searchParams;
  const ar = locale === "ar";
  const page = Math.max(1, parseInt(sp.page ?? "1") || 1);
  const { items, total } = await getArticlesPage(page, SIZE);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 md:py-24">
      <h1 className="text-center text-3xl font-bold md:text-4xl">{ar ? "المقالات" : "Articles"}</h1>
      <div className="mx-auto mb-14 mt-5 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      {items.length === 0 ? (
        <p className="text-center text-gray-500">{ar ? "لا توجد مقالات حاليًا." : "No articles yet."}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <ContentCard
              key={a.id}
              ar={ar}
              href={`/${locale}/articles/${a.id}`}
              image={a.image_url}
              title={(ar ? a.title_ar : a.title_en) || a.title_ar}
              date={[fmtDate(a.created_at, locale), a.author].filter(Boolean).join(" · ")}
              text={excerpt(ar ? a.content_ar : a.content_en) || excerpt(a.content_ar)}
            />
          ))}
        </div>
      )}
      <Pagination page={page} total={total} size={SIZE} ar={ar} href={(p) => `/${locale}/articles?page=${p}`} />
    </main>
  );
}

import { getLatestNews } from "@/lib/news";
import ContentCard from "@/components/ContentCard";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "الأخبار | News" };

export default async function NewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const items = await getLatestNews();
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-24">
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
    </main>
  );
}

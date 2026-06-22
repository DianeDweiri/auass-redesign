import { getLatestNews } from "@/lib/news";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "أخبار | News" };

export default async function NewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const news = await getLatestNews();
  const t = await getTranslations({ locale, namespace: "news" });

  return (
    <main className="px-6 py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-4">{t("title")}</h1>
      <p className="text-center text-gray-400 mb-16">
        {locale === "ar"
          ? "كل آخر الأخبار والمستجدات من الاتحاد العربي لعلوم الفضاء والفلك."
          : "All the latest news and updates from AUASS."}
      </p>

      {news.length === 0 ? (
        <p className="text-center text-gray-500">
          {locale === "ar" ? "لا توجد أخبار حاليًا." : "No news available yet."}
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => {
            const title = locale === "ar" ? item.title_ar : item.title_en;
            const content = locale === "ar" ? item.content_ar : item.content_en;
            const date = new Date(item.created_at).toLocaleDateString(
              locale === "ar" ? "ar-EG" : "en-US",
              { year: "numeric", month: "long", day: "numeric" }
            );

            return (
              <article
                key={item.id}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 overflow-hidden flex flex-col"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs text-blue-400 mb-2">{date}</p>
                  <h2 className="text-lg font-semibold mb-3">{title}</h2>
                  <p className="text-sm text-gray-300 leading-relaxed flex-1">{content}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

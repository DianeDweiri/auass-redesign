import { getLatestArticles } from "@/lib/articles";

export const metadata = { title: "مقالات | Articles" };

export default async function ArticlesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const articles = await getLatestArticles();

  return (
    <main className="px-6 py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center">{ar ? "المقالات" : "Articles"}</h1>
      <div className="mx-auto mt-5 mb-14 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

      {articles.length === 0 ? (
        <p className="text-center text-gray-500">{ar ? "لا توجد مقالات حاليًا." : "No articles yet."}</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((a) => {
            const title = (ar ? a.title_ar : a.title_en) || a.title_ar;
            const body = (ar ? a.content_ar : a.content_en) || a.content_ar || "";
            return (
              <a
                key={a.id}
                href={`/${locale}/articles/${a.id}`}
                className="group rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden transition-all hover:border-amber-400/40 hover:-translate-y-1"
              >
                {a.image_url && <img src={a.image_url} alt={title} className="w-full h-44 object-cover" />}
                <div className="p-6">
                  <p className="text-xs text-amber-300/80 mb-2">
                    {new Date(a.created_at).toLocaleDateString(ar ? "ar-EG" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
                    {a.author ? ` · ${a.author}` : ""}
                  </p>
                  <h2 className="text-lg font-semibold mb-3 group-hover:text-amber-300 transition-colors">{title}</h2>
                  <p className="text-sm text-gray-300 line-clamp-3 leading-relaxed">{body}</p>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </main>
  );
}

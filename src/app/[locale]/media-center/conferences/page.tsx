import { getAllConferences } from "@/lib/conferences";

export const metadata = { title: "مؤتمرات علمية | Conferences" };

export default async function ConferencesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const conferences = await getAllConferences();

  return (
    <main className="px-6 py-14 md:py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-16">
        {locale === "ar" ? "مؤتمرات علمية" : "Scientific Conferences"}
      </h1>

      {conferences.length === 0 ? (
        <p className="text-center text-gray-500">
          {locale === "ar" ? "لا توجد مؤتمرات حاليًا." : "No conferences available yet."}
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {conferences.map((conf) => {
            const title = locale === "ar" ? conf.title_ar : conf.title_en;
            const summary = locale === "ar" ? conf.summary_ar : conf.summary_en;
            return (
                <a
              
                key={conf.id}
                href={`/${locale}/media-center/conferences/${conf.id}`}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 overflow-hidden flex flex-col"
              >
                {conf.image_url && (
                  <img src={conf.image_url} alt={title} className="w-full h-44 object-cover" />
                )}
                <div className="p-6 flex flex-col flex-1">
                  {conf.start_date && (
                    <p className="text-xs text-blue-400 mb-2">
                      {new Date(conf.start_date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  )}
                  <h2 className="text-lg font-semibold mb-3">{title}</h2>
                  {summary && <p className="text-sm text-gray-300 leading-relaxed flex-1">{summary}</p>}
                </div>
              </a>
            );
          })}
        </div>
      )}
    </main>
  );
}

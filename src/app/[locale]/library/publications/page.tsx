import { getAllPublications } from "@/lib/publications";

export const metadata = { title: "إصدارات الاتحاد | AUASS Publications" };

export default async function PublicationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const items = await getAllPublications();

  return (
    <main className="px-6 py-14 md:py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-16">
        {locale === "ar" ? "إصدارات الاتحاد" : "AUASS Publications"}
      </h1>

      {items.length === 0 ? (
        <p className="text-center text-gray-500">
          {locale === "ar" ? "لا يوجد محتوى حاليًا." : "No content available yet."}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => {
            const title = locale === "ar" ? item.title_ar : item.title_en;
            return (
              
                <a
                key={item.id}
                href={item.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all duration-200 overflow-hidden flex flex-col"
              >
                {item.cover_image_url && (
                  <img src={item.cover_image_url} alt={title} className="w-full h-48 object-cover" />
                )}
                <div className="p-4 flex-1 flex flex-col">
                  <h2 className="text-sm font-semibold mb-2">{title}</h2>
                  <p className="text-xs text-blue-400 mt-auto">
                    {locale === "ar" ? "انقر للتحميل ←" : "Click to download →"}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </main>
  );
}

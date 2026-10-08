import { getLibraryItemsByCategory, type LibraryCategory } from "@/lib/library";

export default async function LibraryGrid({
  locale,
  category,
  title,
}: {
  locale: string;
  category: LibraryCategory;
  title: string;
}) {
  const items = await getLibraryItemsByCategory(category);

  return (
    <main className="px-6 py-14 md:py-24 max-w-4xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-16">{title}</h1>

      {items.length === 0 ? (
        <p className="text-center text-gray-500">
          {locale === "ar" ? "لا يوجد محتوى حاليًا." : "No content available yet."}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((item) => {
            const itemTitle = locale === "ar" ? item.title_ar : item.title_en;
            return (
              
                <a
                key={item.id}
                href={item.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-5 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all duration-200"
              >
                <span className="text-sm font-medium">{itemTitle}</span>
                <span className="text-xs text-blue-400 shrink-0 ms-3">
                  {locale === "ar" ? "تحميل ←" : "Download →"}
                </span>
              </a>
            );
          })}
        </div>
      )}
    </main>
  );
}

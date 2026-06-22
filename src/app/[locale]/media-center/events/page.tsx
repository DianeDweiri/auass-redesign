import { getEventsByType, type EventType } from "@/lib/events";

export const metadata = { title: "فعاليات | Events" };

export default async function EventsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { locale } = await params;
  const { type } = await searchParams;
  const eventType = (type as EventType) || "activity";

  const events = await getEventsByType(eventType);

  const titles: Record<EventType, { ar: string; en: string }> = {
    activity: { ar: "نشاطات الاتحاد", en: "Union Activities" },
    course: { ar: "الدورات الفلكية", en: "Astronomy Courses" },
    seminar: { ar: "ندوات", en: "Seminars" },
    festival: { ar: "مهرجانات فلكية", en: "Astronomy Festivals" },
  };

  const pageTitle = locale === "ar" ? titles[eventType].ar : titles[eventType].en;

  return (
    <main className="px-6 py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-16">{pageTitle}</h1>

      {events.length === 0 ? (
        <p className="text-center text-gray-500">
          {locale === "ar" ? "لا يوجد محتوى حاليًا." : "No content available yet."}
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const title = locale === "ar" ? event.title_ar : event.title_en;
            const summary = locale === "ar" ? event.summary_ar : event.summary_en;
            return (
              <div
                key={event.id}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 overflow-hidden flex flex-col"
              >
                {event.image_url && (
                  <img src={event.image_url} alt={title} className="w-full h-40 object-cover" />
                )}
                <div className="p-6 flex flex-col flex-1">
                  {event.event_date && (
                    <p className="text-xs text-blue-400 mb-2">
                      {new Date(event.event_date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  )}
                  <h2 className="text-lg font-semibold mb-3">{title}</h2>
                  {summary && <p className="text-sm text-gray-300 leading-relaxed flex-1">{summary}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

import { getEventsByType, type EventType } from "@/lib/events";
import ContentCard from "@/components/ContentCard";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "فعاليات | Events" };

const TYPES: EventType[] = ["activity", "course", "seminar", "festival"];

export const eventTitles: Record<EventType, { ar: string; en: string }> = {
  activity: { ar: "نشاطات الاتحاد", en: "Union Activities" },
  course: { ar: "الدورات الفلكية", en: "Astronomy Courses" },
  seminar: { ar: "ندوات", en: "Seminars" },
  festival: { ar: "مهرجانات فلكية", en: "Astronomy Festivals" },
};

export default async function EventsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { locale } = await params;
  const { type } = await searchParams;
  const ar = locale === "ar";
  const eventType: EventType = TYPES.includes(type as EventType) ? (type as EventType) : "activity";
  const events = await getEventsByType(eventType);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 md:py-24">
      <h1 className="text-center text-3xl font-bold md:text-4xl">{ar ? eventTitles[eventType].ar : eventTitles[eventType].en}</h1>
      <div className="mx-auto mb-14 mt-5 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

      {events.length === 0 ? (
        <p className="text-center text-gray-500">{ar ? "لا يوجد محتوى حاليًا." : "No content available yet."}</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <ContentCard
              key={e.id}
              ar={ar}
              href={`/${locale}/media-center/events/${e.id}`}
              image={e.image_url}
              title={(ar ? e.title_ar : e.title_en) || e.title_ar}
              date={fmtDate(e.event_date, locale)}
              text={
                (ar ? e.summary_ar : e.summary_en) ||
                excerpt(ar ? e.content_ar : e.content_en) ||
                e.summary_ar ||
                excerpt(e.content_ar) ||
                ""
              }
            />
          ))}
        </div>
      )}
    </main>
  );
}

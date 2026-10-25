import { getConferenceById } from "@/lib/conferences";
import { notFound } from "next/navigation";
import ConferenceTabs from "@/components/ConferenceTabs";
import RichText from "@/components/RichText";
import { htmlToText } from "@/lib/htmlToText";

export default async function ConferenceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const result = await getConferenceById(Number(id));

  if (!result) notFound();

  const { conference, organizers, themes, audiences, dates, contacts, scientificCommittee, organizingCommittee } =
    result;

  const title = locale === "ar" ? conference.title_ar : conference.title_en;
  const summary = locale === "ar" ? conference.summary_ar : conference.summary_en;
  const content = locale === "ar" ? conference.content_ar : conference.content_en;
  const location = locale === "ar" ? conference.location_ar : conference.location_en;

  const fmt = (d: string) =>
    new Date(d).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const dateRange = conference.start_date
    ? `${fmt(conference.start_date)}${conference.end_date ? " - " + fmt(conference.end_date) : ""}`
    : null;

  return (
    <main className="px-6 py-14 md:py-24 max-w-4xl mx-auto min-h-screen">
      {conference.image_url && (
        <img src={conference.image_url} alt={title} className="w-full h-auto max-h-[560px] object-cover object-top rounded-2xl mb-10" />
      )}

      <h1 className="text-2xl md:text-4xl font-bold mb-4">{title}</h1>

      <div className="flex flex-wrap gap-4 text-sm text-blue-400 mb-8">
        {dateRange && <span>📅 {dateRange}</span>}
        {location && <span>📍 {location}</span>}
      </div>

      {summary && <p className="text-gray-300 text-lg mb-8 leading-relaxed">{summary}</p>}
      {content && <RichText images text={htmlToText(content)} className="text-gray-300 leading-relaxed mb-12" />}

      <ConferenceTabs
        locale={locale}
        organizers={organizers}
        themes={themes}
        audiences={audiences}
        dates={dates}
        contacts={contacts}
        scientificCommittee={scientificCommittee}
        organizingCommittee={organizingCommittee}
      />

      {conference.registration_url && (
          <a
        
          href={conference.registration_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-6 py-3 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-all duration-200 font-medium"
        >
          {locale === "ar" ? "سجل الآن ←" : "Register Now →"}
        </a>
      )}
    </main>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEvent, type EventType } from "@/lib/events";
import ContentDetail from "@/components/ContentDetail";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

type P = { params: Promise<{ locale: string; id: string }> };

const BACK: Record<EventType, { ar: string; en: string }> = {
  activity: { ar: "← كل النشاطات", en: "← All activities" },
  course: { ar: "← كل الدورات", en: "← All courses" },
  seminar: { ar: "← كل الندوات", en: "← All seminars" },
  festival: { ar: "← كل المهرجانات", en: "← All festivals" },
};

function body(e: NonNullable<Awaited<ReturnType<typeof getEvent>>>, ar: boolean) {
  return (
    (ar ? e.content_ar : e.content_en) ||
    (ar ? e.summary_ar : e.summary_en) ||
    e.content_ar ||
    e.summary_ar ||
    ""
  );
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const e = await getEvent(id);
  if (!e) return {};
  const ar = locale === "ar";
  const title = (ar ? e.title_ar : e.title_en) || e.title_ar;
  const desc = excerpt(body(e, ar), 160);
  return { title, description: desc, openGraph: { title, description: desc, images: e.image_url ? [e.image_url] : [] } };
}

export default async function EventDetailPage({ params }: P) {
  const { locale, id } = await params;
  const ar = locale === "ar";
  const e = await getEvent(id);
  if (!e) notFound();
  return (
    <ContentDetail
      backHref={`/${locale}/media-center/events?type=${e.type}`}
      backLabel={ar ? BACK[e.type].ar : BACK[e.type].en}
      title={(ar ? e.title_ar : e.title_en) || e.title_ar}
      meta={fmtDate(e.event_date, locale)}
      image={e.image_url}
      body={body(e, ar)}
    />
  );
}

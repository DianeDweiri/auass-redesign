import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNewsItem } from "@/lib/news";
import ContentDetail from "@/components/ContentDetail";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

type P = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const n = await getNewsItem(id);
  if (!n) return {};
  const ar = locale === "ar";
  const title = (ar ? n.title_ar : n.title_en) || n.title_ar || "";
  const body = (ar ? n.content_ar : n.content_en) || n.content_ar || "";
  return {
    title,
    description: excerpt(body, 160),
    openGraph: { title, description: excerpt(body, 160), images: n.image_url ? [n.image_url] : [] },
  };
}

export default async function NewsDetailPage({ params }: P) {
  const { locale, id } = await params;
  const ar = locale === "ar";
  const n = await getNewsItem(id);
  if (!n) notFound();
  return (
    <ContentDetail
      backHref={`/${locale}/news`}
      backLabel={ar ? "← كل الأخبار" : "← All news"}
      title={(ar ? n.title_ar : n.title_en) || n.title_ar || ""}
      meta={fmtDate(n.created_at, locale)}
      image={n.image_url}
      body={(ar ? n.content_ar : n.content_en) || n.content_ar || ""}
    />
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/articles";
import ContentDetail from "@/components/ContentDetail";
import { excerpt } from "@/components/RichText";
import { fmtDate } from "@/lib/format";

type P = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const a = await getArticle(id);
  if (!a) return {};
  const ar = locale === "ar";
  const title = (ar ? a.title_ar : a.title_en) || a.title_ar;
  const body = (ar ? a.content_ar : a.content_en) || a.content_ar || "";
  return {
    title,
    description: excerpt(body, 160),
    openGraph: { title, description: excerpt(body, 160), images: a.image_url ? [a.image_url] : [] },
  };
}

export default async function ArticlePage({ params }: P) {
  const { locale, id } = await params;
  const ar = locale === "ar";
  const a = await getArticle(id);
  if (!a) notFound();
  return (
    <ContentDetail
      backHref={`/${locale}/articles`}
      backLabel={ar ? "← كل المقالات" : "← All articles"}
      title={(ar ? a.title_ar : a.title_en) || a.title_ar}
      meta={[fmtDate(a.created_at, locale), a.author].filter(Boolean).join(" · ")}
      image={a.image_url}
      body={(ar ? a.content_ar : a.content_en) || a.content_ar || ""}
    />
  );
}

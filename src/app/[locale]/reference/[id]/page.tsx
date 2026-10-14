import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReference } from "@/lib/reference";
import ContentDetail from "@/components/ContentDetail";

type P = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const r = await getReference(id);
  if (!r) return {};
  return { title: (locale === "ar" ? r.title_ar : r.title_en) || r.title_ar };
}

export default async function ReferenceDetailPage({ params }: P) {
  const { locale, id } = await params;
  const ar = locale === "ar";
  const r = await getReference(id);
  if (!r) notFound();
  return (
    <ContentDetail
      backHref={`/${locale}/reference`}
      backLabel={ar ? "← كل المراجع" : "← All reference pages"}
      title={(ar ? r.title_ar : r.title_en) || r.title_ar}
      body={(ar ? r.content_ar : r.content_en) || r.content_ar || ""}
    />
  );
}

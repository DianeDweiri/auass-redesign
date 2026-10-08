import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAlbum, getPhotos } from "@/lib/gallery";
import PhotoGrid from "@/components/PhotoGrid";
import { fmtDate } from "@/lib/format";

type P = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const a = await getAlbum(id);
  if (!a) return {};
  const title = (locale === "ar" ? a.title_ar : a.title_en) || a.title_ar;
  return { title, openGraph: { title, images: a.cover_url ? [a.cover_url] : [] } };
}

export default async function AlbumPage({ params }: P) {
  const { locale, id } = await params;
  const ar = locale === "ar";
  const album = await getAlbum(id);
  if (!album) notFound();
  const photos = await getPhotos(album.id);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-14 md:py-24 sm:px-6">
      <a href={`/${locale}/gallery`} className="text-sm text-amber-300 hover:text-amber-200">
        {ar ? "← كل الألبومات" : "← All albums"}
      </a>
      <h1 className="mt-6 text-2xl font-bold leading-snug md:text-4xl">{(ar ? album.title_ar : album.title_en) || album.title_ar}</h1>
      <p className="mt-3 text-sm text-gray-400">
        {fmtDate(album.created_at, locale)} · {photos.length.toLocaleString(ar ? "ar-EG" : "en")} {ar ? "صورة" : "photos"}
      </p>
      <div className="mb-10 mt-6 h-px w-24 bg-gradient-to-r from-amber-400 to-transparent" />
      <PhotoGrid photos={photos} ar={ar} />
    </main>
  );
}

import LibraryGrid from "@/components/LibraryGrid";

export default async function MagazinesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <LibraryGrid
      locale={locale}
      category="magazine"
      title={locale === "ar" ? "مجلات الاتحاد" : "AUASS Magazines"}
    />
  );
}

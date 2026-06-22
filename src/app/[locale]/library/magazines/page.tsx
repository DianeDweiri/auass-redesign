import LibraryGrid from "@/components/LibraryGrid";

export const metadata = { title: "مجلات الاتحاد | AUASS Magazines" };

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

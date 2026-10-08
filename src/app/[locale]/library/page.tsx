export const metadata = { title: "المكتبة | Library" };

export default async function LibraryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cards = [
    {
      href: `/${locale}/library/magazines`,
      title: locale === "ar" ? "مجلات الاتحاد" : "AUASS Magazines",
      desc: locale === "ar" ? "مجلة الكون ومجلة الثريا." : "Al-Kawn and Al-Thuraya magazines.",
    },
    {
      href: `/${locale}/library/publications`,
      title: locale === "ar" ? "إصدارات الاتحاد" : "AUASS Publications",
      desc: locale === "ar" ? "الكتب المنشورة والأبحاث العلمية لأعضاء الاتحاد." : "Published books and scientific research by AUASS members.",
    },
  ];
  return (
    <main className="px-6 py-14 md:py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-4">
        {locale === "ar" ? "المكتبة" : "Library"}
      </h1>
      <p className="text-center text-gray-400 mb-16">
        {locale === "ar"
          ? "مجلات وإصدارات الاتحاد العربي لعلوم الفضاء والفلك."
          : "Magazines and publications of AUASS."}
      </p>
      <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
        {cards.map((card) => (
          <a
          
            key={card.href}
            href={card.href}
            className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 group"
          >
            <h2 className="text-xl font-semibold mb-3 group-hover:text-blue-300 transition-colors">{card.title}</h2>
            <p className="text-gray-400 text-sm">{card.desc}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

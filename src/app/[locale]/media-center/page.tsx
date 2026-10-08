import { getTranslations } from "next-intl/server";

export const metadata = { title: "المركز الإعلامي | Media Center" };

export default async function MediaCenterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "nav" });

  const cards = [
    {
      href: `/${locale}/news`,
      title: locale === "ar" ? "أخبار الاتحاد" : "Union News",
      desc: locale === "ar" ? "آخر أخبار ومستجدات الاتحاد." : "Latest news and updates from AUASS.",
    },
    {
      href: `/${locale}/media-center/conferences`,
      title: locale === "ar" ? "مؤتمرات علمية" : "Scientific Conferences",
      desc: locale === "ar" ? "المؤتمرات العلمية التي ينظمها أو يشارك بها الاتحاد." : "Scientific conferences organized or attended by AUASS.",
    },
    {
      href: `/${locale}/media-center/events?type=activity`,
      title: locale === "ar" ? "نشاطات الاتحاد" : "Union Activities",
      desc: locale === "ar" ? "فعاليات ونشاطات الاتحاد المختلفة." : "Various AUASS activities and events.",
    },
    {
      href: `/${locale}/media-center/events?type=course`,
      title: locale === "ar" ? "الدورات الفلكية" : "Astronomy Courses",
      desc: locale === "ar" ? "دورات وورش تدريبية في علم الفلك." : "Training courses and workshops in astronomy.",
    },
  ];

  return (
    <main className="px-6 py-14 md:py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-4">{t("mediaCenter")}</h1>
      <p className="text-center text-gray-400 mb-16">
        {locale === "ar"
          ? "كل ما يخص الأخبار والفعاليات والأنشطة العلمية للاتحاد."
          : "Everything related to AUASS news, events, and scientific activities."}
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        {cards.map((card) => (
          <a
          
            key={card.href}
            href={card.href}
            className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 group"
          >
            <h2 className="text-xl font-semibold mb-3 group-hover:text-blue-300 transition-colors">{card.title}</h2>
            <p className="text-gray-400">{card.desc}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

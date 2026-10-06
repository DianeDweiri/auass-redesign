import { getTranslations } from "next-intl/server";
import { getLatestNews } from "@/lib/news";
import AstroAssistant from "@/components/AstroAssistant";
import HeroStage from "@/components/HeroStage";
import SkyToday from "@/components/SkyToday";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tGoals = await getTranslations({ locale, namespace: "goals" });
  const tDirector = await getTranslations({ locale, namespace: "director" });
  const tSecretary = await getTranslations({ locale, namespace: "secretary" });
  const tCouncil = await getTranslations({ locale, namespace: "council" });
  const tNews = await getTranslations({ locale, namespace: "news" });

  const structureItems = [
    { href: "#goals", labelKey: "goals", descKey: "goalsDesc" },
    { href: "#director", labelKey: "director", descKey: "directorDesc" },
    { href: "#secretary", labelKey: "secretary", descKey: "secretaryDesc" },
    { href: "#high-council", labelKey: "highCouncil", descKey: "highCouncilDesc" },
  ];

  const newsItems = await getLatestNews(3);
  // Add union photos here after putting them in public/gallery/
  const gallery: { img: string; title: string }[] = [
    // { img: "/gallery/1.jpg", title: "AUASS" },
  ];
  const heroSlides = [
    ...(await getLatestNews(8))
      .filter((n) => n.image_url)
      .map((n) => ({
        img: n.image_url as string,
        title: (locale === "ar" ? n.title_ar : n.title_en) ?? "",
      })),
    ...gallery,
  ];
  const goalsItems = tGoals.raw("items") as { title: string; desc: string }[];
  const councilMembers = tCouncil.raw("members") as {
    name: string;
    role: string;
    email?: string;
    image?: string;
  }[];

  return (
    <main className="scroll-smooth">
      <HeroStage slides={heroSlides} locale={locale}>
        <div className="relative z-10 text-center max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">{tHero("title")}</h1>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
          <p className="mt-6 text-gray-300 text-lg">{tHero("subtitle")}</p>
          <SkyToday locale={locale} />
        </div>
      </HeroStage>

      <section className="px-6 py-16 max-w-4xl mx-auto">
        <div className="relative rounded-2xl overflow-hidden p-[2px]" style={{background: "linear-gradient(135deg, #b8860b, #ffd700, #b8860b, #daa520)"}}>
          <div className="rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(218,165,32,0.4)]">
            <div className="relative w-full" style={{paddingBottom: "56.25%"}}>
              <iframe
                src="https://www.youtube.com/embed/QbQRKebeAzE"
                title="AUASS Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="structure" className="px-6 py-24 max-w-6xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">{tNav("structure")}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {structureItems.map((item) => (
            <a
            
              key={item.href}
              href={item.href}
              className="p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 group"
            >
              <h3 className="font-semibold mb-2 group-hover:text-blue-300 transition-colors">{tNav(item.labelKey)}</h3>
              <p className="text-sm text-gray-400">{tNav(item.descKey)}</p>
            </a>
          ))}
        </div>
      </section>

      <section id="astro" className="px-6 py-20 max-w-4xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">{locale === "ar" ? "معلومات فلكية" : "Astronomical Information"}</h2>
        <p className="text-center text-gray-400 mb-10">{locale === "ar" ? "اسأل مساعدنا الفلكي الذكي عن أي معلومة أو تطبيق فلكي." : "Ask our AI astronomy assistant about any topic or app."}</p>
        <AstroAssistant locale={locale} />
      </section>

      <section id="news" className="px-6 py-20 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl md:text-3xl font-bold">{tNews("title")}</h2>
          <a href={`/${locale}/news`} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
            {locale === "ar" ? "عرض الكل ←" : "See all →"}
          </a>
        </div>

        {newsItems.length === 0 ? (
          <p className="text-gray-500">{locale === "ar" ? "لا توجد أخبار حاليًا." : "No news available yet."}</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {newsItems.map((item) => {
              const title = locale === "ar" ? item.title_ar : item.title_en;
              const content = locale === "ar" ? item.content_ar : item.content_en;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 overflow-hidden"
                >
                  {item.image_url && (
                    <img src={item.image_url} alt={title} className="w-full h-40 object-cover" />
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold mb-3">{title}</h3>
                    <p className="text-sm text-gray-300 line-clamp-3">{content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section id="director" className="px-6 py-24 max-w-5xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold mb-10 text-center">{tDirector("title")}</h2>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 md:p-10">
          <div className="flex justify-center mb-6">
            <div className="p-[4px] rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-500">
              <div className="bg-white p-1 rounded-full">
                <img src="/AUASSDierctor.jpg" alt={tDirector("name")} className="w-32 h-32 rounded-full object-cover" />
              </div>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-center">{tDirector("name")}</h3>
          <p className="text-center text-amber-400 mt-2">{tDirector("role")}</p>
          <p className="text-center text-gray-400 mt-2 mb-8">{tDirector("sub")}</p>
          <p className="text-gray-300 leading-relaxed whitespace-pre-line">{tDirector("message")}</p>
          <div className="mt-10 pt-6 border-t border-white/10 text-center">
            <h4 className="font-semibold">{tDirector("name")}</h4>
            <p className="text-amber-400 mt-2">{tDirector("role")}</p>
          </div>
        </div>
      </section>

      <section id="secretary" className="px-6 py-24 max-w-5xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold mb-10 text-center">{tSecretary("title")}</h2>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 md:p-10">
          <div className="flex justify-center mb-6">
            <div className="p-[4px] rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500">
              <div className="bg-white p-1 rounded-full">
                <img src="/awnikasawneh.png" alt={tSecretary("name")} className="w-32 h-32 rounded-full object-cover" />
              </div>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-center">{tSecretary("name")}</h3>
          <p className="text-center text-blue-400 mt-2">{tSecretary("role")}</p>
          <p className="text-center text-gray-300 mt-4 mb-8">{tSecretary("sub")}</p>
          <p className="text-gray-300 leading-relaxed whitespace-pre-line">{tSecretary("message")}</p>
        </div>
      </section>

      <section id="goals" className="px-6 py-24 max-w-6xl mx-auto scroll-mt-24">
        <h2 className="text-2xl md:text-3xl font-bold mb-10 text-center">{tGoals("title")}</h2>
        <p className="text-center text-gray-300 max-w-4xl mx-auto mb-12">{tGoals("subtitle")}</p>
        <div className="grid md:grid-cols-2 gap-6">
          {goalsItems.map((item, i) => (
            <div
              key={i}
              className="p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200"
            >
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-gray-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="high-council" className="px-6 py-24 max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">{tCouncil("title")}</h2>
        <p className="text-center text-gray-400 mb-12">{tCouncil("subtitle")}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {councilMembers.map((member, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200"
            >
              <div className="flex justify-center mb-3">
                {member.image ? (
                  <img src={member.image} alt={member.name} className="w-16 h-16 rounded-full object-cover border-2 border-blue-400/40" />
                ) : (
                  <div className="w-16 h-16 rounded-full border border-white/20 bg-white/5" />
                )}
              </div>
              <h3 className="text-sm font-semibold text-center">{member.name}</h3>
              <p className="text-xs text-blue-400 text-center mt-2">{member.role}</p>
              {member.email && <p className="text-xs text-gray-400 text-center mt-2 break-all">{member.email}</p>}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

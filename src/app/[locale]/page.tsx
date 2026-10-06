import { getTranslations } from "next-intl/server";
import { getLatestNews } from "@/lib/news";
import AstroAssistant from "@/components/AstroAssistant";
import { getLatestArticles } from "@/lib/articles";
import { getEventsByType } from "@/lib/events";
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
    { href: `/${locale}/structure/goals`, labelKey: "goals", descKey: "goalsDesc" },
    { href: `/${locale}/structure/president`, labelKey: "director", descKey: "directorDesc" },
    { href: `/${locale}/structure/secretary`, labelKey: "secretary", descKey: "secretaryDesc" },
    { href: `/${locale}/structure/high-council`, labelKey: "highCouncil", descKey: "highCouncilDesc" },
  ];

  const newsItems = await getLatestNews(3);
  const latestArticles = await getLatestArticles(3);
  const latestActivities = (await getEventsByType("activity")).slice(0, 3);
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

      <section className="px-6 py-20 max-w-3xl mx-auto text-center"><h2 className="text-2xl md:text-3xl font-bold">{locale === "ar" ? "عن الاتحاد" : "About the Union"}</h2><div className="mx-auto mt-4 h-px w-16 bg-gradient-to-r from-transparent via-amber-400 to-transparent" /><p className="mt-6 text-gray-300 leading-loose">{locale === "ar" ? "هيئة فلكية فضائية مقرها عمّان، تأسست عام 1998، وتضم العلماء والباحثين والهواة العرب في علوم الفضاء والفلك." : "An astronomy and space body based in Amman, founded in 1998, uniting Arab scientists, researchers and amateurs in astronomy and space science."}</p><a href={`/${locale}/about`} className="inline-block mt-6 px-6 py-2.5 rounded-full border border-amber-400/40 text-amber-300 hover:bg-amber-400/10 transition-colors">{locale === "ar" ? "اقرأ المزيد" : "Read more"}</a></section>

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

      <section id="activities" className="px-6 py-20 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl md:text-3xl font-bold">{locale === "ar" ? "نشاطات الاتحاد" : "Union Activities"}</h2>
          <a href={`/${locale}/media-center/events?type=activity`} className="text-sm text-amber-300 hover:text-amber-200 transition-colors">
            {locale === "ar" ? "عرض الكل ←" : "See all →"}
          </a>
        </div>
        {latestActivities.length === 0 ? (
          <p className="text-gray-500">{locale === "ar" ? "لا توجد نشاطات حاليًا." : "No activities yet."}</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {latestActivities.map((e) => {
              const title = locale === "ar" ? e.title_ar : e.title_en;
              const summary = locale === "ar" ? e.summary_ar : e.summary_en;
              return (
                <a key={e.id} href={`/${locale}/media-center/events?type=activity`} className="rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden transition-all hover:border-amber-400/40 hover:-translate-y-1">
                  {e.image_url && <img src={e.image_url} alt={title} className="w-full h-40 object-cover" />}
                  <div className="p-6">
                    {e.event_date && (
                      <p className="text-xs text-amber-300/80 mb-2">
                        {new Date(e.event_date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    )}
                    <h3 className="text-lg font-semibold mb-2">{title}</h3>
                    {summary && <p className="text-sm text-gray-300 line-clamp-3">{summary}</p>}
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      <section id="articles" className="px-6 py-20 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl md:text-3xl font-bold">{locale === "ar" ? "أحدث المقالات" : "Latest Articles"}</h2>
          <a href={`/${locale}/articles`} className="text-sm text-amber-300 hover:text-amber-200 transition-colors">
            {locale === "ar" ? "عرض الكل ←" : "See all →"}
          </a>
        </div>
        {latestArticles.length === 0 ? (
          <p className="text-gray-500">{locale === "ar" ? "لا توجد مقالات حاليًا." : "No articles yet."}</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {latestArticles.map((a) => {
              const title = (locale === "ar" ? a.title_ar : a.title_en) || a.title_ar;
              const body = (locale === "ar" ? a.content_ar : a.content_en) || a.content_ar || "";
              return (
                <a key={a.id} href={`/${locale}/articles/${a.id}`} className="rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden transition-all hover:border-amber-400/40 hover:-translate-y-1">
                  {a.image_url && <img src={a.image_url} alt={title} className="w-full h-40 object-cover" />}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold mb-2">{title}</h3>
                    <p className="text-sm text-gray-300 line-clamp-3">{body}</p>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </section>

      <section id="astro" className="px-6 py-20 max-w-4xl mx-auto scroll-mt-20">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">{locale === "ar" ? "معلومات فلكية" : "Astronomical Information"}</h2>
        <p className="text-center text-gray-400 mb-10">{locale === "ar" ? "اسأل مساعدنا الفلكي الذكي عن أي معلومة أو تطبيق فلكي." : "Ask our AI astronomy assistant about any topic or app."}</p>
        <AstroAssistant locale={locale} />
      </section>
    </main>
  );
}

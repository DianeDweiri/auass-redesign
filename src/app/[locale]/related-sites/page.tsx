export const metadata = { title: "مواقع ذات صلة | Related Sites" };

export default async function RelatedSitesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const sites = [
    {
      name_ar: "مركز الفلك الدولي",
      name_en: "International Astronomical Center",
      url: "https://astronomycenter.net/",
      image: "/IAC.png",
    },
    {
      name_ar: "مسبار الأمل",
      name_en: "Emirates Mars Mission",
      url: "https://www.emiratesmarsmission.ae/ar/",
      image: "/EMM.png",
    },
    {
      name_ar: "مكتب الاتحاد الفلكي الدولي IAU",
      name_en: "IAU Office",
      url: "https://www.iau.org/",
      image: "/IAU.jpg",
    },
    {
      name_ar: "قصر العلوم - تونس",
      name_en: "Science City - Tunisia",
      url: "http://www.psm.rnu.tn/en/",
      image: "/TSC.jpg",
    },
    {
      name_ar: "أكاديمية الشارقة لعلوم الفضاء",
      name_en: "Sharjah Academy for Space Sciences",
      url: "https://www.saasst.ae/",
      image: "/SSASST.png",
    },
    {
      name_ar: "المعهد القومي للبحوث الفلكية",
      name_en: "National Research Institute of Astronomy",
      url: "https://www.nriag.sci.eg/",
      image: "/NRIOAAG.png",
    },
    {
      name_ar: "المكتب الإقليمي العربي لرصد الهلال",
      name_en: "Regional Office",
      url: "https://awroad.net/",
      image: "/RegionalOffice.png",
    },
    {
      name_ar: "منصة أوريونز",
      name_en: "Orion's Platform",
      url: "https://orion-s.space/",
      image: "/orions-sticker-dark.svg",
    },
    {
      name_ar: "الجمعية الجغرافية الاردنية",
      name_en: "The Jordanian Geographical Society",
      url: "https://jgs-jo.com/",
      image: "/JGS.jpg",
    },
    {
      name_ar: "لومينود - الذكاء الاصطناعي في الفضاء والفلك",
      name_en: "Luminode - AI in Space & Astronomy",
      url: "https://www.luminodejo.com/",
      image: "/related/lumino.png",
    },
    {
      name_ar: "الجمعية الأردنية للشهب والنيازك",
      name_en: "Jordanian Society for Meteors and Meteorites (JOSMM)",
      url: "https://josmm.org/en",
      image: "/related/josmm.png",
    },
    {
      name_ar: "AW-ROAD",
      name_en: "AW-ROAD",
      url: "https://www.awroad.com/en",
      image: "/related/awroad.png",
    },
  ];

  return (
    <main className="px-6 py-14 md:py-24 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-4">
        {locale === "ar" ? "مواقع ذات صلة" : "Related Sites"}
      </h1>

      <p className="text-center text-gray-400 mb-16">
        {locale === "ar"
          ? "مؤسسات وجهات شريكة في مجال علوم الفلك والفضاء."
          : "Partner institutions in astronomy and space sciences."}
      </p>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
        {sites.map((site) => (
          <a
            key={site.url}
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-200 text-center flex flex-col items-center gap-4"
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center">
              {site.image ? (
                <img
                  src={site.image}
                  alt={site.name_en}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/10" />
              )}
            </div>

            <h2 className="font-semibold text-sm">
              {locale === "ar" ? site.name_ar : site.name_en}
            </h2>
          </a>
        ))}
      </div>
    </main>
  );
}
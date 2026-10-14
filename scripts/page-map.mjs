// maps an old WordPress page address (decoded, no slashes at the ends) to the closest new page
const RULES = [
  [/(^|\/)(test|elementor-\d+)$/, null],
  [/^(الاتحاد-العربي-لعلوم-الفضاء-والفلك|en\/home-page(-\d+)?)$/, ""],
  [/^(cart|checkout|payments)(\/|$)|^product\/membership/, "/payments"],
  [/privacy|الخصوصية/, "/privacy"],
  [/terms|الشروط/, "/terms"],
  [/national-institute|رئيس-المعهد/, "/news"],
  [/word-of-auass-president|auass-presedents-speech/, "/structure/president"],
  [/secretary-generals-speech|الأمين-العام/, "/structure/secretary"],
  [/supreme-council|high-council|المجلس-الأعلى/, "/structure/high-council"],
  [/auass-goals|(^|\/)aims$|أهداف/, "/structure/goals"],
  [/about-auass|about-us|تعريف-|النظام-الأساسي|vision-and-mission/, "/about"],
  [/(^|\/)gallery|^صور(-|$)|البوم|album/, "/gallery"],
  [/courses|الدورات/, "/media-center/events?type=course"],
  [/festival|مهرجان/, "/media-center/events?type=festival"],
  [/seminar|ندوات|ندوة|zoom|محاضرات/, "/media-center/events?type=seminar"],
  [/conference|congress|مؤتمر|symposium|inaugur|inagur|^en\/introduction$|forum|الملتقى|المتقي|mearim|123-2/, "/media-center/conferences"],
  [/activities|نشاطات|أنشطة|workshop|ورشة|disaster|اجتماع|summer-school|المدرسة/, "/media-center/events?type=activity"],
  [/(^|\/)(auass-news|scientific-news|الأخبار|أخبار)/, "/news"],
  [/astronomical-articles|مقالات-فلكية|translated-astronomical|articles-about/, "/articles"],
  [/المركز-الإعلامي/, "/media-center"],
  [/magazine|مجلة|مجلات|al-kawn|alkawn|thuraya/, "/library/magazines"],
  [/published-books|كتب-فلكية-3|scientific-research|ابحاث|الأبحاث|التقارير-السنوية/, "/library/publications"],
  // "مكتب" (office) contains "كتب" (books), so these must come before the library rule
  [/awroad|مكتب-تنمية|^en\/brief$/, "/related-sites"],
  [/request-to-join|join-auass/, "/affiliation"],
  [/^صور\//, "/gallery"],
  [/youth-meeting/, "/media-center/conferences"],
  [/important-upcoming-events|أحداث-هامة/, "/media-center/events?type=activity"],
  [/library|مكتبة|books|كتب/, "/library"],
  [/مواقع-ذات-صلة|related|عناوين-مواقع|الهيئات-والجمعيات|amateur-astronomy-associations/, "/related-sites"],
  [/contact|اتصل|التواصل/, "/contact"],
  [/affiliation|انتساب|الانتساب|عضوية|membership-form/, "/affiliation"],
];

export function mapPage(key) {
  const lang = key.startsWith("en/") ? "en" : "ar";
  for (const [re, path] of RULES) {
    if (re.test(key)) return path === null ? null : `/${lang}${path}`;
  }
  return null;
}

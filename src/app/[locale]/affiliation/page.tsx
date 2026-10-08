export const metadata = { title: "طلب الانتساب | Affiliation Request" };

export default async function AffiliationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const termsAr = `یتكون الإتحاد من:
1. المؤسسات والجمعیات الفلكیة أو الفضائیة في الوطن العربي، المؤسسة وتلك التي تنضم إلیھا فیما بعد.
2. الأشخاص الطبیعيين من ذوي الاختصاص في البلدان التي لا توجد فیھا جمعیات أو مؤسسات فلكیة أو فضائیة عربیة.
3. المؤسسات العلمیة العربیة كالمعاھد والجامعات وغیرھا التي تشمل برامجھا علوم الفلك والفضاء.
4. أي جھة یوافق علیھا المجلس الأعلى ضمن ضوابط واضحة یتم الاتفاق علیـھا.

1 – تكون العضویة في الإتحاد على المستویات الآتیة:
أ – عضو عامل  ب – عضو منتسب  ج – عضو مراقب  د – عضو شرف

2 – یقبل عضوا عاملا في الإتحاد كل من:
- المؤسسات والجمعیات الفلكیة أو الفضائیة في الوطن العربي المؤسسة للإتحاد وتلك التي تنضم إلیھا فیما بعد.
- الأشخاص الطبیعيين من ذوي الاختصاص في البلدان التي لا توجد فیھا جمعیات أو مؤسسات فلكیة أو فضائیة عربیة.
- أي شخص طبیعي یوافق المجلس الأعلى على تنسیبه.

3 – یقبل عضوا منتسبا لأسباب خاصة.

4 – یقبل عضوا مراقبا في الإتحاد كل من:
- مجلس الوحدة الاقتصادیة العربیة.
- منظمات جامعة الدول العربیة.
- الاتحادات العربیة المتخصصة ذات العلاقة.
- أي شخص طبیعي یوافق المجلس الأعلى على تنسیبه.

5 – یكون عضوا شرفیا في الإتحاد كل من:
- لخدماته الجلیلة للإتحاد وللوطن العربي.
- منحه العضویة تقدیرا.

أ – باستثناء الأعضاء المراقبین والأعضاء الشرفیین، تقدم الھیئة أو الشخص الراغب في الانضمام إلى عضویة الإتحاد طلبا رسمیا یتعھد في التقید بالنظام الأساسي للإتحاد والالتزام بسداد رسوم واشتراكات العضویة، على أن یرفق بالطلب المستندات الدالة على توفر شروط العضویة.
ب – یجب على العضو سداد رسوم الانضمام خلال ستة أشھر من تاریخ إخطاره بقبول عضویته في الإتحاد، كما یتعین علیه سداد الاشتراكات السنویة في مواعیدھا.

تزول صفة العضویة من الاتحاد في الحالات التالیة:
- عدم تسدید الاشتراكات المقررة لمدة سنتین متتالتین.
- ابداء العضو رغبته بإنھاء عضویته عن طریق الاستقالة.
- مخالفة النظام الأساسي للاتحاد مخالفة جوھریة.
- حل الاتحاد أو صدور قرار من المؤتمر العام بانقضاءه.
- أي أسباب جوھریة أخرى یراھا المجلس الأعلى للاتحاد كافیة لزوال العضویة.`;

  const termsEn = `The Union consists of:
1. Astronomical and space-related institutions and societies in the Arab world, founding members and those who join later.
2. Specialized individuals in countries where no Arab astronomical or space institutions or societies exist.
3. Arab scientific institutions such as institutes and universities whose programs include astronomy and space sciences.
4. Any entity approved by the High Council under clear, mutually agreed regulations.

1 - Membership in the Union is at the following levels:
A - Active Member  B - Associate Member  C - Observer Member  D - Honorary Member

2 - The following are accepted as Active Members of the Union:
- Astronomical and space-related institutions and societies in the Arab world that founded the Union and those who join later.
- Specialized individuals in countries where no Arab astronomical or space institutions or societies exist.
- Any individual approved by the High Council.

3 - Associate Membership is granted for special reasons.

4 - The following are accepted as Observer Members of the Union:
- The Council of Arab Economic Unity.
- Organizations of the League of Arab States.
- Relevant specialized Arab unions.
- Any individual approved by the High Council.

5 - The following are granted Honorary Membership in the Union:
- In recognition of their great services to the Union and the Arab world.
- As an honorary distinction.

A - With the exception of Observer and Honorary Members, any institution or individual wishing to join the Union must submit a formal application committing to abide by the Union's bylaws and to pay membership fees and dues, with supporting documents demonstrating eligibility attached to the application.
B - Members must pay the joining fee within six months of being notified of acceptance, and must pay annual dues on time.

Membership in the Union is terminated in the following cases:
- Failure to pay the required dues for two consecutive years.
- The member expressing a wish to end their membership through resignation.
- A fundamental violation of the Union's bylaws.
- Dissolution of the Union or a decision by the General Conference to terminate it.
- Any other fundamental reasons the High Council deems sufficient for termination of membership.`;

  const agreeHref = "/" + locale + "/affiliation/apply";
  const disagreeHref = "/" + locale;

  return (
    <main className="px-6 py-14 md:py-24 max-w-3xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-10">{locale === "ar" ? "شروط العضوية" : "Membership Terms"}</h1>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 mb-10">
        <p className="text-amber-200/90 leading-relaxed whitespace-pre-line text-sm md:text-base">{locale === "ar" ? termsAr : termsEn}</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <a href={agreeHref} className="px-8 py-3 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-all duration-200 font-medium text-center">{locale === "ar" ? "أوافق" : "I Agree"}</a>
        <a href={disagreeHref} className="px-8 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-200 font-medium text-center">{locale === "ar" ? "لا أوافق" : "I Disagree"}</a>
      </div>
    </main>
  );
}

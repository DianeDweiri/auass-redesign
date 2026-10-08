export const metadata = { title: "الشروط والأحكام | Terms & Conditions" };

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const contentAr = `الشروط والأحكام للعضوية:

1. فئات العضوية:
تتوفر العضوية للأفراد، المؤسسات الأكاديمية، والهيئات الحكومية. يجب أن يلتزم جميع الأعضاء بالقوانين واللوائح المعمول بها في الاتحاد.

2. رسوم العضوية:
يتم دفع رسوم العضوية سنوياً وتحدد حسب الفئة المختارة. جميع الرسوم غير قابلة للاسترداد، إلا في حالات استثنائية تحددها إدارة الاتحاد.

3. التجديد والإلغاء:
- يتم تجديد العضوية تلقائياً ما لم يتم إبلاغ الاتحاد بالرغبة في الإلغاء قبل انتهاء فترة العضوية بمدة لا تقل عن 30 يوماً.
- يمكن للأعضاء إلغاء عضويتهم في أي وقت عن طريق إخطار كتابي، ولكن لن يتم استرداد الرسوم المدفوعة.

4. حقوق الأعضاء:
يتمتع الأعضاء بحقوق الوصول إلى جميع الفعاليات، الندوات، والمؤتمرات التي ينظمها الاتحاد، بالإضافة إلى خصومات على رسوم المشاركة.

5. واجبات الأعضاء:
يجب على الأعضاء الالتزام بأهداف ورسالة الاتحاد والمشاركة الفعّالة في الأنشطة. كما يتعين عليهم الالتزام بالآداب المهنية وأخلاقيات العمل.

6. إجراءات الطرد:
يحتفظ الاتحاد بالحق في تعليق أو إلغاء عضوية أي فرد أو مؤسسة تخالف القوانين واللوائح، أو تنتهك سياسات الاتحاد.

الشروط والأحكام لرسوم المؤتمرات:

1. التسجيل:
يتطلب حضور المؤتمرات التسجيل المسبق ودفع الرسوم المقررة. التسجيل غير قابل للتحويل إلى شخص آخر دون موافقة الاتحاد.

2. سياسة الاسترداد:
- يمكن استرداد رسوم التسجيل في حالة الإلغاء قبل 30 يوماً من تاريخ المؤتمر.
- لن يتم قبول طلبات الاسترداد بعد هذه الفترة.

3. التعديلات على البرنامج:
يحتفظ الاتحاد بالحق في تعديل أو إلغاء أي جزء من البرنامج أو تغيير المتحدثين بدون إشعار مسبق.

4. السلوك في المؤتمرات:
يجب على جميع المشاركين الالتزام بقواعد السلوك المهني والأدبي. يحق للاتحاد طرد أي مشارك يخرق هذه القواعد.

5. استخدام البيانات الشخصية:
يتم جمع البيانات الشخصية للمشاركين لأغراض تنظيم المؤتمر والتواصل. يلتزم الاتحاد بعدم مشاركة هذه البيانات مع أطراف خارجية دون موافقة مسبقة.

الإقرارات:
عند التقديم للحصول على العضوية أو التسجيل في أي مؤتمر، فإنك توافق على جميع الشروط والأحكام المذكورة أعلاه وتتعهد بالالتزام بها.`;

  const contentEn = `Membership Terms & Conditions:

1. Membership Categories:
Membership is available to individuals, academic institutions, and government bodies. All members must comply with the laws and regulations of the Union.

2. Membership Fees:
Membership fees are paid annually and determined according to the selected category. All fees are non-refundable, except in exceptional cases determined by the Union's administration.

3. Renewal and Cancellation:
- Membership is automatically renewed unless the Union is notified of the wish to cancel at least 30 days before the end of the membership period.
- Members may cancel their membership at any time via written notice, but paid fees will not be refunded.

4. Member Rights:
Members have the right to access all events, seminars, and conferences organized by the Union, in addition to discounts on participation fees.

5. Member Duties:
Members must adhere to the Union's goals and mission and actively participate in activities. They must also comply with professional conduct and work ethics.

6. Expulsion Procedures:
The Union reserves the right to suspend or cancel the membership of any individual or institution that violates laws, regulations, or Union policies.

Conference Fee Terms & Conditions:

1. Registration:
Attending conferences requires prior registration and payment of the prescribed fees. Registration is non-transferable to another person without Union approval.

2. Refund Policy:
- Registration fees can be refunded if cancelled 30 days before the conference date.
- Refund requests will not be accepted after this period.

3. Program Modifications:
The Union reserves the right to modify or cancel any part of the program or change speakers without prior notice.

4. Conference Conduct:
All participants must adhere to professional and ethical conduct standards. The Union has the right to expel any participant who violates these rules.

5. Use of Personal Data:
Personal data of participants is collected for conference organization and communication purposes. The Union commits to not sharing this data with third parties without prior consent.

Acknowledgment:
By applying for membership or registering for any conference, you agree to all the terms and conditions mentioned above and commit to abiding by them.`;

  return (
    <main className="px-6 py-14 md:py-24 max-w-3xl mx-auto min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-10">
        {locale === "ar" ? "الشروط والأحكام" : "Terms & Conditions"}
      </h1>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
        <p className="text-gray-300 leading-relaxed whitespace-pre-line text-sm md:text-base">
          {locale === "ar" ? contentAr : contentEn}
        </p>
      </div>
    </main>
  );
}

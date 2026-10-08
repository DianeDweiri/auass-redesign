export const metadata = { title: "سياسة الخصوصية | Privacy Policy" };

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const contentAr = `سياسة الخصوصية للاتحاد العربي لعلوم الفضاء والفلك

جمع المعلومات:
نقوم بجمع المعلومات الشخصية التي تقدمها طوعاً عند التسجيل في موقعنا أو المشاركة في فعالياتنا، مثل الاسم وعنوان البريد الإلكتروني ورقم الهاتف.

استخدام المعلومات:
نستخدم المعلومات المجمعة لتقديم خدماتنا وتحسينها، والتواصل معك بشأن الفعاليات والأخبار، وإرسال التحديثات المتعلقة بعضويتك.

حماية المعلومات:
نلتزم بحماية معلوماتك الشخصية ونتخذ التدابير الأمنية المناسبة لمنع الوصول غير المصرح به أو الإفصاح عنها.

مشاركة المعلومات:
لا نقوم ببيع أو تأجير أو مشاركة معلوماتك الشخصية مع أطراف ثالثة دون موافقتك المسبقة، إلا عند الضرورة القانونية.

ملفات تعريف الارتباط (Cookies):
يستخدم موقعنا ملفات تعريف الارتباط لتحسين تجربتك. يمكنك ضبط متصفحك لرفض هذه الملفات، مع العلم أن ذلك قد يؤثر على بعض وظائف الموقع.

حقوقك:
يحق لك طلب الاطلاع على معلوماتك الشخصية أو تصحيحها أو حذفها في أي وقت عن طريق التواصل معنا.

تحديثات السياسة:
نحتفظ بحق تحديث هذه السياسة في أي وقت. سيتم إشعارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو من خلال إشعار على الموقع.

للتواصل بخصوص سياسة الخصوصية:
البريد الإلكتروني: info@auass.com`;

  const contentEn = `Privacy Policy of the Arab Union for Astronomy and Space Sciences

Information Collection:
We collect personal information that you voluntarily provide when registering on our website or participating in our events, such as your name, email address, and phone number.

Use of Information:
We use the collected information to provide and improve our services, communicate with you about events and news, and send updates related to your membership.

Information Protection:
We are committed to protecting your personal information and take appropriate security measures to prevent unauthorized access or disclosure.

Information Sharing:
We do not sell, rent, or share your personal information with third parties without your prior consent, except when legally required.

Cookies:
Our website uses cookies to improve your experience. You can set your browser to refuse these files, though this may affect some website functions.

Your Rights:
You have the right to request access to, correction of, or deletion of your personal information at any time by contacting us.

Policy Updates:
We reserve the right to update this policy at any time. You will be notified of any material changes via email or through a notice on the website.

Contact Regarding Privacy Policy:
Email: info@auass.com`;

  return (
    <main className="px-6 py-14 md:py-24 max-w-3xl mx-auto min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-10">
        {locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
      </h1>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
        <p className="text-gray-300 leading-relaxed whitespace-pre-line text-sm md:text-base">
          {locale === "ar" ? contentAr : contentEn}
        </p>
      </div>
    </main>
  );
}

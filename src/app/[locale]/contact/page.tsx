import { Mail, Phone, MapPin, Link as LinkIcon } from "lucide-react";

export const metadata = { title: "اتصل بنا | Contact Us" };

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const contacts = [
    {
      icon: Phone,
      label_ar: "د. عوني محمد الخصاونة",
      label_en: "Dr. Awni Mohammed Al-Khasawneh",
      value: "00962795070941",
      href: "tel:+962795070941",
    },
    {
      icon: Mail,
      label_ar: "البريد الإلكتروني",
      label_en: "Email",
      value: "info@auass.com",
      href: "mailto:info@auass.com",
    },
    {
      icon: LinkIcon,
      label_ar: "فيسبوك",
      label_en: "Facebook",
      value: "AUASS",
      href: "https://www.facebook.com/profile.php?id=100057598473576",
    },
    {
      icon: LinkIcon,
      label_ar: "انستغرام",
      label_en: "Instagram",
      value: "@auass.98",
      href: "https://www.instagram.com/auass.98/",
    },
    {
      icon: MapPin,
      label_ar: "الموقع",
      label_en: "Location",
      value: locale === "ar" ? "عمّان، الأردن" : "Amman, Jordan",
      href: "https://maps.app.goo.gl/K2kHwK17rz5ccieb9",
    },
  ];

  return (
    <main className="px-6 py-14 md:py-24 max-w-4xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-4">
        {locale === "ar" ? "اتصل بنا" : "Contact Us"}
      </h1>
      <p className="text-center text-gray-400 mb-16">
        {locale === "ar"
          ? "تواصلوا معنا عبر القنوات التالية."
          : "Reach out to us through the following channels."}
      </p>

      <div className="grid sm:grid-cols-2 gap-6">
        {contacts.map((contact, i) => {
          const Icon = contact.icon;
          const content = (
            <div className="flex items-center gap-4 p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all duration-200 group h-full">
              <div className="shrink-0 w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(59,130,246,0.6)] transition-all duration-200">
                <Icon className="w-5 h-5 text-blue-400 group-hover:text-blue-300 transition-colors" />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">{locale === "ar" ? contact.label_ar : contact.label_en}</p>
                <p className="text-sm font-medium text-white">{contact.value}</p>
              </div>
            </div>
          );

          return contact.href ? (
            <a key={i} href={contact.href} target="_blank" rel="noopener noreferrer">
              {content}
            </a>
          ) : (
            <div key={i}>{content}</div>
          );
        })}
      </div>
    </main>
  );
}

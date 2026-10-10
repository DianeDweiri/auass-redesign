import { bodyFont, headingFont } from "@/lib/fonts";
import "../globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "الاتحاد العربي لعلوم الفضاء والفلك | AUASS",
    template: "%s | AUASS",
  },
  description: "الاتحاد العربي لعلوم الفضاء والفلك - منصة علمية مخصصة لتطوير علم الفلك وأبحاث الفضاء والتعاون في العالم العربي.",

};
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import Script from "next/script";
import { routing } from "@/i18n/routing";
import Navbar from "@/components/Navbar";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html suppressHydrationWarning className={`${bodyFont.variable} ${headingFont.variable}`} lang={locale} dir={dir}>
      <body
        className="text-white"
        style={{
          backgroundColor: "#050816",
          backgroundImage: `
            radial-gradient(circle at 20% 20%, rgba(59,130,246,0.15), transparent 40%),
            radial-gradient(circle at 80% 30%, rgba(96,165,250,0.10), transparent 40%),
            radial-gradient(circle at 50% 80%, rgba(59,130,246,0.08), transparent 40%)
          `,
          backgroundAttachment: "fixed",
        }}
      >
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme')||'dark';document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','dark')}`,
          }}
        />
        <NextIntlClientProvider locale={locale}>
          <Navbar
            logoTitle={
              locale === "ar"
                ? "الاتحاد العربي لعلوم الفضاء والفلك"
                : "Arab Union for Astronomy & Space Sciences"
            }
            logoSubtitle={
              locale === "ar"
                ? "Arab Union for Astronomy & Space Sciences"
                : "الاتحاد العربي لعلوم الفضاء والفلك"
            }
          />
          {children}
          <footer className="border-t border-white/10 mt-20 py-8 px-6 text-center">
            <p className="text-xs text-gray-500 mb-3">© 2025 Arab Union for Astronomy & Space Sciences — الاتحاد العربي لعلوم الفضاء والفلك</p>
            <div className="flex justify-center gap-6 text-xs text-gray-500">
              <a href={"/" + locale + "/terms"} className="hover:text-blue-400 transition-colors">الشروط والأحكام | Terms</a>
              <a href={"/" + locale + "/privacy"} className="hover:text-blue-400 transition-colors">سياسة الخصوصية | Privacy</a>
            </div>
          </footer>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

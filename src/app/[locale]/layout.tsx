import "../globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "الاتحاد العربي لعلوم الفضاء والفلك | AUASS",
    template: "%s | AUASS",
  },
  description: "الاتحاد العربي لعلوم الفضاء والفلك - منصة علمية مخصصة لتطوير علم الفلك وأبحاث الفضاء والتعاون في العالم العربي.",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
};
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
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
    <html lang={locale} dir={dir}>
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
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

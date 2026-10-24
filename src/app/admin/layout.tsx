import type { Metadata } from "next";
import "../globals.css";
import { bodyFont, headingFont } from "@/lib/fonts";
import { getAdmin } from "@/lib/adminAuth";
import { CONTENT_TYPES } from "@/lib/adminConfig";
import { logoutAction } from "./actions";

export const metadata: Metadata = { title: "لوحة التحكم | AUASS", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await getAdmin();
  return (
    <html lang="ar" dir="rtl" className={`${bodyFont.variable} ${headingFont.variable}`}>
      <body>
        {email && (
          <header className="border-b border-white/10 bg-[#050816]/90">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-sm">
              <nav className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a href="/admin" className="font-semibold text-amber-300">الرئيسية</a>
                {CONTENT_TYPES.map((t) => (
                  <a key={t.key} href={`/admin/${t.key}`} className="text-gray-300 hover:text-white">{t.label}</a>
                ))}
                <a href="/ar" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white">عرض الموقع ↗</a>
              </nav>
              <form action={logoutAction} className="flex items-center gap-3">
                <span dir="ltr" className="hidden text-gray-500 md:inline">{email}</span>
                <button className="rounded-lg border border-white/15 px-3 py-1.5 hover:border-amber-400/50">خروج</button>
              </form>
            </div>
          </header>
        )}
        <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
      </body>
    </html>
  );
}

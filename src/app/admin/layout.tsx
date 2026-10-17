import type { Metadata } from "next";
import "../globals.css";
import { bodyFont, headingFont } from "@/lib/fonts";
import { getAdmin } from "@/lib/adminAuth";
import { logoutAction } from "./actions";

export const metadata: Metadata = { title: "لوحة التحكم | AUASS", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await getAdmin();
  return (
    <html lang="ar" dir="rtl" className={`${bodyFont.variable} ${headingFont.variable}`}>
      <body>
        {email && (
          <header className="border-b border-white/10 bg-[#050816]/90">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 text-sm">
              <nav className="flex items-center gap-4">
                <a href="/admin/news" className="font-semibold text-amber-300">الأخبار</a>
                <a href="/ar" target="_blank" rel="noopener" className="text-gray-400 hover:text-white">عرض الموقع</a>
              </nav>
              <form action={logoutAction} className="flex items-center gap-3">
                <span dir="ltr" className="hidden text-gray-500 sm:inline">{email}</span>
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

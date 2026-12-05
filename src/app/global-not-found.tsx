import "./globals.css";
import { bodyFont, headingFont } from "@/lib/fonts";

export const metadata = { title: "404 | AUASS", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={`${bodyFont.variable} ${headingFont.variable}`}>
      <body className="text-white" style={{ backgroundColor: "#050816" }}>
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="text-6xl font-bold text-amber-300">404</h1>
          <p className="text-gray-300">الصفحة غير موجودة · Page not found</p>
          <a href="/ar" className="rounded-xl bg-amber-400 px-6 py-2.5 font-semibold text-[#050816] hover:bg-amber-300">الرئيسية / Home</a>
        </main>
      </body>
    </html>
  );
}

"use client";
import { usePathname } from "next/navigation";

export default function StructureNav({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const path = usePathname();
  const items = [
    { href: `/${locale}/about`, label: ar ? "نبذة عن الاتحاد" : "About" },
    { href: `/${locale}/structure/goals`, label: ar ? "الأهداف" : "Goals" },
    { href: `/${locale}/structure/president`, label: ar ? "رئيس الاتحاد" : "President" },
    { href: `/${locale}/structure/secretary`, label: ar ? "الأمين العام" : "Secretary General" },
    { href: `/${locale}/structure/high-council`, label: ar ? "المجلس الأعلى" : "High Council" },
  ];
  return (
    <nav className="relative z-20 border-y border-white/10 bg-[#050816]/80 backdrop-blur">
      <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-2 px-4 py-3">
        {items.map((i) => {
          const active = path === i.href;
          return (
            <a
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                active
                  ? "bg-amber-400 text-[#050816] font-semibold"
                  : "border border-white/10 text-gray-300 hover:border-amber-400/50 hover:text-amber-300"
              }`}
            >
              {i.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

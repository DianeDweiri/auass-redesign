import type { ReactNode } from "react";
import Starfield from "./Starfield";
import StructureNav from "./StructureNav";

export default function PageShell({
  locale, eyebrow, title, children, showNav = true,
}: { locale: string; eyebrow: string; title: string; children: ReactNode; showNav?: boolean }) {
  return (
    <main>
      <section className="relative overflow-hidden px-6 pt-14 pb-10 md:pt-24 md:pb-14 text-center">
        <Starfield />
        <div className="relative z-10 max-w-3xl mx-auto">
          <p className="text-xs tracking-[0.25em] uppercase text-amber-300/80">{eyebrow}</p>
          <h1 className="mt-4 text-3xl md:text-5xl font-bold leading-tight">{title}</h1>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
        </div>
      </section>
      {showNav && <StructureNav locale={locale} />}
      <div className="px-4 sm:px-6 py-12 pb-24 max-w-4xl mx-auto">{children}</div>
    </main>
  );
}

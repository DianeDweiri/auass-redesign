import PageShell from "@/components/PageShell";
import { about } from "@/content/union";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const c = about[ar ? "ar" : "en"];
  return (
    <PageShell locale={locale} eyebrow={ar ? "عن الاتحاد" : "About us"} title={c.title}>
      <p className="rise text-lg leading-[2] text-gray-200">{c.intro}</p>

      <div className="mt-10 grid sm:grid-cols-3 gap-4">
        {c.stats.map((s, i) => (
          <div key={i} className="rise rounded-2xl border border-amber-400/20 bg-white/[0.04] p-6 text-center" style={{ animationDelay: `${i * 120}ms` }}>
            <div className="text-4xl font-bold text-amber-300">{s.n}</div>
            <div className="mt-2 text-sm text-gray-400">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid md:grid-cols-2 gap-6">
        {[{ t: c.visionTitle, b: c.vision }, { t: c.missionTitle, b: c.mission }].map((x, i) => (
          <section key={i} className="rise rounded-2xl border border-white/10 bg-white/[0.04] p-7" style={{ animationDelay: `${300 + i * 120}ms` }}>
            <h2 className="text-xl font-semibold text-amber-300 mb-3">{x.t}</h2>
            <p className="text-gray-300 leading-[1.9]">{x.b}</p>
          </section>
        ))}
      </div>
    </PageShell>
  );
}

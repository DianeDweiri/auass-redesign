import { getTranslations } from "next-intl/server";
import PageShell from "@/components/PageShell";

type Member = { name: string; role: string; email?: string; image?: string };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const t = await getTranslations({ locale, namespace: "council" });
  const members = t.raw("members") as Member[];
  const src = (p: string) => (p.startsWith("/") || p.startsWith("http") ? p : `/${p}`);
  return (
    <PageShell locale={locale} eyebrow={ar ? "الهيكل التنظيمي" : "Organizational Structure"} title={ar ? "المجلس الأعلى" : "High Council"}>
      <p className="text-center text-gray-400 mb-10">
        {ar ? "الأعضاء العلميون والأكاديميون البارزون." : "Distinguished scientific and academic members."}
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m, i) => (
          <div
            key={i}
            className="rise rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center transition-colors hover:border-amber-400/40"
            style={{ animationDelay: `${Math.min(i, 12) * 50}ms` }}
          >
            {m.image ? (
              <img src={src(m.image)} alt={m.name} className="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-amber-400/40" />
            ) : (
              <div className="mx-auto h-24 w-24 rounded-full grid place-items-center bg-amber-400/10 text-3xl text-amber-300 ring-2 ring-amber-400/30">
                {m.name.trim().charAt(0)}
              </div>
            )}
            <h3 className="mt-4 font-semibold">{m.name}</h3>
            <p className="mt-1 text-sm text-amber-300/90">{m.role}</p>
            {m.email && (
              <a href={`mailto:${m.email}`} dir="ltr" className="mt-2 inline-block text-xs text-gray-400 hover:text-amber-300 break-all">
                {m.email}
              </a>
            )}
          </div>
        ))}
      </div>
    </PageShell>
  );
}

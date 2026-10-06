import PageShell from "@/components/PageShell";
import { goals } from "@/content/union";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const list = goals[ar ? "ar" : "en"];
  return (
    <PageShell locale={locale} eyebrow={ar ? "الهيكل التنظيمي" : "Organizational Structure"} title={ar ? "الأهداف" : "Goals"}>
      <p className="text-center text-gray-400 mb-10">
        {ar ? "الأهداف الاستراتيجية للاتحاد." : "The strategic goals of the Union."}
      </p>
      <ol className="grid md:grid-cols-2 gap-4">
        {list.map((g, i) => (
          <li
            key={i}
            className="rise group flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-amber-400/40 hover:bg-amber-400/[0.05]"
            style={{ animationDelay: `${Math.min(i, 10) * 60}ms` }}
          >
            <span className="shrink-0 text-3xl font-bold text-amber-400/70 group-hover:text-amber-300 tabular-nums w-10">
              {(i + 1).toLocaleString(ar ? "ar-EG" : "en")}
            </span>
            <p className="text-gray-300 leading-[1.9] text-[15px]">{g}</p>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}

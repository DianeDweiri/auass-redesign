import { getReferenceList } from "@/lib/reference";

export const metadata = { title: "مرجع فلكي | Astronomy Reference" };

export default async function ReferencePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const items = await getReferenceList();
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-14 md:py-24">
      <h1 className="text-center text-3xl font-bold md:text-4xl">{ar ? "مرجع فلكي" : "Astronomy Reference"}</h1>
      <div className="mx-auto mb-4 mt-5 h-px w-24 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      <p className="mb-12 text-center text-gray-400">
        {ar ? "قوائم وجداول ومعلومات فلكية للرجوع إليها." : "Lists, tables and astronomy facts to look things up."}
      </p>
      {items.length === 0 ? (
        <p className="text-center text-gray-500">{ar ? "لا يوجد محتوى حاليًا." : "No content yet."}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r) => (
            <a
              key={r.id}
              href={`/${locale}/reference/${r.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-all hover:-translate-y-1 hover:border-amber-400/40"
            >
              <span className="text-2xl text-amber-400/70 transition-colors group-hover:text-amber-300">✦</span>
              <h2 className="font-semibold leading-snug transition-colors group-hover:text-amber-300">
                {(ar ? r.title_ar : r.title_en) || r.title_ar}
              </h2>
            </a>
          ))}
        </div>
      )}
    </main>
  );
}

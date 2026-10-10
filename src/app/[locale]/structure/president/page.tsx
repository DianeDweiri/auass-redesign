import { getTranslations } from "next-intl/server";
import PageShell from "@/components/PageShell";
import Letter from "@/components/Letter";
import { president } from "@/content/union";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const t = await getTranslations({ locale, namespace: "director" });
  const c = president[ar ? "ar" : "en"];
  return (
    <PageShell locale={locale} eyebrow={ar ? "الهيكل التنظيمي" : "Organizational Structure"} title={ar ? "رئيس الاتحاد" : "President of the Union"}>
      <Letter
        image="/AUASSDierctor.jpg"
        name={t("name")}
        role={t.has("role") ? t("role") : undefined}
        sub={t.has("sub") ? t("sub") : undefined}
        heading={c.heading}
        paragraphs={c.paragraphs}
        signoff={c.signoff}
      />
    </PageShell>
  );
}

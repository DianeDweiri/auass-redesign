import PageShell from "@/components/PageShell";
import PaymentForm from "@/components/PaymentForm";

export const metadata = { title: "المدفوعات | Payments" };

export default async function PaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ar = locale === "ar";
  const price = Number(process.env.PAYMENT_PRICE_JOD) || 0;
  return (
    <PageShell locale={locale} showNav={false} eyebrow={ar ? "الإجراءات" : "Actions"} title={ar ? "رسوم العضوية" : "Membership Payment"}>
      <p className="text-center text-gray-400 mb-10">
        {ar ? "أكمل بياناتك ثم انتقل إلى صفحة الدفع الآمنة." : "Enter your details, then continue to the secure payment page."}
      </p>
      <PaymentForm locale={locale} price={price} />
    </PageShell>
  );
}

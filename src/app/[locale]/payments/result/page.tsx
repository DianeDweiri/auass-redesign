export const metadata = { title: "نتيجة الدفع | Payment result" };

export default async function ResultPage({
  params, searchParams,
}: { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string; ref?: string }> }) {
  const { locale } = await params;
  const { status, ref } = await searchParams;
  const ar = locale === "ar";
  const ok = status === "paid";
  const pending = status === "pending";

  const title = ok
    ? ar ? "تمت عملية الدفع بنجاح" : "Payment successful"
    : pending
    ? ar ? "العملية قيد المعالجة" : "Payment pending"
    : ar ? "لم تتم عملية الدفع" : "Payment failed";
  const msg = ok
    ? ar ? "شكرًا لك. تم استلام دفعتك وسنتواصل معك عبر البريد الإلكتروني." : "Thank you. Your payment was received and we will contact you by email."
    : pending
    ? ar ? "ما زالت العملية قيد المراجعة. سنراسلك عند تأكيدها." : "Your payment is still being reviewed. We will email you once it is confirmed."
    : ar ? "لم يتم خصم أي مبلغ. يمكنك المحاولة مرة أخرى." : "You were not charged. You can try again.";

  return (
    <main className="px-6 py-32 min-h-screen max-w-xl mx-auto text-center">
      <div className={`mx-auto h-20 w-20 rounded-full grid place-items-center text-4xl ${ok ? "bg-emerald-500/15 text-emerald-300" : pending ? "bg-amber-400/15 text-amber-300" : "bg-red-500/15 text-red-300"}`}>
        {ok ? "✓" : pending ? "…" : "✕"}
      </div>
      <h1 className="mt-6 text-2xl md:text-3xl font-bold">{title}</h1>
      <p className="mt-4 text-gray-300 leading-loose">{msg}</p>
      {ref && <p className="mt-4 text-xs text-gray-500" dir="ltr">Ref: {ref}</p>}
      <div className="mt-8 flex justify-center gap-3">
        <a href={`/${locale}`} className="rounded-full border border-white/15 px-6 py-2.5 hover:border-amber-400/50">{ar ? "الرئيسية" : "Home"}</a>
        {!ok && !pending && (
          <a href={`/${locale}/payments`} className="rounded-full bg-amber-400 px-6 py-2.5 font-semibold text-[#050816]">{ar ? "حاول مجددًا" : "Try again"}</a>
        )}
      </div>
    </main>
  );
}

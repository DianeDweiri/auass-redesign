"use client";
import { useState } from "react";

const COUNTRIES: [string, string, string][] = [
  ["JO", "الأردن", "Jordan"], ["AE", "الإمارات", "UAE"], ["SA", "السعودية", "Saudi Arabia"],
  ["EG", "مصر", "Egypt"], ["IQ", "العراق", "Iraq"], ["PS", "فلسطين", "Palestine"],
  ["LB", "لبنان", "Lebanon"], ["SY", "سوريا", "Syria"], ["KW", "الكويت", "Kuwait"],
  ["QA", "قطر", "Qatar"], ["BH", "البحرين", "Bahrain"], ["OM", "عُمان", "Oman"],
  ["YE", "اليمن", "Yemen"], ["SD", "السودان", "Sudan"], ["LY", "ليبيا", "Libya"],
  ["TN", "تونس", "Tunisia"], ["DZ", "الجزائر", "Algeria"], ["MA", "المغرب", "Morocco"],
  ["MR", "موريتانيا", "Mauritania"], ["SO", "الصومال", "Somalia"], ["DJ", "جيبوتي", "Djibouti"],
  ["KM", "جزر القمر", "Comoros"], ["US", "الولايات المتحدة", "United States"],
  ["GB", "بريطانيا", "United Kingdom"], ["DE", "ألمانيا", "Germany"], ["TR", "تركيا", "Türkiye"],
];

export default function PaymentForm({ locale, price }: { locale: string; price: number }) {
  const ar = locale === "ar";
  const [f, setF] = useState({ name: "", email: "", country: "JO", company: "", notes: "", quantity: 1, terms: false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: string | number | boolean) => setF((p) => ({ ...p, [k]: v }));
  const total = (price * f.quantity).toFixed(2);

  const submit = async () => {
    setErr("");
    if (f.name.trim().length < 3 || !/^\S+@\S+\.\S+$/.test(f.email) || !f.terms) {
      setErr(ar ? "يرجى تعبئة الحقول المطلوبة والموافقة على الشروط." : "Please fill the required fields and accept the terms.");
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, locale }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error || "error");
      window.location.href = d.url;
    } catch {
      setErr(ar ? "تعذر بدء عملية الدفع. حاول مرة أخرى لاحقًا." : "Could not start the payment. Please try again later.");
      setBusy(false);
    }
  };

  const input = "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-amber-400/60 outline-none text-base sm:text-sm placeholder:text-gray-500";
  const label = "block text-sm text-gray-300 mb-1.5";

  return (
    <div className="grid md:grid-cols-5 gap-6">
      <div className="md:col-span-3 rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 space-y-5">
        <div>
          <label className={label}>{ar ? "الاسم الكامل *" : "Full name *"}</label>
          <input className={input} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
        </div>
        <div>
          <label className={label}>{ar ? "البريد الإلكتروني *" : "Email *"}</label>
          <input className={input} dir="ltr" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className={label}>{ar ? "الدولة *" : "Country *"}</label>
            <select className={input} value={f.country} onChange={(e) => set("country", e.target.value)}>
              {COUNTRIES.map(([c, a, e]) => (
                <option key={c} value={c} className="bg-[#050816]">{ar ? a : e}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>{ar ? "اسم المؤسسة (اختياري)" : "Company (optional)"}</label>
            <input className={input} value={f.company} onChange={(e) => set("company", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={label}>{ar ? "ملاحظات (اختياري)" : "Notes (optional)"}</label>
          <textarea className={input} rows={3} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </div>

      <aside className="md:col-span-2 rounded-2xl border border-amber-400/25 bg-amber-400/[0.04] p-6 sm:p-8 h-fit md:sticky md:top-28">
        <h2 className="text-lg font-semibold text-amber-300">{ar ? "ملخص الطلب" : "Order summary"}</h2>
        <div className="mt-5 flex items-center justify-between text-sm">
          <span>{ar ? "رسوم العضوية" : "Membership"}</span>
          <span dir="ltr">{price.toFixed(2)} JOD</span>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span>{ar ? "الكمية" : "Quantity"}</span>
          <div className="flex items-center gap-3" dir="ltr">
            <button type="button" onClick={() => set("quantity", Math.max(1, f.quantity - 1))} className="h-8 w-8 rounded-full border border-white/20 hover:border-amber-400">−</button>
            <span className="w-4 text-center">{f.quantity}</span>
            <button type="button" onClick={() => set("quantity", Math.min(10, f.quantity + 1))} className="h-8 w-8 rounded-full border border-white/20 hover:border-amber-400">+</button>
          </div>
        </div>
        <div className="mt-5 pt-5 border-t border-white/10 flex items-center justify-between">
          <span className="font-semibold">{ar ? "الإجمالي" : "Total"}</span>
          <span className="text-2xl font-bold text-amber-300" dir="ltr">{total} JOD</span>
        </div>

        <label className="mt-6 flex gap-3 items-start text-sm text-gray-300 cursor-pointer">
          <input type="checkbox" checked={f.terms} onChange={(e) => set("terms", e.target.checked)} className="mt-1 accent-amber-400" />
          <span>
            {ar ? "قرأتُ " : "I have read and agree to the "}
            <a href={`/${locale}/terms`} target="_blank" className="text-amber-300 underline underline-offset-4">{ar ? "الشروط والأحكام" : "terms & conditions"}</a>
            {ar ? " وأوافق عليها *" : " *"}
          </span>
        </label>

        {err && <p className="mt-4 text-sm text-red-400">{err}</p>}

        <button
          onClick={submit}
          disabled={busy}
          className="mt-6 w-full rounded-xl bg-amber-400 py-3.5 font-semibold text-[#050816] transition hover:bg-amber-300 disabled:opacity-60"
        >
          {busy ? (ar ? "جارٍ التحويل…" : "Redirecting…") : ar ? "ادفع الآن" : "Pay now"}
        </button>
        <p className="mt-3 text-center text-xs text-gray-400">
          {ar ? "دفع آمن عبر بوابة PayTabs. لا نحفظ بيانات بطاقتك." : "Secure payment via PayTabs. We never store your card details."}
        </p>
      </aside>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";

const SYNODIC = 29.530588853;
const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
// Total solar eclipse visible across Egypt / Arabia (partial in Jordan)
const NEXT_ECLIPSE = Date.UTC(2027, 7, 2, 10, 0);

const PHASES = {
  ar: ["محاق", "هلال متزايد", "تربيع أول", "أحدب متزايد", "بدر", "أحدب متناقص", "تربيع أخير", "هلال متناقص"],
  en: ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"],
};

function moonFraction(d: Date) {
  const days = (d.getTime() - REF_NEW_MOON) / 86400000;
  return (((days % SYNODIC) + SYNODIC) % SYNODIC) / SYNODIC;
}

function MoonIcon({ f }: { f: number }) {
  const r = 18, c = 22;
  const waning = f >= 0.5;
  const fp = waning ? 1 - f : f;
  const cosT = Math.cos(2 * Math.PI * fp);
  const rx = Math.abs(cosT) * r;
  const sweep = cosT > 0 ? 0 : 1;
  const d = `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} A ${rx} ${r} 0 0 ${sweep} ${c} ${c - r} Z`;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
      <circle cx={c} cy={c} r={r} fill="#1b2340" stroke="#d4a73a" strokeOpacity="0.4" />
      <path d={d} fill="#f3e3b0" transform={waning ? `translate(${c * 2} 0) scale(-1 1)` : undefined} />
    </svg>
  );
}

export default function SkyToday({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);
  if (!now) return <div className="h-24 mt-10" />;

  const f = moonFraction(now);
  const illum = Math.round(((1 - Math.cos(2 * Math.PI * f)) / 2) * 100);
  const phaseName = PHASES[ar ? "ar" : "en"][Math.round(f * 8) % 8];
  const hijri = new Intl.DateTimeFormat(
    ar ? "ar-SA-u-ca-islamic-umalqura-nu-latn" : "en-u-ca-islamic-umalqura",
    { day: "numeric", month: "long", year: "numeric" }
  ).format(now);
  const days = Math.max(0, Math.ceil((NEXT_ECLIPSE - now.getTime()) / 86400000));

  const card = "flex w-full max-w-xs sm:w-auto sm:max-w-none items-center gap-3 rounded-xl border border-white/10 bg-white/5 backdrop-blur px-3 py-2 sm:px-4 sm:py-3 text-start";
  const label = "text-[11px] uppercase tracking-wider text-amber-300/80";

  return (
    <div className="mt-8 sm:mt-10 flex flex-col items-center sm:flex-row sm:flex-wrap justify-center gap-2 sm:gap-3">
      <div className={card}>
        <MoonIcon f={f} />
        <div>
          <div className={label}>{ar ? "القمر الآن" : "Moon tonight"}</div>
          <div className="text-sm">{phaseName} · {illum}%</div>
        </div>
      </div>
      <div className={card}>
        <div>
          <div className={label}>{ar ? "التاريخ الهجري" : "Hijri date"}</div>
          <div className="text-sm">{hijri}</div>
        </div>
      </div>
      <div className={card}>
        <div>
          <div className={label}>{ar ? "الكسوف الكلي القادم" : "Next total solar eclipse"}</div>
          <div className="text-sm">
            {ar ? `بعد ${days} يومًا · 2 أغسطس 2027` : `in ${days} days · Aug 2, 2027`}
          </div>
        </div>
      </div>
    </div>
  );
}

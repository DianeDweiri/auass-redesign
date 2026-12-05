import { getTickerItems } from "@/lib/ticker";

export default async function LatestTicker({ locale }: { locale: string }) {
  const items = await getTickerItems(locale);
  if (!items.length) return null;
  const ar = locale === "ar";
  const track = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <li key={i} className="shrink-0">
          <a href={it.href} dir={ar ? "rtl" : "ltr"} tabIndex={hidden ? -1 : undefined}
            className="flex items-center gap-2.5 px-6 text-sm text-gray-200 transition-colors hover:text-amber-300">
            <span className="rounded-full border border-amber-400/40 px-2 py-0.5 text-xs text-amber-300">{it.kind}</span>
            <span className="whitespace-nowrap">{it.title}</span>
            <span className="text-amber-400/60">✦</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={ar ? "آخر المستجدات" : "Latest updates"} className="border-y border-white/10 bg-[#050816]/80">
      <div dir="ltr" className="ticker flex items-stretch overflow-hidden">
        <div className="z-10 flex shrink-0 items-center bg-amber-400 px-4 text-sm font-bold text-[#050816]">
          {ar ? "آخر المستجدات" : "Latest"}
        </div>
        <div className="relative flex-1 overflow-hidden py-3">
          <div className={`ticker-track flex w-max ${ar ? "ticker-rev" : ""}`} style={{ animationDuration: `${items.length * 6}s` }}>
            {track(false)}
            {track(true)}
          </div>
        </div>
      </div>
    </section>
  );
}

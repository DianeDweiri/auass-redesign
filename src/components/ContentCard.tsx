export default function ContentCard({
  href, image, title, date, text, ar,
}: {
  href: string; image?: string | null; title?: string | null;
  date?: string; text?: string; ar: boolean;
}) {
  return (
    <a
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-[0_0_30px_rgba(212,167,58,0.12)]"
    >
      <div className="aspect-[16/10] overflow-hidden bg-white/5">
        {image ? (
          <img
            src={image}
            alt={title ?? ""}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-4xl text-amber-400/30">✦</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {date && <p className="mb-2 text-xs text-amber-300/80">{date}</p>}
        <h3 className="mb-3 line-clamp-2 text-lg font-semibold leading-snug transition-colors group-hover:text-amber-300">{title}</h3>
        {text && <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-gray-300">{text}</p>}
        <span className="mt-5 text-sm font-medium text-amber-300">{ar ? "اقرأ المزيد ←" : "Read more →"}</span>
      </div>
    </a>
  );
}

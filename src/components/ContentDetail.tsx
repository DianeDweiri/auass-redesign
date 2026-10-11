import RichText from "./RichText";

export default function ContentDetail({
  backHref, backLabel, title, meta, image, body,
}: {
  backHref: string; backLabel: string; title: string;
  meta?: string; image?: string | null; body: string;
}) {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-14 md:py-24 sm:px-6">
      <a href={backHref} className="text-sm text-amber-300 hover:text-amber-200">{backLabel}</a>
      <h1 className="mt-6 text-3xl font-bold leading-snug md:text-4xl">{title}</h1>
      {meta && <p className="mt-4 text-sm text-gray-400">{meta}</p>}
      <div className="mt-6 h-px w-24 bg-gradient-to-r from-amber-400 to-transparent" />
      {image && <img src={image} alt={title} className="mt-8 w-full rounded-2xl border border-white/10" />}
      <RichText images text={body} className="mt-8 text-base leading-[2] text-gray-300 md:text-lg" />
      <a href={backHref} className="mt-14 inline-block rounded-full border border-amber-400/40 px-6 py-2.5 text-sm text-amber-300 transition-colors hover:bg-amber-400/10">
        {backLabel}
      </a>
    </main>
  );
}

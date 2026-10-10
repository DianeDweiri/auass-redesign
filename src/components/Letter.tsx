import { Fragment } from "react";

function linkify(text: string) {
  return text.split(/([\w.+-]+@[\w-]+\.[\w.]+)/).map((p, i) =>
    p.includes("@") ? (
      <a key={i} href={`mailto:${p}`} dir="ltr" className="text-amber-300 underline underline-offset-4">{p}</a>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    )
  );
}

export default function Letter({
  image, name, role, sub, heading, paragraphs, signoff,
}: {
  image: string; name: string; role?: string; sub?: string;
  heading?: string; paragraphs: string[]; signoff: string[];
}) {
  return (
    <article className="rise relative rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-10 md:p-14">
      <div className="flex flex-col items-center text-center mb-10">
        <div className="p-[3px] rounded-full bg-gradient-to-br from-amber-300 via-amber-600 to-amber-300 shadow-[0_0_40px_rgba(218,165,32,0.25)]">
          <div className="bg-[#050816] p-1 rounded-full">
            <img src={image} alt={name} className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover" />
          </div>
        </div>
        <h2 className="mt-5 text-xl md:text-2xl font-semibold">{name}</h2>
        {role && <p className="mt-1 text-amber-300">{role}</p>}
        {sub && <p className="mt-1 text-sm text-gray-400">{sub}</p>}
      </div>

      {heading && <h3 className="mb-8 text-center text-xl font-semibold leading-snug text-amber-300 md:text-2xl">{heading}</h3>}

      <div className="space-y-6 text-gray-300 leading-[2] text-[15px] md:text-base">
        {paragraphs.map((p, i) => (
          <p key={i} className={i === 0 ? "text-lg md:text-xl text-white leading-[1.9]" : ""}>{linkify(p)}</p>
        ))}
      </div>

      <div className="mt-12 pt-6 border-t border-white/10">
        <p className="text-gray-400">{signoff[0]}</p>
        <p className="mt-1 text-lg font-semibold text-amber-300">{signoff[1]}</p>
        {signoff.slice(2).map((l, i) => (
          <p key={i} className="text-sm text-gray-400">{l}</p>
        ))}
      </div>
    </article>
  );
}

import { Fragment, type ReactNode } from "react";
import VideoEmbed from "@/components/VideoEmbed";

const TOKEN = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|https?:\/\/[^\s<>()]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;
const LINK = "text-amber-300 underline underline-offset-4 decoration-amber-300/40 hover:decoration-amber-300 break-words";
const safe = (u: string) => (/^(https?:\/\/|mailto:)/i.test(u) ? u : null);

function inline(text: string, ar = true): ReactNode[] {
  return text.split(TOKEN).map((p, i) => {
    if (!p) return null;
    let m = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) {
      const h = safe(m[2]);
      return h ? <a key={i} href={h} target="_blank" rel="noopener noreferrer" className={LINK}>{m[1]}</a> : <Fragment key={i}>{m[1]}</Fragment>;
    }
    m = p.match(/^\*\*([^*]+)\*\*$/);
    if (m) return <strong key={i} className="font-semibold text-white">{m[1]}</strong>;
    if (/^https?:\/\//i.test(p)) {
      const tail = p.match(/[.,;:!?،]+$/)?.[0] ?? "";
      const url = tail ? p.slice(0, -tail.length) : p;
      return (
        <Fragment key={i}>
          <a href={url} target="_blank" rel="noopener noreferrer" title={url} className={LINK}>{/\.pdf($|\?)/i.test(url) ? (ar ? "تحميل الملف (PDF)" : "Download file (PDF)") : (ar ? "لمزيد من التفاصيل" : "More details")}</a>{tail}
        </Fragment>
      );
    }
    if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(p)) {
      return <a key={i} href={`mailto:${p}`} dir="ltr" className={LINK}>{p}</a>;
    }
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export default function RichText({ text, className = "", images = false }: { text: string; className?: string; images?: boolean }) {
  const ar = /[\u0600-\u06FF]/.test(text);
  const blocks = text.replace(/\r\n/g, "\n").trim().split(/\n{2,}/).filter(Boolean);
  return (
    <div className={`space-y-5 ${className}`}>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const vid = b.trim().match(/^@\[video\]\((https:\/\/[^)\s]+)\)$/);
        if (vid) return <VideoEmbed key={i} url={vid[1]} />;
        const img = b.trim().match(/^!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)$/);
        if (img) {
          return images ? (
            <img key={i} src={img[2]} alt={img[1]} loading="lazy" decoding="async" className="mx-auto h-auto max-w-full rounded-xl border border-white/10" />
          ) : null;
        }
        if (lines.length >= 2 && lines.every((l) => l.trim().startsWith("|")) && /^\|\s*:?-{3,}/.test(lines[1].trim())) {
          const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
          const head = cells(lines[0]);
          const rows = lines.slice(2).map(cells);
          return (
            <div key={i} className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-start text-sm">
                <thead className="bg-white/[0.06] text-amber-300">
                  <tr>{head.map((c, j) => <th key={j} className="px-4 py-2.5 text-start font-semibold">{inline(c, ar)}</th>)}</tr>
                </thead>
                <tbody>
                  {rows.map((r, j) => (
                    <tr key={j} className="border-t border-white/10">
                      {r.map((c, k) => <td key={k} className="px-4 py-2 align-top">{inline(c, ar)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
          return (
            <ul key={i} className="list-disc ps-6 space-y-1.5 marker:text-amber-400">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-•]\s+/, ""), ar)}</li>)}
            </ul>
          );
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>{j > 0 && <br />}{inline(l, ar)}</Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

// plain-text preview for cards (strips links/bold so no raw markdown shows)
export function excerpt(text: string | null | undefined, max = 170) {
  if (!text) return "";
  const t = text.replace(/@\[video\]\([^)\s]+\)/g, "")
    .replace(/!\[[^\]]*\]\([^)\s]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, "") + "…" : t;
}

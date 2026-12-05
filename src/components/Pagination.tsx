export default function Pagination({
  page, total, size, href, ar, latin,
}: { page: number; total: number; size: number; href: (p: number) => string; ar: boolean; latin?: boolean }) {
  const pages = Math.ceil(total / size);
  if (pages <= 1) return null;
  const nums: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const base = "min-w-10 rounded-full border px-3 py-2 text-center text-sm transition-colors";
  return (
    <nav className="mt-14 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 && <a href={href(page - 1)} className={`${base} border-white/10 hover:border-amber-400/50`}>{ar ? "السابق" : "Previous"}</a>}
      {nums.map((n, i) =>
        n === "…" ? (
          <span key={i} className="px-1 text-gray-500">…</span>
        ) : (
          <a key={i} href={href(n)} className={`${base} ${n === page ? "border-amber-400 bg-amber-400 font-semibold text-[#050816]" : "border-white/10 hover:border-amber-400/50"}`}>
            {n.toLocaleString(latin ? "en-US" : ar ? "ar-EG" : "en")}
          </a>
        )
      )}
      {page < pages && <a href={href(page + 1)} className={`${base} border-white/10 hover:border-amber-400/50`}>{ar ? "التالي" : "Next"}</a>}
    </nav>
  );
}

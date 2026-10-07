"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export default function PhotoGrid({ photos, ar }: { photos: { id: number; url: string }[]; ar: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const startX = useRef<number | null>(null);
  const n = photos.length;
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, go]);

  const btn = "absolute grid h-11 w-11 place-items-center rounded-full bg-white/10 text-xl text-white backdrop-blur transition hover:bg-amber-400 hover:text-[#050816]";

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setOpen(i)}
            aria-label={`${ar ? "صورة" : "Photo"} ${i + 1}`}
            className="aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <img src={p.url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          dir="ltr"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (startX.current === null) return;
            const dx = e.changedTouches[0].clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
        >
          <img
            src={photos[open].url}
            alt=""
            draggable={false}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[96vw] select-none object-contain"
          />
          <button aria-label="Close" className={`${btn} right-4 top-4`} onClick={(e) => { e.stopPropagation(); setOpen(null); }}>✕</button>
          {n > 1 && (
            <>
              <button aria-label="Previous" className={`${btn} left-3 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); go(-1); }}>‹</button>
              <button aria-label="Next" className={`${btn} right-3 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); go(1); }}>›</button>
            </>
          )}
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1 text-sm text-gray-200">
            {open + 1} / {n}
          </p>
        </div>
      )}
    </>
  );
}

"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Starfield from "./Starfield";

type Slide = { img: string; title: string };

const GOLD = "#d4a73a";
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const POINTERS = [20, 75, 140, 200, 265, 320];
const GAP = 16;

export default function HeroStage({
  slides,
  locale,
  children,
}: {
  slides: Slide[];
  locale: string;
  children: ReactNode;
}) {
  const ar = locale === "ar";
  const n = slides.length;
  const reps = n ? Math.max(2, Math.ceil(10 / n)) : 0;

  const root = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const outer = useRef<SVGGElement>(null);
  const rete = useRef<SVGGElement>(null);
  const alidade = useRef<SVGGElement>(null);
  const [idx, setIdx] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0, vel = 0, lastX = 0, lastIdx = -1, raf = 0;
    let dragging = false, visible = true;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (!dragging) {
        angle += vel + (reduce ? 0 : 0.05);
        vel *= reduce ? 0.8 : 0.94;
        if (Math.abs(vel) < 0.001) vel = 0;
      }
      outer.current?.setAttribute("transform", `rotate(${angle * 0.5} 200 200)`);
      rete.current?.setAttribute("transform", `rotate(${-angle} 200 200)`);
      alidade.current?.setAttribute("transform", `rotate(${angle * 2} 200 200)`);

      const s = strip.current;
      const first = s?.firstElementChild as HTMLElement | null;
      if (s && first && n) {
        const step = first.offsetWidth + GAP;
        const period = n * step;
        const off = (((angle * 6) % period) + period) % period;
        s.style.transform = `translate3d(${-off}px,0,0)`;
        const i = Math.round((off + el.clientWidth / 2 - first.offsetWidth / 2) / step) % n;
        if (i !== lastIdx) { lastIdx = i; setIdx(i); }
      }
    };

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      dragging = true; lastX = e.clientX; vel = 0;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      angle += dx * 0.4;
      vel = Math.max(-8, Math.min(8, dx * 0.24 + vel * 0.4));
      if (Math.abs(dx) > 2) setTouched(true);
    };
    const up = () => { dragging = false; };

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(el);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [n]);

  const mask = "linear-gradient(to right, transparent, #000 15%, #000 85%, transparent)";

  return (
    <section
      id="home"
      ref={root}
      className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden select-none"
      style={{ touchAction: "pan-y" }}
    >
      <Starfield />

      {n > 0 && (
        <div
          dir="ltr"
          aria-hidden
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-72 md:h-[26rem] overflow-hidden pointer-events-none opacity-45"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        >
          <div ref={strip} className="flex h-full will-change-transform" style={{ gap: GAP }}>
            {Array.from({ length: reps * n }, (_, i) => (
              <div
                key={i}
                className="h-full shrink-0 w-48 md:w-72 rounded-2xl overflow-hidden border border-amber-400/20"
              >
                <img
                  src={slides[i % n].img}
                  alt=""
                  draggable={false}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* keeps the title readable over the images */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at center, rgba(5,8,22,0.8), transparent 65%)" }}
      />

      <svg
        viewBox="0 0 400 400"
        aria-hidden
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(95vw,85vh,760px)] opacity-30 pointer-events-none"
        fill="none"
        stroke={GOLD}
      >
        <g ref={outer}>
          <circle cx="200" cy="200" r="192" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="178" strokeWidth="0.6" />
          {TICKS.map((a) => (
            <line
              key={a}
              x1="200" y1="8" x2="200" y2={a % 30 === 0 ? 24 : 15}
              strokeWidth={a % 30 === 0 ? 1.4 : 0.6}
              transform={`rotate(${a} 200 200)`}
            />
          ))}
        </g>
        <g ref={rete}>
          <circle cx="200" cy="170" r="125" strokeWidth="1.2" strokeDasharray="2 5" />
          <circle cx="200" cy="200" r="150" strokeWidth="0.8" />
          {POINTERS.map((a) => (
            <path
              key={a}
              d="M200 44 L205 56 L200 68 L195 56 Z"
              fill={GOLD}
              stroke="none"
              transform={`rotate(${a} 200 200)`}
            />
          ))}
        </g>
        <g>
          <circle cx="200" cy="200" r="100" strokeWidth="0.8" />
          <circle cx="200" cy="200" r="64" strokeWidth="0.8" />
          <circle cx="200" cy="200" r="28" strokeWidth="1" />
          <line x1="200" y1="60" x2="200" y2="340" strokeWidth="0.6" />
          <line x1="60" y1="200" x2="340" y2="200" strokeWidth="0.6" />
          <circle cx="200" cy="200" r="3" fill={GOLD} stroke="none" />
        </g>
        <g ref={alidade}>
          <line x1="200" y1="30" x2="200" y2="370" strokeWidth="1" />
          <circle cx="200" cy="30" r="4" fill={GOLD} stroke="none" />
        </g>
      </svg>

      {children}

      <div className="absolute bottom-6 inset-x-0 z-20 text-center px-6">
        {!touched && (
          <p className="text-xs text-amber-300/70 mb-2 animate-pulse">
            {ar ? "اسحب لتدوير الإسطرلاب" : "Drag to turn the astrolabe"}
          </p>
        )}
        {n > 0 && (
          <a
            href={`/${locale}/news`}
            className="inline-block max-w-full truncate text-sm text-gray-200 hover:text-amber-300 transition-colors"
          >
            {slides[idx]?.title}
          </a>
        )}
      </div>
    </section>
  );
}

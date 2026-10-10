"use client";
import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; r: number; p: number };

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, mx = 0, my = 0;
    let stars: Star[] = [];

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduce) { s.x += 0.04 * s.z; if (s.x > w + 5) s.x = -5; }
        const px = s.x + mx * 14 * s.z;
        const py = s.y + my * 14 * s.z;
        ctx.globalAlpha = (0.55 + 0.45 * Math.sin(t / 900 + s.p)) * s.z;
        ctx.fillStyle = s.r > 1.2 ? "#ffe9a8" : "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, s.r * s.z + 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(260, Math.floor((w * h) / 6000));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        z: Math.random() * 0.8 + 0.2, r: Math.random() * 1.3 + 0.3,
        p: Math.random() * Math.PI * 2,
      }));
      if (reduce) draw(0);
    };

    const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduce) {
      window.addEventListener("pointermove", onMove);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="starfield absolute inset-0 w-full h-full pointer-events-none" />;
}

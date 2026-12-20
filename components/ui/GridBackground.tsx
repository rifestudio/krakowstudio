"use client";

import { useEffect, useRef } from "react";
import { live } from "@/lib/store";

/**
 * Fixed modular grid: 12 columns aligned to the site container + baseline rows.
 * Intersections near the pointer light up as tiny diamonds. Redraws only on input.
 */
export function GridBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = !window.matchMedia("(hover: hover)").matches;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0,
      ex = -9999,
      ey = -9999,
      settled = false;
    const ROW = 96;

    const columns = () => {
      const max = 1280;
      const pad = Math.min(40, Math.max(20, w * 0.04));
      const inner = Math.min(w, max) - pad * 2;
      const left = (w - Math.min(w, max)) / 2 + pad;
      const cols = w < 768 ? 4 : 12;
      return Array.from({ length: cols + 1 }, (_, i) => Math.round(left + (inner / cols) * i) + 0.5);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      schedule();
    };

    const draw = () => {
      raf = 0;
      const k = reduced ? 1 : 0.18;
      ex += (live.px - ex) * k;
      ey += (live.py - ey) * k;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const xs = columns();
      // vertical columns
      ctx.strokeStyle = "rgba(13,13,15,0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const x of xs) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      // baseline rows with a slow parallax
      const off = reduced ? 0 : -((live.scroll * 0.25) % ROW);
      for (let y = off; y < h + ROW; y += ROW) {
        const yy = Math.round(y) + 0.5;
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
      }
      ctx.stroke();

      // diamonds at intersections near the pointer
      if (!touch) {
        const R = 180;
        for (const x of xs) {
          if (Math.abs(x - ex) > R) continue;
          for (let y = off; y < h + ROW; y += ROW) {
            const d = Math.hypot(x - ex, y - ey);
            if (d > R) continue;
            const t = 1 - d / R;
            const s = 1.5 + t * 4.5;
            ctx.fillStyle = `rgba(88,101,255,${0.15 + t * 0.75})`;
            ctx.beginPath();
            ctx.moveTo(x, y - s);
            ctx.lineTo(x + s, y);
            ctx.lineTo(x, y + s);
            ctx.lineTo(x - s, y);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      settled = Math.abs(live.px - ex) < 0.5 && Math.abs(live.py - ey) < 0.5;
      if (!settled) schedule();
    };

    let lastScroll = -1;
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const watch = () => {
      if (live.scroll !== lastScroll) {
        lastScroll = live.scroll;
        schedule();
      }
      watchRaf = requestAnimationFrame(watch);
    };
    let watchRaf = requestAnimationFrame(watch);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(watchRaf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", schedule);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-0" aria-hidden />;
}

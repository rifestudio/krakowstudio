"use client";

import { useEffect, useRef, useState } from "react";

const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

interface Body {
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  r: number;
}

/** ↑↑↓↓←→←→BA — every diamond on screen drops and piles up at the bottom. Throw them around. */
export function Konami({ restoreLabel }: { restoreLabel: string }) {
  const [active, setActive] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const hidden = useRef<HTMLElement[]>([]);

  useEffect(() => {
    let i = 0;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === CODE[i] ? i + 1 : k === CODE[0] ? 1 : 0;
      if (i === CODE.length) {
        i = 0;
        setActive(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!active || !layer.current) return;
    const root = layer.current;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const floor = vh - 34;
    const bodies: Body[] = [];
    const add = (x: number, y: number, size: number, vy = 0) => {
      const el = document.createElement("div");
      el.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;background:#5865FF;will-change:transform;touch-action:none;cursor:grab`;
      root.appendChild(el);
      bodies.push({ el, x, y, vx: (Math.random() - 0.5) * 200, vy, a: 45, va: (Math.random() - 0.5) * 360, r: size / 2 });
    };
    document.querySelectorAll<HTMLElement>(".dia, [data-dia], .kbtn__mark, .corner-dia, .mw-dia").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 3 || r.bottom < 0 || r.top > vh) return;
      const size = Math.max(6, Math.min(r.width, r.height) * 0.75);
      add(r.left + r.width / 2, r.top + r.height / 2, size);
      el.style.visibility = "hidden";
      hidden.current.push(el);
    });
    for (let k = 0; k < 24; k++) add(Math.random() * vw, -40 - Math.random() * 600, 10 + Math.random() * 26, 200);

    let drag: { b: Body; px: number; py: number; t: number } | null = null;
    const down = (e: PointerEvent) => {
      const b = bodies.find((b) => b.el === e.target);
      if (!b) return;
      drag = { b, px: e.clientX, py: e.clientY, t: performance.now() };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.t) / 1000;
      drag.b.vx = (e.clientX - drag.px) / dt;
      drag.b.vy = (e.clientY - drag.py) / dt;
      drag.b.x = e.clientX;
      drag.b.y = e.clientY;
      drag.px = e.clientX;
      drag.py = e.clientY;
      drag.t = now;
    };
    const up = () => (drag = null);
    root.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      for (const b of bodies) {
        if (drag?.b === b) continue;
        b.vy += 2200 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        if (b.y + b.r > floor) {
          b.y = floor - b.r;
          b.vy *= -0.38;
          b.vx *= 0.86;
          b.va *= 0.8;
        }
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx *= -0.5;
        }
        if (b.x + b.r > vw) {
          b.x = vw - b.r;
          b.vx *= -0.5;
        }
      }
      // cheap circle–circle separation so they pile up
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++) {
          const A = bodies[i],
            B = bodies[j];
          const dx = B.x - A.x,
            dy = B.y - A.y;
          const min = (A.r + B.r) * 0.9;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < min * min) {
            const d = Math.sqrt(d2);
            const push = (min - d) / 2;
            const nx = dx / d,
              ny = dy / d;
            A.x -= nx * push;
            A.y -= ny * push;
            B.x += nx * push;
            B.y += ny * push;
            const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
            if (rv < 0) {
              const imp = rv * 0.6;
              A.vx += nx * imp;
              A.vy += ny * imp;
              B.vx -= nx * imp;
              B.vy -= ny * imp;
            }
          }
        }
      for (const b of bodies) b.el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0) rotate(${b.a}deg)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      root.innerHTML = "";
    };
  }, [active]);

  const restore = () => {
    hidden.current.forEach((el) => (el.style.visibility = ""));
    hidden.current = [];
    setActive(false);
  };

  if (!active) return null;
  return (
    <>
      <div ref={layer} className="fixed inset-0 z-[85]" aria-hidden />
      <button type="button" onClick={restore} className="kbtn kbtn--sm fixed left-1/2 top-24 z-[86] -translate-x-1/2" autoFocus>
        <span className="kbtn__fill" aria-hidden />
        <span className="kbtn__mark" aria-hidden />
        <span className="kbtn__label">{restoreLabel}</span>
      </button>
    </>
  );
}

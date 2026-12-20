"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useUI } from "@/lib/store";

const KEY = "krakow:seen";

/** Column grows, diamond drops in on a spring, then the mark flies into the navbar. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const bar = useRef<SVGRectElement>(null);
  const dia = useRef<SVGPolygonElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  const done = useUI((s) => s.setPreloaderDone);

  useEffect(() => {
    const finish = () => {
      done();
      setGone(true);
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem(KEY)) {
      finish();
      return;
    }
    sessionStorage.setItem(KEY, "1");
    // Real readiness = webfonts; capped so the loader never exceeds ~1.5s.
    const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 700))]);
    const counter = { v: 0 };

    const tl = gsap.timeline({ defaults: { ease: "expo" } });
    tl.set(root.current, { animation: "none" })
      .fromTo(bar.current, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.45 }, 0)
      .fromTo(dia.current, { y: -140, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "back.out(2.6)" }, 0.28)
      .to(counter, { v: 100, duration: 0.85, ease: "power2.out", onUpdate: () => pct.current && (pct.current.textContent = String(Math.round(counter.v)).padStart(3, "0")) }, 0)
      .add(() => {
        tl.pause();
        fonts.then(() => tl.resume());
      }, 0.86)
      .add(() => {
        const target = document.getElementById("nav-mark")?.getBoundingClientRect();
        const from = mark.current!.getBoundingClientRect();
        if (!target || !from.width) return;
        gsap.to(mark.current, {
          x: target.left + target.width / 2 - (from.left + from.width / 2),
          y: target.top + target.height / 2 - (from.top + from.height / 2),
          scale: target.width / from.width,
          duration: 0.6,
          ease: "expo.inOut",
        });
      }, 0.9)
      .to(bg.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "expo.inOut" }, 0.92)
      .to(pct.current, { opacity: 0, duration: 0.2 }, 0.9)
      .add(finish, 1.5);

    return () => {
      tl.kill();
    };
  }, [done]);

  if (gone) return null;

  return (
    <div ref={root} className="preloader fixed inset-0 z-[80]" aria-hidden>
      <div ref={bg} className="absolute inset-0 bg-paper" style={{ clipPath: "inset(0% 0% 0% 0%)" }} />
      <div className="absolute inset-0 grid place-items-center">
        <div ref={mark} className="h-28 w-28 will-change-transform">
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            <rect ref={bar} x="10" y="14" width="26" height="72" fill="#0D0D0F" />
            <polygon ref={dia} points="66,26 90,50 66,74 42,50" fill="#5865FF" />
          </svg>
        </div>
      </div>
      <span ref={pct} className="mono absolute bottom-12 left-6 text-[12px] text-ash-ink">
        000
      </span>
    </div>
  );
}

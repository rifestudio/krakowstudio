"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { live } from "@/lib/store";
import { getLenis } from "@/components/Providers";

/** Services & stack ticker. Speed follows scroll velocity; direction flips on scroll up. */
export function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = track.current!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let x = 0;
      let dir = -1;
      let boost = 0;
      const half = () => el.scrollWidth / 2;
      const tick = (_t: number, dtMs: number) => {
        const lenis = getLenis();
        if (lenis && lenis.direction) dir = lenis.direction === 1 ? -1 : 1;
        boost += (Math.min(Math.abs(live.velocity), 60) * 3.2 - boost) * 0.08;
        x += dir * (45 + boost) * (dtMs / 1000);
        const w = half();
        if (x <= -w) x += w;
        if (x > 0) x -= w;
        gsap.set(el, { x });
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: root },
  );

  const row = (key: string, hidden = false) => (
    <ul key={key} className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <li key={i} className="flex items-center">
          <span className="font-display px-6 text-[clamp(32px,5vw,72px)] font-extrabold leading-none tracking-[-0.03em] md:px-10">
            {it}
          </span>
          <span className="dia !h-[14px] !w-[14px] md:!h-[18px] md:!w-[18px]" aria-hidden />
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={root} className="relative overflow-hidden border-y border-line bg-paper py-7 md:py-9">
      <div ref={track} className="marquee-track">
        {row("a")}
        {row("b", true)}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useUI } from "@/lib/store";
import { useCountdown } from "@/lib/useCountdown";
import { hms } from "@/lib/utils";
import { getLenis } from "@/components/Providers";

interface Props {
  studio: string;
  now: string;
  ready: string;
  readyHint: string;
  progressLabel: string;
  sections: Record<string, string>;
}

export function StatusBar({ studio, now, ready, readyHint, progressLabel, sections }: Props) {
  const active = useUI((s) => s.activeSection);
  const left = useCountdown();
  const barRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState("--:--");

  useEffect(() => {
    const fmt = () => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    fmt();
    const id = window.setInterval(fmt, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = getLenis()?.scroll ?? window.scrollY;
      const p = max > 0 ? y / max : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      barRef.current?.parentElement?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  const dark = ["story", "cases", "footer", "cta"].includes(active);

  return (
    <div
      className={`statusbar fixed inset-x-0 bottom-0 z-50 border-t transition-colors duration-500 ${
        dark ? "border-steel bg-ink/85 text-paper" : "border-line bg-paper/80 text-ink"
      } backdrop-blur-md`}
    >
      <div
        className="absolute inset-x-0 -top-px h-[2px] bg-transparent"
        role="progressbar"
        aria-label={progressLabel}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div ref={barRef} className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
      </div>
      <div className="mono flex h-full items-center gap-3 px-4 text-[11px] uppercase tracking-[0.06em] md:px-6">
        <span className="hidden items-center gap-2 md:flex">
          <span className="dia !h-[7px] !w-[7px]" aria-hidden /> {studio}
        </span>
        <span className="hidden opacity-30 md:inline" aria-hidden>│</span>
        <span className="hidden md:inline">
          {now}: <span className="text-accent-ink" style={dark ? { color: "#7C86FF" } : undefined}>{sections[active] ?? active}</span>
        </span>
        <span className="hidden opacity-30 md:inline" aria-hidden>│</span>
        <span className="flex items-center gap-2" title={readyHint}>
          <span className="opacity-70">{ready}</span>
          <span className="tabular-nums" suppressHydrationWarning>
            {left === null ? "24:00:00" : hms(left)}
          </span>
        </span>
        <span className="ml-auto hidden tabular-nums opacity-70 md:inline" suppressHydrationWarning>
          {clock}
        </span>
      </div>
    </div>
  );
}

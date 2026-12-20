"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { live, useUI } from "@/lib/store";
import { use3D } from "@/components/canvas/SceneLoader";
import { Eyebrow } from "@/components/motion/Eyebrow";
import { cn } from "@/lib/utils";

const StoryView = dynamic(() => import("@/components/canvas/StoryView"), { ssr: false });

export interface StoryCopy {
  eyebrow: string;
  title: string;
  lead: string;
  timerLabel: string;
  chapters: { title: string; time: string; text: string; hotspots: string[] }[];
  lead1: string;
  leadsLabel: string;
  demoNote: string;
}

/** 2D stand-in for the 3D build: used on mobile, reduced motion and the low tier. */
export function StoryFallback({ chapter, className }: { chapter: number; className?: string }) {
  const c = chapter;
  const fill = (wire: string, final: string, at = 1) => (c >= at ? final : wire);
  return (
    <svg viewBox="0 0 400 260" className={cn("w-full", className)} aria-hidden>
      <rect x="0.5" y="0.5" width="399" height="259" fill="#1E1E24" stroke="#2A2A31" />
      <rect x="8" y="26" width="384" height="226" fill={c >= 1 ? "#F2F1EC" : "#18181C"} style={{ transition: "fill .8s" }} />
      <circle cx="16" cy="13" r="3" fill="#5865FF" />
      <circle cx="27" cy="13" r="3" fill="#3A3A44" />
      <circle cx="38" cy="13" r="3" fill="#3A3A44" />
      <rect x="120" y="7" width="160" height="12" fill="#26262D" />
      {[
        [20, 50, 150, 16, "#0D0D0F"],
        [20, 72, 110, 16, "#0D0D0F"],
        [20, 98, 130, 6, "#A9A8A2"],
        [20, 120, 56, 16, "#5865FF"],
        [230, 46, 148, 100, "#E4E5FB"],
        [20, 160, 112, 52, "#DEDDD6"],
        [144, 160, 112, 52, "#DEDDD6"],
        [268, 160, 112, 52, "#DEDDD6"],
        [20, 222, 240, 18, "#DEDDD6"],
        [270, 222, 110, 18, "#5865FF"],
      ].map(([x, y, w, h, f], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={fill("#3E3E48", f as string)} style={{ transition: `fill .6s ${i * 0.05}s` }} />
      ))}
      {c >= 1 && (
        <g transform="translate(286 70)">
          <rect x="0" y="0" width="14" height="52" fill="#0D0D0F" />
          <polygon points="42,8 60,26 42,44 24,26" fill="#5865FF" />
        </g>
      )}
      {c >= 2 && (
        <g>
          <rect x="330" y="120" width="62" height="124" rx="8" fill="#1E1E24" />
          <rect x="335" y="128" width="52" height="108" fill="#F2F1EC" />
          <rect x="340" y="136" width="30" height="6" fill="#0D0D0F" />
          <rect x="340" y="148" width="20" height="8" fill="#5865FF" />
          <rect x="340" y="162" width="42" height="40" fill="#E4E5FB" />
        </g>
      )}
    </svg>
  );
}

export function Story({ copy }: { copy: StoryCopy }) {
  const root = useRef<HTMLElement>(null);
  const timerRef = useRef<HTMLSpanElement>(null);
  const show3D = use3D();
  const chapter = useUI((s) => s.storyChapter);
  const setChapter = useUI((s) => s.setStoryChapter);
  const [leads, setLeads] = useState(0);
  const [spotsOn, setSpotsOn] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        // Curtain: the dark section grows out of a single column, like the logo's bar.
        gsap.fromTo(
          ".story-curtain",
          { clipPath: "inset(0% 43% 0% 43%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 15%", scrub: true },
          },
        );
        let lastCh = -1;
        let lastLeads = -1;
        let lastOn = false;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            live.story = p;
            const mins = Math.round(p * 24 * 60);
            if (timerRef.current)
              timerRef.current.textContent = `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
            const ch = p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2;
            if (ch !== lastCh) setChapter((lastCh = ch));
            const inCh = p * 3 - ch;
            const on = inCh > 0.55 || ch === 2;
            if (on !== lastOn) setSpotsOn((lastOn = on));
            const l = p < 0.72 ? 0 : Math.min(5, Math.floor((p - 0.72) / 0.05) + 1);
            if (l !== lastLeads) setLeads((lastLeads = l));
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const ch = copy.chapters;

  return (
    <section
      ref={root}
      id="story"
      data-section="story"
      aria-labelledby="story-title"
      className="relative md:h-[300vh] motion-reduce:h-auto"
    >
      <div
        className="story-curtain on-dark absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(42,42,49,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(42,42,49,0.35) 1px, transparent 1px)",
          backgroundSize: "calc(100% / 12) 100%, 100% 96px",
        }}
        aria-hidden
      />
      <div className="relative z-[2] text-paper md:sticky md:top-0 md:h-[100svh] md:overflow-hidden motion-reduce:static motion-reduce:h-auto">

        <div className="container-site relative h-full py-24 md:py-0">
          {/* header */}
          <div className="flex items-start justify-between gap-6 md:absolute md:inset-x-[clamp(20px,4vw,40px)] md:top-[calc(var(--nav-h)+24px)]">
            <div>
              <Eyebrow className="on-dark !bg-transparent">{copy.eyebrow}</Eyebrow>
              <h2 id="story-title" className="mt-4 text-[clamp(40px,5vw,80px)]">
                {copy.title}
              </h2>
              <p className="mt-4 max-w-[38ch] text-ash">{copy.lead}</p>
            </div>
            <div className="hidden shrink-0 text-right md:block motion-reduce:hidden">
              <p className="eyebrow on-dark !bg-transparent">{copy.timerLabel}</p>
              <p className="mono mt-2 whitespace-nowrap text-[clamp(44px,5vw,76px)] font-medium leading-none tracking-[-0.04em]">
                <span ref={timerRef}>00:00</span>
                <span className="text-ash"> / 24:00</span>
              </p>
            </div>
          </div>

          {/* 3D / 2D stage (desktop) */}
          <div className="absolute bottom-[12%] right-0 top-[24%] hidden w-[66%] md:block motion-reduce:hidden">
            {show3D ? (
              <StoryView />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8">
                <StoryFallback chapter={chapter} className="max-h-full max-w-[640px]" />
              </div>
            )}
            {show3D && (
              <div className="pointer-events-none absolute inset-0 z-[3]">
                {ch.flatMap((c, ci) =>
                  c.hotspots.map((h, hi) => {
                    const idx = ci * 2 + hi;
                    return (
                      <div
                        key={idx}
                        ref={(el) => void (live.hotspots[idx] = el)}
                        className="absolute left-0 top-0"
                        style={{ transform: "translate3d(-999px,-999px,0)" }}
                      >
                        <div
                          className={cn(
                            "transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                            chapter === ci && spotsOn ? "opacity-100" : "translate-y-2 opacity-0",
                          )}
                          style={{ transitionDelay: chapter === ci && spotsOn ? `${hi * 120 + 150}ms` : "0ms" }}
                        >
                          <span className="absolute -left-[5px] -top-[5px] h-[10px] w-[10px] rotate-45 bg-accent shadow-[0_0_0_4px_rgba(88,101,255,0.25)]" />
                          <span className="absolute bottom-0 left-0 h-14 w-px origin-bottom bg-paper/60" />
                          <span
                            className={cn(
                              "chip absolute bottom-14 !border-paper/20 !bg-ink/85 text-paper",
                              idx === 2 || idx === 4 ? "right-0 translate-x-4" : "left-0 -translate-x-4",
                            )}
                          >
                            {h}
                          </span>
                        </div>
                      </div>
                    );
                  }),
                )}
              </div>
            )}
          </div>

          {/* chapters: crossfade on desktop, stacked list on mobile / reduced motion */}
          <ol className="mt-12 grid gap-14 md:absolute md:left-[clamp(20px,4vw,40px)] md:top-[48%] md:mt-0 md:block md:w-[30%] motion-reduce:static motion-reduce:mt-12 motion-reduce:grid motion-reduce:w-auto">
            {ch.map((c, i) => (
              <li
                key={c.title}
                className={cn(
                  "md:absolute md:inset-x-0 md:top-0 md:transition-all md:duration-700 md:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:static",
                  chapter === i ? "md:translate-y-0 md:opacity-100" : "md:pointer-events-none md:translate-y-6 md:opacity-0",
                  "motion-reduce:!translate-y-0 motion-reduce:!opacity-100",
                )}
              >
                <p className="mono text-[12px] uppercase tracking-[0.08em] text-accent-light">
                  {String(i + 1).padStart(2, "0")} / 03 · {c.time}
                </p>
                <h3 className="mt-3 text-[clamp(30px,3vw,46px)]">{c.title}</h3>
                <p className="mt-4 max-w-[36ch] text-ash">{c.text}</p>
                <ul className="dlist mt-5 text-[15px] md:hidden motion-reduce:grid">
                  {c.hotspots.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <StoryFallback chapter={i} className="mt-8 md:hidden motion-reduce:block" />
              </li>
            ))}
          </ol>

          {/* chapter indicator */}
          <div className="bottom-[calc(var(--status-h)+28px)] hidden items-center gap-4 md:absolute md:flex motion-reduce:hidden" aria-hidden>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="relative h-6 w-2.5 overflow-hidden border border-steel">
                  <span
                    className="absolute inset-0 origin-bottom bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ transform: `scaleY(${chapter >= i ? 1 : 0})` }}
                  />
                </span>
              ))}
            </div>
            <span className="mono text-[12px] text-ash">{`// ${String(chapter + 1).padStart(2, "0")} / 03`}</span>
          </div>

          {/* launch notifications */}
          <div className="absolute bottom-[calc(var(--status-h)+24px)] right-[clamp(20px,4vw,40px)] z-[4] hidden flex-col-reverse items-end gap-2 md:flex motion-reduce:hidden" aria-live="polite">
            <AnimatePresence>
              {leads > 0 && (
                <motion.div
                  key="counter"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="chip !border-accent/40 !bg-graphite/90 text-paper"
                >
                  <span className="dia !h-[6px] !w-[6px]" aria-hidden />
                  <NumberFlow value={leads} /> {copy.leadsLabel}
                </motion.div>
              )}
              {Array.from({ length: Math.min(leads, 3) }).map((_, i) => (
                <motion.div
                  key={`lead-${leads - i}`}
                  layout
                  initial={{ opacity: 0, y: -24, scale: 0.9 }}
                  animate={{ opacity: 1 - i * 0.28, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 380, damping: 26 }}
                  className="chip !bg-paper text-ink"
                >
                  <span className="h-2 w-2 rounded-full bg-[#2BD576]" aria-hidden />
                  {copy.lead1}
                </motion.div>
              ))}
            </AnimatePresence>
            {leads > 0 && <p className="mono mt-1 text-[10px] uppercase tracking-[0.06em] text-ash">{copy.demoNote}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

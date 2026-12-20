"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Eyebrow } from "@/components/motion/Eyebrow";

export interface ProcessCopy {
  eyebrow: string;
  title: string;
  steps: { title: string; text: string }[];
}

/** Three steps on one rail; a diamond rides the rail with the scroll (MotionPathPlugin). */
export function Process({ copy }: { copy: ProcessCopy }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const mm = gsap.matchMedia();
      const ride = (path: string, dia: string, fill: string) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ".process-rail-wrap", start: "top 75%", end: "bottom 45%", scrub: 0.8 },
        });
        tl.to(dia, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, ease: "none" }, 0);
        tl.fromTo(fill, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none" }, 0);
        tl.fromTo(".process-num", { color: "#63636B" }, { color: "#4450E0", stagger: 0.33, duration: 0.2 }, 0);
        tl.fromTo(".process-dot", { scale: 0 }, { scale: 1, stagger: 0.33, duration: 0.2, ease: "back.out(3)" }, 0);
      };
      mm.add("(min-width: 768px)", () => ride("#rail-h", "#rail-dia-h", "#rail-h-fill"));
      mm.add("(max-width: 767px)", () => ride("#rail-v", "#rail-dia-v", "#rail-v-fill"));
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" data-section="process" className="relative py-[clamp(80px,10vw,140px)]" aria-labelledby="process-title">
      <div className="container-site">
        <div className="grid gap-6 md:grid-cols-12">
          <Eyebrow className="md:col-span-3">{copy.eyebrow}</Eyebrow>
          <h2 id="process-title" className="text-[clamp(40px,5.4vw,84px)] md:col-span-9">
            {copy.title}
          </h2>
        </div>

        <div className="process-rail-wrap relative mt-16 md:mt-24">
          {/* horizontal rail (desktop) */}
          <svg className="pointer-events-none absolute left-0 top-0 hidden h-[40px] w-full overflow-visible md:block" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden>
            <path id="rail-h" d="M 16 20 C 300 20 300 4 600 20 S 900 36 1184 20" fill="none" stroke="rgba(13,13,15,0.15)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path id="rail-h-fill" d="M 16 20 C 300 20 300 4 600 20 S 900 36 1184 20" fill="none" stroke="#5865FF" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* vertical rail (mobile) */}
          <svg className="pointer-events-none absolute left-0 top-0 h-full w-[24px] overflow-visible md:hidden" viewBox="0 0 24 600" preserveAspectRatio="none" aria-hidden>
            <path id="rail-v" d="M 12 8 L 12 592" fill="none" stroke="rgba(13,13,15,0.15)" vectorEffect="non-scaling-stroke" />
            <path id="rail-v-fill" d="M 12 8 L 12 592" fill="none" stroke="#5865FF" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset="1" vectorEffect="non-scaling-stroke" />
          </svg>

          <div id="rail-dia-h" className="absolute left-0 top-0 z-[1] hidden h-4 w-4 rotate-45 bg-accent shadow-[0_0_24px_rgba(88,101,255,0.5)] md:block" aria-hidden />
          <div id="rail-dia-v" className="absolute left-0 top-0 z-[1] h-3.5 w-3.5 rotate-45 bg-accent md:hidden" aria-hidden />
          <ol className="grid gap-12 pl-12 md:grid-cols-3 md:gap-6 md:pl-0 md:pt-20">
            {copy.steps.map((s, i) => (
              <li key={s.title} className="process-step">
                <p className="process-num mono flex items-center gap-2 text-[12px] text-ash-ink">
                  <span className="process-dot inline-block h-[7px] w-[7px] rotate-45 bg-accent" aria-hidden />
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 text-[clamp(26px,2.6vw,38px)]">{s.title}</h3>
                <p className="mt-3 max-w-[32ch] text-ash-ink">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

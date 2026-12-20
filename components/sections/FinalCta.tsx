"use client";

import { useRef } from "react";
import NumberFlow from "@number-flow/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCountdown } from "@/lib/useCountdown";
import { ButtonLink } from "@/components/ui/Button";
import { useTelegram } from "@/components/i18n/Copy";

export interface CtaCopy {
  title1: string;
  title2: string;
  timer: string;
  telegram: string;
}

export function FinalCta({ copy }: { copy: CtaCopy }) {
  const tg = useTelegram();
  const left = useCountdown() ?? 24 * 3600;
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = Math.floor(left % 60);
  const fmt = { minimumIntegerDigits: 2 } as const;
  const root = useRef<HTMLElement>(null);
  // The mark assembles again at the very end: bar grows, diamond drops in on a spring.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 60%", once: true } });
      tl.from(".cta-bar", { scaleY: 0, duration: 0.9, ease: "expo" }).from(
        ".cta-dia",
        { yPercent: -260, opacity: 0, duration: 1, ease: "back.out(2.2)" },
        0.35,
      );
    },
    { scope: root },
  );
  return (
    <section ref={root} id="cta" data-section="cta" className="on-dark relative overflow-hidden py-[clamp(110px,16vw,220px)]" aria-labelledby="cta-title">
      {/* the logo's column, scaled to the section */}
      <div className="cta-mark absolute right-[5vw] top-1/2 hidden h-[24vw] w-[26.6vw] -translate-y-1/2 md:block" aria-hidden>
        {/* 174 : 40 : 321 → 8.64vw : 1.99vw : 15.94vw */}
        <span className="cta-bar absolute left-0 top-0 h-full w-[32.5%] origin-bottom bg-steel" />
        <span className="cta-dia absolute left-[48.8%] top-1/2 aspect-square w-[42.4%] -translate-y-1/2 rotate-45 bg-accent" />
      </div>
      <div className="container-site relative">
        <h2 id="cta-title" className="max-w-[12ch] text-[clamp(52px,8vw,136px)]">
          <span className="block">{copy.title1}</span>
          <span className="block text-ash">{copy.title2}</span>
        </h2>
        <div className="mt-12 flex flex-wrap items-end gap-x-12 gap-y-8">
          <ButtonLink href={tg.landing} target="_blank" rel="noopener" magnetic>
            {copy.telegram}
          </ButtonLink>
          <div>
            <p className="eyebrow">{copy.timer}</p>
            <p className="mono mt-2 flex items-baseline text-[clamp(36px,4vw,56px)] font-medium leading-none tracking-[-0.04em]" suppressHydrationWarning>
              <NumberFlow value={h} format={fmt} />
              <span className="text-ash">:</span>
              <NumberFlow value={m} format={fmt} />
              <span className="text-ash">:</span>
              <NumberFlow value={s} format={fmt} />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

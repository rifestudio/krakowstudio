"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { live, useUI } from "@/lib/store";
import { use3D } from "@/components/canvas/SceneLoader";
import { ButtonLink } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Txt";
import { cn } from "@/lib/utils";
import { useTelegram } from "@/components/i18n/Copy";
import { scrollToTarget } from "@/components/Providers";

const HeroMarkView = dynamic(() => import("@/components/canvas/HeroMarkView"), { ssr: false });

export interface HeroCopy {
  eyebrow: string;
  title1: string;
  title2: string;
  sub: string;
  ctaPrimary: string;
  ctaSecondary: string;
  guarantees: string[];
  kpi: { value: string; label: string }[];
  chips: string[];
  markAlt: string;
}

const CHIP_POS = [
  { cls: "left-[2%] top-[12%]", depth: 0.6, dot: true },
  { cls: "right-[0%] top-[22%]", depth: 1.1, dot: false },
  { cls: "left-[6%] bottom-[16%]", depth: 0.9, dot: false },
  { cls: "right-[6%] bottom-[8%]", depth: 0.5, dot: false },
];

function HeroStage({ chips, markAlt }: { chips: string[]; markAlt: string }) {
  const show3D = use3D();
  const canvasReady = useUI((s) => s.canvasReady);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);

  // Chips drift with the pointer at different depths (parallax) — transforms only.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const cur = chipRefs.current.map(() => ({ x: 0, y: 0 }));
    const loop = () => {
      chipRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = CHIP_POS[i].depth;
        const c = cur[i];
        c.x += (live.mx * 18 * d - c.x) * 0.08;
        c.y += (-live.my * 14 * d - live.hero * 120 * d - c.y) * 0.08;
        el.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0)`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={stage} className="hero-stage relative z-[2] mx-auto aspect-square w-full max-w-[min(560px,64vw)] md:max-w-[560px]">
      {/* Static mark: first paint, low tier, reduced motion. Fades out once WebGL is live. */}
      <div
        className={cn(
          "absolute inset-[13%] transition-opacity duration-700",
          show3D && canvasReady ? "opacity-0" : "opacity-100",
        )}
      >
        <div className="absolute left-[55%] top-[50%] h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-[60px]" aria-hidden />
        <svg viewBox="0 0 100 100" className="relative h-full w-full" role="img" aria-label={markAlt}>
          <rect x="10" y="14" width="26" height="72" fill="#0D0D0F" />
          <polygon points="66,26 90,50 66,74 42,50" fill="#5865FF" className="hero-dia" />
        </svg>
      </div>
      {show3D && <HeroMarkView />}
      {chips.map((c, i) => (
        <div key={c} ref={(el) => void (chipRefs.current[i] = el)} className={cn("absolute z-[2]", CHIP_POS[i].cls, i % 3 !== 0 && "hidden md:block")}>
          <div className="hero-chip chip levitate" style={{ animationDelay: `${i * -1.3}s` }}>
            {i === 0 && <span className="h-2 w-2 rounded-full bg-[#2BD576]" aria-hidden />}
            {i !== 0 && <span className="dia !h-[6px] !w-[6px]" aria-hidden />}
            {c}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Hero({ copy }: { copy: HeroCopy }) {
  const tg = useTelegram();
  const root = useRef<HTMLElement>(null);
  const preloaderDone = useUI((s) => s.preloaderDone);
  const split = useRef<SplitText | null>(null);

  const firstSplit = useRef(true);

  // One-time entrance states (under the preloader) + the scroll link that drives the 3D mark.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Revealed with a mask, not opacity: text is never shown at a washed-out, low-contrast in-between state.
      gsap.set([".hero-fade", ".hero-chip"], { clipPath: "inset(0% 0% 100% 0%)", y: 24 });
      gsap.set(".hero-stage", { autoAlpha: 0, scale: 0.92, rotate: -4 });

      // Scroll: hero progress feeds the 3D split of column & diamond.
      gsap.to(live, {
        hero: 1,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  // Headline line masks. Re-created when the copy changes (in-place language swap remounts the text column):
  // on first load the lines wait for the preloader, on a swap the new headline assembles right away.
  useGSAP(
    () => {
      split.current = null;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // On phones the headline stays painted from the first frame (it is the LCP element);
      // the line-mask reveal is a desktop-only flourish.
      if (!window.matchMedia("(min-width: 768px)").matches) return;
      const s = SplitText.create(".hero-title-line", { type: "lines", mask: "lines", linesClass: "hero-line", aria: "none" });
      split.current = s;
      if (firstSplit.current) gsap.set(s.lines, { yPercent: 110 });
      else gsap.fromTo(s.lines, { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 1.1, ease: "expo" });
      firstSplit.current = false;
    },
    { scope: root, dependencies: [copy.title1, copy.title2], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (!preloaderDone) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ defaults: { ease: "expo", duration: 1.1 } });
      if (split.current) tl.to(split.current.lines, { yPercent: 0, stagger: 0.06 }, 0);
      tl.to(".hero-fade", { clipPath: "inset(0% 0% 0% 0%)", y: 0, stagger: 0.06, duration: 0.9, clearProps: "clipPath" }, 0.25)
        .to(".hero-stage", { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.4 }, 0.15)
        .to(".hero-chip", { clipPath: "inset(0% 0% 0% 0%)", y: 0, stagger: 0.08, duration: 0.9, clearProps: "clipPath" }, 0.6);
    },
    { scope: root, dependencies: [preloaderDone] },
  );

  return (
    <section
      ref={root}
      id="hero"
      data-section="hero"
      className="relative flex min-h-[100svh] flex-col justify-center pb-24 pt-[calc(var(--nav-h)+8px)] md:pb-20 md:pt-[calc(var(--nav-h)+40px)]"
    >
      <div className="container-site grid grid-cols-1 items-center gap-y-4 md:grid-cols-12 md:gap-x-6 md:gap-y-10">
        {/* keyed by the headline: a language swap gives SplitText fresh DOM instead of fighting React over it */}
        <div key={copy.title1} className="order-2 md:order-1 md:col-span-7">
          <p className="eyebrow hero-fade mb-5 md:mb-7">{copy.eyebrow}</p>
          <h1 className="text-[clamp(44px,6.6vw,108px)] font-extrabold leading-[0.95] tracking-[-0.035em]">
            <span className="hero-title-line block">{copy.title1}</span>
            <span className="hero-title-line block md:pl-[8.33%]">{copy.title2}</span>
          </h1>
          <p className="hero-fade mt-5 max-w-[34ch] md:mt-8 text-[19px] leading-[1.45] text-ash-ink md:text-[21px]">{copy.sub}</p>
          <div className="hero-fade mt-7 flex flex-wrap items-center gap-3 md:mt-10">
            <ButtonLink href={tg.landing} target="_blank" rel="noopener" magnetic>
              {copy.ctaPrimary}
            </ButtonLink>
            <ButtonLink
              href="#cases"
              variant="ghost"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#cases");
              }}
            >
              {copy.ctaSecondary}
            </ButtonLink>
          </div>
          <ul className="hero-fade mono mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] uppercase tracking-[0.06em] text-ash-ink">
            {copy.guarantees.map((g) => (
              <li key={g} className="flex items-center gap-2">
                <span className="dia !h-[6px] !w-[6px]" aria-hidden />
                {g}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative order-1 md:order-2 md:col-span-5">
          <HeroStage chips={copy.chips} markAlt={copy.markAlt} />
        </div>
      </div>

      <div className="container-site mt-14 md:mt-16">
        <dl className="hero-fade grid grid-cols-3 border-t border-line">
          {copy.kpi.map((k, i) => (
            <div key={k.label} className={cn("flex flex-col pt-5", i > 0 && "border-l border-line pl-4 md:pl-6")}>
              <dt className="eyebrow mt-2 !normal-case !tracking-normal">{k.label}</dt>
              <dd className="font-display order-first text-[clamp(28px,4vw,56px)] font-extrabold leading-none tracking-[-0.03em]">
                <Txt>{k.value}</Txt>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

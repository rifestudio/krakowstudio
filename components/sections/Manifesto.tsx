"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Eyebrow } from "@/components/motion/Eyebrow";

export interface ManifestoCopy {
  eyebrow: string;
  before: string;
  accent: string;
  after: string;
}

/** Words light up Ash → Ink with the scroll; «conversion» ignites in the accent. */
export function Manifesto({ copy }: { copy: ManifestoCopy }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const words = gsap.utils.toArray<HTMLElement>(".mw");
      gsap.set(words, { color: "#85858E" });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: true },
      });
      words.forEach((w, i) => {
        tl.to(w, { color: w.dataset.accent ? "#4450E0" : "#0D0D0F", duration: 0.3, ease: "none" }, i * 0.12);
      });
      tl.fromTo(".mw-dia", { scale: 0, rotate: 0 }, { scale: 1, rotate: 225, duration: 0.6, ease: "back.out(3)" }, ">-0.4");
    },
    { scope: root },
  );

  const split = (s: string, accent = false) =>
    s.split(" ").map((w, i) => (
      <span key={`${w}-${i}`} className="mw" data-accent={accent || undefined}>
        {w}{" "}
      </span>
    ));

  return (
    <section ref={root} id="manifesto" data-section="manifesto" className="relative py-[clamp(96px,14vw,200px)]" aria-labelledby="manifesto-text">
      <div className="container-site grid gap-6 md:grid-cols-12">
        <Eyebrow className="md:col-span-3">{copy.eyebrow}</Eyebrow>
        <p id="manifesto-text" className="font-display text-[clamp(36px,5.2vw,84px)] font-extrabold leading-[1.02] tracking-[-0.035em] md:col-span-9">
          {split(copy.before)}
          {split(copy.accent, true)}
          {split(copy.after)}
          <span className="mw-dia ml-2 inline-block h-[0.42em] w-[0.42em] bg-accent align-middle" aria-hidden />
        </p>
      </div>
    </section>
  );
}

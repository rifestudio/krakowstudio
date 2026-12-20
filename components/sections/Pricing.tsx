"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Eyebrow } from "@/components/motion/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Txt";
import { useTelegram } from "@/components/i18n/Copy";

export interface PricingCopy {
  eyebrow: string;
  title: string;
  offerTitle: string;
  fixed: string;
  includes: string[];
  cta: string;
  rows: { title: string; desc: string; price: string }[];
  discuss: string;
}

export function Pricing({ copy }: { copy: PricingCopy }) {
  const tg = useTelegram();
  const priceRef = useRef<HTMLDivElement>(null);
  const inView = useInView(priceRef, { once: true, margin: "-20% 0px" });
  return (
    <section id="pricing" data-section="pricing" className="relative py-[clamp(96px,14vw,180px)]" aria-labelledby="pricing-title">
      <div className="container-site">
        <div className="grid gap-6 md:grid-cols-12">
          <Eyebrow className="md:col-span-3">{copy.eyebrow}</Eyebrow>
          <h2 id="pricing-title" className="text-[clamp(40px,5.4vw,84px)] md:col-span-9">
            {copy.title}
          </h2>
        </div>

        <div className="mt-14 grid gap-px border border-line bg-line md:mt-20 md:grid-cols-12">
          <div ref={priceRef} className="relative overflow-hidden bg-paper p-6 md:col-span-7 md:p-10">
            {/* the column of the logo, standing behind the price */}
            <h3 className="relative text-[clamp(28px,3vw,44px)]">{copy.offerTitle}</h3>
            <p
              className="font-display relative mt-4 flex items-start text-[clamp(96px,14vw,200px)] font-extrabold leading-none tracking-[-0.05em]"
              aria-label="$139"
            >
              <span className="mr-[0.04em] mt-[0.18em] text-[0.4em] leading-none">$</span>
              <NumberFlow value={inView ? 139 : 0} transformTiming={{ duration: 1400, easing: "cubic-bezier(0.16,1,0.3,1)" }} spinTiming={{ duration: 1400, easing: "cubic-bezier(0.16,1,0.3,1)" }} aria-hidden />
            </p>
            <p className="relative mt-6 text-[19px] font-semibold">{copy.fixed}</p>
            <ul className="dlist relative mt-6 sm:grid-cols-2">
              {copy.includes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className="relative mt-10">
              <ButtonLink href={tg.landing} target="_blank" rel="noopener" magnetic>
                {copy.cta}
              </ButtonLink>
            </div>
          </div>

          <ul className="grid bg-paper md:col-span-5">
            {copy.rows.map((r, i) => (
              <li key={r.title} className={`flex flex-col justify-between gap-6 p-6 md:p-8 ${i > 0 ? "border-t border-line" : ""}`}>
                <div>
                  <h3 className="text-[clamp(22px,2vw,28px)] leading-[1.05]">{r.title}</h3>
                  <p className="mt-2 text-[15px] text-ash-ink">{r.desc}</p>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <p className="mono text-[15px]">
                    <Txt>{r.price}</Txt>
                  </p>
                  <ButtonLink href={tg.project} target="_blank" rel="noopener" variant="ghost" size="sm">
                    {copy.discuss}
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

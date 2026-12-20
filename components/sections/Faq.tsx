"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { Eyebrow } from "@/components/motion/Eyebrow";
import { Txt } from "@/components/ui/Txt";

export interface FaqCopy {
  eyebrow: string;
  title: string;
  items: { q: string; a: string }[];
}

export function Faq({ copy }: { copy: FaqCopy }) {
  return (
    <section id="faq" data-section="faq" className="relative pb-[clamp(96px,14vw,180px)]" aria-labelledby="faq-title">
      <div className="container-site grid gap-10 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="faq-title" className="mt-4 text-[clamp(40px,5vw,72px)]">
            {copy.title}
          </h2>
        </div>
        <Accordion.Root type="single" collapsible className="border-t border-line md:col-span-8">
          {copy.items.map((it, i) => (
            <Accordion.Item key={it.q} value={`q${i}`} className="faq-item group border-b border-line">
              <Accordion.Header>
                <Accordion.Trigger className="flex w-full items-center gap-4 py-6 text-left" data-cursor="link">
                  <span
                    className="h-[9px] w-[9px] shrink-0 rotate-45 scale-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-[state=open]:scale-100"
                    aria-hidden
                  />
                  <span className="font-display flex-1 text-[clamp(20px,2vw,28px)] font-bold leading-[1.15] tracking-[-0.02em] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[state=closed]:-translate-x-[25px]">
                    {it.q}
                  </span>
                  <span className="relative h-5 w-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[state=open]:rotate-[135deg]" aria-hidden>
                    <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-ink" />
                    <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-ink" />
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="faq-content overflow-hidden">
                <p className="max-w-[60ch] pb-7 pl-[25px] text-ash-ink">
                  <Txt>{it.a}</Txt>
                </p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}

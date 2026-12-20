"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Eyebrow } from "@/components/motion/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Txt";
import { cn } from "@/lib/utils";
import { useTelegram } from "@/components/i18n/Copy";

export interface ServicesCopy {
  eyebrow: string;
  title: string;
  flag: string;
  discuss: string;
  landing: { title: string; price: string; desc: string; includesTitle: string; includes: string[] };
  site: { title: string; price: string; desc: string; pages: string[] };
  bot: { title: string; price: string; desc: string; chat: string[] };
  platform: { title: string; price: string; desc: string; dash: string[] };
}

function Card({ children, className, dark }: { children: ReactNode; className?: string; dark?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <article
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        ref.current!.style.setProperty("--mx", `${e.clientX - r.left}px`);
        ref.current!.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn(
        "spot group relative flex flex-col overflow-hidden p-6 md:p-8",
        dark ? "on-dark" : "bg-paper",
        className,
      )}
    >
      <span className="corner-dia absolute right-6 top-6 h-[9px] w-[9px] rotate-45 bg-accent md:right-8 md:top-8" aria-hidden />
      {children}
    </article>
  );
}

function CardHead({ title, price }: { title: string; price: string }) {
  return (
    <header className="relative pr-8">
      <h3 className="text-[clamp(26px,2.6vw,38px)]">{title}</h3>
      <p className="mono mt-3 text-[14px]">
        <Txt>{price}</Txt>
      </p>
    </header>
  );
}

/* ---------- 1. Landing: 24h timer + wireframe assembling ---------- */
function LandingVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduced = useReducedMotion();
  const [h, setH] = useState(24);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setH((v) => (v <= 0 ? 24 : v - 1)), 260);
    return () => window.clearInterval(id);
  }, [inView, reduced]);
  const bars = [
    "left-[6%] top-[10%] h-[6%] w-[14%] bg-paper",
    "left-[6%] top-[24%] h-[10%] w-[52%] bg-paper",
    "left-[6%] top-[37%] h-[10%] w-[40%] bg-paper",
    "left-[6%] top-[53%] h-[4%] w-[36%] bg-ash",
    "left-[6%] top-[66%] h-[10%] w-[20%] bg-accent",
    "left-[64%] top-[20%] h-[54%] w-[30%] bg-steel",
    "left-[6%] top-[84%] h-[6%] w-[88%] bg-steel",
  ];
  return (
    <div ref={ref} className="relative mt-8 grid grid-cols-[auto_1fr] items-end gap-6">
      <div>
        <p className="eyebrow">TTL</p>
        <p className="mono text-[clamp(40px,5vw,64px)] font-medium leading-none tracking-[-0.04em]" aria-hidden>
          <NumberFlow value={h} format={{ minimumIntegerDigits: 2 }} />
          :00
        </p>
      </div>
      <div className="relative aspect-[16/10] border border-steel bg-graphite" aria-hidden>
        <div className="flex h-[11%] items-center gap-1 border-b border-steel px-2">
          <span className="h-1 w-1 bg-accent" />
          <span className="h-1 w-1 bg-steel" />
          <span className="h-1 w-1 bg-steel" />
        </div>
        <div className="absolute inset-x-0 bottom-0 top-[11%]">
          {bars.map((b, i) => (
            <span key={i} className={cn("wf-bar absolute", b)} style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Site: page stack fans out ---------- */
function SiteVisual({ pages }: { pages: string[] }) {
  return (
    <div className="relative mt-8 h-[200px]" aria-hidden>
      {pages.map((p, i) => (
        <div
          key={p}
          className="absolute bottom-0 left-1/2 h-[170px] w-[136px] origin-bottom border border-ink/15 bg-paper p-3 shadow-[0_1px_0_rgba(13,13,15,0.06)] transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:[transform:var(--fan)]"
          style={
            {
              transform: `translateX(-50%) translate(${i * 6}px, ${-i * 6}px)`,
              "--fan": `translateX(-50%) translateX(${(i - 1.5) * 78}px) rotate(${(i - 1.5) * 9}deg)`,
              zIndex: pages.length - i,
            } as React.CSSProperties
          }
        >
          <span className="mono block text-[10px] uppercase tracking-[0.06em] text-ash-ink">{p}</span>
          <span className="mt-3 block h-2 w-[70%] bg-ink" />
          <span className="mt-1.5 block h-2 w-[45%] bg-ink" />
          <span className="mt-4 block h-12 w-full bg-ink/5" />
          <span className="mt-3 block h-3 w-[40%] bg-accent" />
        </div>
      ))}
    </div>
  );
}

/* ---------- 3. Bot: chat that types itself ---------- */
function BotVisual({ chat }: { chat: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(reduced ? chat.length : 0);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setStep((s) => (s >= chat.length + 2 ? 0 : s + 1)), 1100);
    return () => window.clearInterval(id);
  }, [inView, reduced, chat.length]);
  const shown = Math.min(step, chat.length);
  const typing = step < chat.length && step % 2 === 1;
  return (
    <div ref={ref} className="mt-6 flex h-[284px] flex-col justify-end gap-2 overflow-hidden border border-line bg-ink/[0.03] p-4" aria-hidden>
      <AnimatePresence initial={false}>
        {chat.slice(0, shown).map((m, i) => {
          const me = i % 2 === 0;
          return (
            <motion.div
              key={`${i}-${m}`}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "max-w-[80%] px-3 py-2 text-[14px] leading-snug",
                me ? "self-end bg-ink text-paper" : "self-start border border-line bg-paper",
                i === 1 && "pb-3",
              )}
            >
              {m}
              {i === 1 && (
                <span className="mt-2 flex gap-1">
                  {["◆", "▮", "/"].map((g) => (
                    <span key={g} className="mono border border-line px-2 text-[11px]">
                      {g}
                    </span>
                  ))}
                </span>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
      {typing && (
        <div className="typing flex gap-1 self-start border border-line bg-paper px-3 py-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-ash-ink" />
          <span className="h-1.5 w-1.5 rotate-45 bg-ash-ink" />
          <span className="h-1.5 w-1.5 rotate-45 bg-ash-ink" />
        </div>
      )}
    </div>
  );
}

/* ---------- 4. Platform: mini dashboard ---------- */
function PlatformVisual({ dash }: { dash: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduced = useReducedMotion();
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setK((v) => v + 1), 1800);
    return () => window.clearInterval(id);
  }, [inView, reduced]);
  const series = [12, 18, 15, 24, 22, 30, 27, 36, 33, 41, 38, 46];
  const shift = series.map((v, i) => v + ((i * 7 + k * 5) % 9) - 4);
  const max = 52;
  const pts = shift.map((v, i) => `${(i / (shift.length - 1)) * 300},${100 - (v / max) * 100}`).join(" ");
  const rows = [
    ["0x9f…a21", "+0.042"],
    ["0x3c…7be", "−0.013"],
    ["0x71…e04", "+0.120"],
  ];
  return (
    <div ref={ref} className="mt-8 grid gap-4 md:mt-0 md:grid-cols-[1.4fr_1fr]" aria-hidden>
      <div className="border border-line p-4">
        <div className="flex items-baseline justify-between">
          <span className="eyebrow">{dash[0]}</span>
          <span className="mono text-[22px] font-medium tracking-[-0.03em]">
            <NumberFlow value={12480 + ((k * 137) % 900)} format={{ useGrouping: true }} />
          </span>
        </div>
        <svg viewBox="0 0 300 100" className="mt-3 h-[110px] w-full overflow-visible" preserveAspectRatio="none">
          {[25, 50, 75].map((y) => (
            <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgba(13,13,15,0.08)" />
          ))}
          <polyline points={pts} fill="none" stroke="#5865FF" strokeWidth="2" vectorEffect="non-scaling-stroke" style={{ transition: "all 1.2s cubic-bezier(0.16,1,0.3,1)" }} />
          {shift.map((v, i) => (
            <rect key={i} x={(i / (shift.length - 1)) * 300 - 6} y={100 - (v / max) * 60} width="12" height={(v / max) * 60} fill="rgba(13,13,15,0.06)" style={{ transition: "all 1.2s cubic-bezier(0.16,1,0.3,1)" }} />
          ))}
        </svg>
      </div>
      <div className="border border-line p-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{dash[1]}</span>
          <span className="mono flex items-center gap-1.5 text-[11px] uppercase text-ash-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2BD576]" />
            {dash[2]}
          </span>
        </div>
        <ul className="mono mt-3 divide-y divide-line text-[13px]">
          {rows.map(([a, b], i) => (
            <motion.li
              key={`${k}-${i}`}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex justify-between py-2"
            >
              <span>{a}</span>
              <span className={b.startsWith("+") ? "text-accent-ink" : "text-ash-ink"}>{b}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Services({ copy }: { copy: ServicesCopy }) {
  const tg = useTelegram();
  const { landing, site, bot, platform } = copy;
  return (
    <section id="services" data-section="services" className="relative py-[clamp(96px,14vw,180px)]">
      <div className="container-site">
        <div className="grid gap-6 md:grid-cols-12">
          <Eyebrow className="md:col-span-3">{copy.eyebrow}</Eyebrow>
          <h2 className="text-[clamp(40px,5.4vw,84px)] md:col-span-9">{copy.title}</h2>
        </div>

        <div className="mt-14 grid gap-px border border-line bg-line md:mt-20 md:grid-cols-12">
          <Card dark className="md:col-span-7 md:row-span-2">
            <div className="flex items-center gap-3">
              <span className="mono border border-accent/60 px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-accent-light">
                {copy.flag}
              </span>
            </div>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 pr-8">
              <h3 className="text-[clamp(34px,4vw,60px)]">{landing.title}</h3>
              <p className="font-display text-[clamp(48px,6vw,88px)] font-extrabold leading-[0.85] tracking-[-0.04em]">{landing.price}</p>
            </div>
            <p className="mt-4 max-w-[44ch] text-ash">{landing.desc}</p>
            <LandingVisual />
            <div className="mt-8 grid gap-6 border-t border-steel pt-6 md:grid-cols-[auto_1fr]">
              <p className="eyebrow">{landing.includesTitle}</p>
              <ul className="dlist text-[15px] sm:grid-cols-2">
                {landing.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </Card>

          <Card className="md:col-span-5">
            <CardHead title={site.title} price={site.price} />
            <p className="mt-3 text-ash-ink">{site.desc}</p>
            <SiteVisual pages={site.pages} />
          </Card>

          <Card className="md:col-span-5">
            <CardHead title={bot.title} price={bot.price} />
            <p className="mt-3 text-ash-ink">{bot.desc}</p>
            <BotVisual chat={bot.chat} />
          </Card>

          <Card className="md:col-span-12">
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-4">
                <CardHead title={platform.title} price={platform.price} />
                <p className="mt-3 text-ash-ink">{platform.desc}</p>
                <div className="mt-6">
                  <ButtonLink href={tg.project} target="_blank" rel="noopener" variant="ghost" size="sm">
                    {copy.discuss}
                  </ButtonLink>
                </div>
              </div>
              <div className="md:col-span-8">
                <PlatformVisual dash={platform.dash} />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

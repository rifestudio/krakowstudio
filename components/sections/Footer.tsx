"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCopy, useTelegram, other } from "@/components/i18n/Copy";
import { TELEGRAM_HANDLE } from "@/lib/utils";

export interface FooterCopy {
  motto: string;
  contact: string;
  sign: string;
  rights: string;
  nav: { href: string; label: string }[];
  langHref: string;
  langLabel: string;
  switchLang: string;
}

/** Mark whose diamond leans towards the cursor. */
function LiveMark() {
  const dia = useRef<SVGPolygonElement>(null);
  const box = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      tx = 0,
      ty = 0;
    const onMove = (e: PointerEvent) => {
      const r = box.current!.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width * 0.66);
      const dy = e.clientY - (r.top + r.height * 0.5);
      const d = Math.hypot(dx, dy) || 1;
      const pull = Math.min(14, 2400 / d);
      tx = (dx / d) * pull;
      ty = (dy / d) * pull;
    };
    const loop = () => {
      vx += ((tx - x) * 0.12 - vx * 0.22);
      vy += ((ty - y) * 0.12 - vy * 0.22);
      x += vx;
      y += vy;
      dia.current?.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <svg ref={box} viewBox="0 0 100 100" className="h-20 w-20 overflow-visible" aria-hidden>
      <rect x="10" y="14" width="26" height="72" fill="#F2F1EC" />
      <polygon ref={dia} points="66,26 90,50 66,74 42,50" fill="#5865FF" />
    </svg>
  );
}

export function Footer({ copy }: { copy: FooterCopy }) {
  const tg = useTelegram();
  const { locale, prefetch, switchTo } = useCopy();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".wordmark-letter",
        { yPercent: 100 },
        {
          yPercent: 0,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: ".wordmark", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
        },
      );
    },
    { scope: root },
  );

  return (
    <footer ref={root} id="footer" data-section="footer" className="on-dark relative overflow-hidden pt-24">
      <div className="container-site grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <LiveMark />
          <p className="font-display mt-8 text-[clamp(28px,3vw,44px)] font-extrabold leading-[1.05] tracking-[-0.03em]">{copy.motto}</p>
        </div>
        <div className="md:col-span-3 md:col-start-7">
          <p className="eyebrow">{copy.contact}</p>
          <p className="mt-4 text-[20px]">
            <a href={tg.project} target="_blank" rel="noopener" className="klink">
              Telegram @{TELEGRAM_HANDLE}
            </a>
          </p>
        </div>
        <nav className="md:col-span-3" aria-label="Footer">
          <ul className="grid gap-2 text-[17px]">
            {copy.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="klink">
                  {n.label}
                </a>
              </li>
            ))}
            <li className="mt-3">
              <a
                href={copy.langHref}
                className="klink mono text-[13px]"
                onPointerEnter={() => prefetch(other(locale))}
                onFocus={() => prefetch(other(locale))}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  if (switchTo(other(locale))) e.preventDefault();
                }}
              >
                {copy.langLabel}
                <span className="sr-only"> — {copy.switchLang}</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="container-site mono mt-16 flex flex-wrap justify-between gap-4 border-t border-steel pt-6 text-[12px] text-ash">
        <span>
          © {new Date().getFullYear()} {copy.rights}
        </span>
        <span>{copy.sign}</span>
      </div>

      <div className="wordmark relative mt-6 select-none pb-[calc(var(--status-h)+8px)]" aria-hidden>
        <p className="font-display flex justify-center overflow-hidden text-[19.2vw] font-extrabold leading-[0.78] tracking-[-0.06em] text-paper">
          {"KRAKOW".split("").map((l, i) => (
            <span key={i} className="wordmark-letter inline-block">
              {l}
            </span>
          ))}
          <span className="wordmark-letter ml-[0.04em] inline-block h-[0.2em] w-[0.2em] translate-y-[-0.05em] self-end rotate-45 bg-accent" />
        </p>
      </div>
    </footer>
  );
}

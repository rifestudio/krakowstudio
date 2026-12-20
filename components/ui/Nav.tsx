"use client";

import { useEffect, useState } from "react";
import { motion, LayoutGroup } from "motion/react";
import { useUI } from "@/lib/store";
import { scrollToTarget, getLenis } from "@/components/Providers";
import { Mark } from "@/components/ui/Mark";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { useCopy, useTelegram, homePath } from "@/components/i18n/Copy";

interface Props {
  /** on sub-pages (404) anchors point back to the home page */
  onHome?: boolean;
}

const MAP: Record<string, string> = {
  services: "services",
  story: "services",
  cases: "cases",
  pricing: "pricing",
  process: "pricing",
  manifesto: "pricing",
  contact: "contact",
  faq: "contact",
  cta: "contact",
  footer: "contact",
};
const DARK = new Set(["story", "cases", "cta", "footer"]);

export function Nav({ onHome = true }: Props) {
  const { locale, m } = useCopy();
  const tg = useTelegram();
  const labels = m.nav;
  const homeHref = homePath(locale);
  const section = useUI((s) => s.activeSection);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const active = MAP[section];
  const dark = DARK.has(section) && solid;

  useEffect(() => {
    let last = 0;
    let travel = 0; // distance scrolled in the current direction
    let raf = 0;
    let h = false;
    let s = false;
    const read = () => {
      const y = getLenis()?.scroll ?? window.scrollY;
      const dy = y - last;
      last = y;
      // Hysteresis: flip only after ~48px of travel in one direction, so small wheel jitters don't toggle the bar.
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      const focused = !!document.activeElement?.closest("header");
      let nh = h;
      if (y < 240 || focused) nh = false;
      else if (travel > 48) nh = true;
      else if (travel < -48) nh = false;
      if (nh !== h) setHidden((h = nh));
      const ns = y > 40;
      if (ns !== s) setSolid((s = ns));
      raf = requestAnimationFrame(read);
    };
    raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf);
  }, []);

  const items = [
    { id: "services", label: labels.services },
    { id: "cases", label: labels.cases },
    { id: "pricing", label: labels.pricing },
    { id: "contact", label: labels.contact },
  ];

  const go = (e: React.MouseEvent, id: string) => {
    if (!onHome || !document.getElementById(id)) return;
    e.preventDefault();
    scrollToTarget(`#${id}`);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <>
      <a
        href="#main"
        className="kbtn kbtn--sm fixed left-4 top-3 z-[100] -translate-y-24 focus-visible:translate-y-0"
      >
        <span className="kbtn__fill" aria-hidden />
        <span className="kbtn__mark" aria-hidden />
        <span className="kbtn__label">{labels.skip}</span>
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[translate,opacity,background-color,border-color,color] duration-[600ms] ease-[cubic-bezier(0.33,1,0.68,1)]",
          hidden ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100",
          solid ? "border-b backdrop-blur-md" : "border-b border-transparent",
          solid && !dark && "border-line bg-paper/75",
          dark && "on-dark border-steel !bg-ink/75",
        )}
        style={{ height: "var(--nav-h)" }}
      >
        <nav className="container-site flex h-full items-center gap-2.5 sm:gap-6" aria-label="Main">
          <a href={homeHref} onClick={(e) => go(e, "main")} className="flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label={labels.home} data-cursor="link">
            <span id="nav-mark" className="block h-9 w-9">
              <Mark className="h-full w-full" ink={dark ? "#F2F1EC" : "#0D0D0F"} />
            </span>
            <span className="whitespace-nowrap font-display text-[14px] font-bold tracking-[-0.02em] max-[379px]:hidden sm:text-[15px]">Krakow Studio</span>
          </a>

          <LayoutGroup>
            <ul className="ml-auto hidden items-center gap-1 md:flex">
              {items.map((it) => (
                <li key={it.id} className="relative">
                  <a
                    href={`${homeHref}#${it.id}`}
                    onClick={(e) => go(e, it.id)}
                    className="relative flex h-10 items-center px-3 text-[15px] font-medium"
                    aria-current={active === it.id ? "true" : undefined}
                  >
                    <span className="klink">{it.label}</span>
                    {active === it.id && (
                      <motion.span
                        layoutId="nav-dia"
                        className="absolute -bottom-0.5 left-1/2 h-[7px] w-[7px] -translate-x-1/2 rotate-45 bg-accent"
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        aria-hidden
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </LayoutGroup>

          <LangSwitch className="ml-auto md:ml-0" />
          <ButtonLink href={tg.project} target="_blank" rel="noopener" size="sm" variant={dark ? "light" : "primary"}>
            <span className="hidden sm:inline">{labels.telegram}</span>
            <span className="sm:hidden">{labels.telegramShort}</span>
          </ButtonLink>
        </nav>
      </header>
    </>
  );
}

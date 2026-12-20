"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Eyebrow } from "@/components/motion/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Txt";
import { scrollToTarget } from "@/components/Providers";
import { useTelegram } from "@/components/i18n/Copy";

export interface CaseItem {
  id: string;
  tag: string;
  title: string;
  task: string;
  done: string[];
  year: string;
  stack: string[];
}
export interface CasesCopy {
  eyebrow: string;
  title: string;
  task: string;
  done: string;
  stack: string;
  open: string;
  close: string;
  shotPlaceholder: string;
  shotAlt: string;
  similar: string;
  items: CaseItem[];
}

/* Real screenshots (public/cases, pre-encoded WebP at 720 px and full width).
   `glow` is a 48×24 pre-blurred thumbnail of the same shot (≈100 B inline): it tints the card's stage in the project's own colours. */
interface ShotFile {
  src: string;
  big: number;
  w: number;
  h: number;
  glow: string;
  video?: string;
}
const SHOTS: Record<string, ShotFile> = {
  fragblock: {
    src: "/cases/fragblock",
    big: 1440,
    w: 1917,
    h: 921,
    glow: "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAADQBQCdASowABgAPrFEn0qnI6MhtVv8AOAWCWMAygBpfWfgdOPdfdwi9ur5xz6yNbR1wryHbKgAAP78wyHV5NKgXdRrN/n6URKBP/9uV9gVu/mnx5ncpi7rFAltZVZZt2s0ncp52xaP2aCR1sEOxinH13bYvc3cXWWi7RIA",
  },
  cirra: {
    src: "/cases/cirra",
    big: 1440,
    w: 1917,
    h: 922,
    glow: "data:image/webp;base64,UklGRqQAAABXRUJQVlA4IJgAAADQBQCdASowABgAPr1KokqnJCMhtVQMAOAXiUAToGpOBwMddQ7W4/dxvwG1USSt1sycyZpjNn5gAP3pULMVSEbw5zmwQxbgHOa8jnpKA3F5ZnC0NJUin8+IYtGynOP5veo/DcUt7Jp2muiEKYo7LR92KCT8umE/d5w5DoJ4iaAWoSvmLgFcp84d1dI9qeDramKUMCm97n4AAA==",
  },
  qwins: {
    src: "/cases/qwins",
    big: 1070,
    w: 1070,
    h: 1032,
    video: "/cases/qwins",
    glow: "data:image/webp;base64,UklGRrgAAABXRUJQVlA4IKwAAABQBgCdASowABgAPsFcp00npaOiKrgKAPAYCUAYP/Q5PgZbIfYdtHQKk5IvRNMQJSYAW0UuAKOpSiPhAAD+/JzWFpfiF+4/Ch6aFsz3JQWbXtDDKpmBvaqpcvNanyEq/BBMAn3OJvw4j1cAPfATJau1zvWu/D1BSYyF58Ouodf1126rZ4bsLGyegx4RA8NRrxrDDbkMSddismlDIpNt3EsjS46JLgrSiyjZ7AAA",
  },
  csbazaar: {
    src: "/cases/csbazaar",
    big: 1440,
    w: 1440,
    h: 723,
    glow: "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAAAwAwCdASowABgAPsFeqE+npSOiJWgA8BgJaQDLpBEBqvtAAP7yu3rUBZywdAnNekNSkSUZtOhCD/SzcAAAAA==",
  },
  hashprofit: {
    src: "/cases/hashprofit",
    big: 1440,
    w: 1440,
    h: 1171,
    glow: "data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAAAQBQCdASowABgAPrlQn0qnJSahsBqtUOAXCWcA0nAWbMz70VkwRu0cqpyt1DtWeToAAP72i2/S66n7wF+5oG6isTf7hK1dedil5DoVLQRA9K370nXqUEnJ5AA=",
  },
  hashix: {
    src: "/cases/hashix",
    big: 1440,
    w: 1440,
    h: 1370,
    glow: "data:image/webp;base64,UklGRnoAAABXRUJQVlA4IG4AAABwBQCdASowABgAPrlOnkqnJKKhtVv4AOAXCWcAAFvo/rPtNgfKplX56yr456pP06x5EWEuAP72PA4GIalm8ym5qTNR79rKtUUmIWrzqmsdhHmcTUdH752lA8M/UIELY739bnbxNRIhV9GTQAAAAA==",
  },
};
/** Every card shows the same 2:1 browser window, whatever the shot's proportions: longer pages scroll inside it. */
const WIN = 2;

/** Muted loop that only downloads and plays while it is on screen; reduced motion keeps the poster. */
function ShotVideo({ src, poster, className }: { src: string; poster: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  // VP9/WebM first (smaller, plays in every Chromium build), H.264/MP4 for Safari and older browsers.
  return (
    <video ref={ref} poster={poster} muted loop playsInline preload="none" className={className} aria-hidden>
      <source src={`${src}.webm`} type="video/webm" />
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}

const siteName = (title: string) => title.split(" — ")[0];

/**
 * A screenshot inside a slim browser window.
 * `card`: fixed 2:1 viewport; a page taller than that scrolls down inside it while the card is active, with a scrollbar that follows.
 * `full`: the viewport takes the shot's own proportions, so the whole page is visible (case dialog).
 */
function Shot({ id, title, alt, label, mode }: { id: string; title: string; alt: string; label: string; mode: "card" | "full" }) {
  const file = SHOTS[id];
  const chrome = (
    <div className="flex h-8 shrink-0 items-center gap-2.5 border-b border-steel bg-graphite px-3.5">
      <span className="size-[7px] shrink-0 rotate-45 bg-accent" aria-hidden />
      <span className="mono truncate text-[11px] tracking-[0.04em] text-ash">{siteName(title)}</span>
    </div>
  );
  if (!file) {
    return (
      <div className="case-win flex flex-col overflow-hidden border border-steel bg-ink">
        {chrome}
        <div className="relative grid aspect-[2/1] place-items-center">
          <p className="mono bg-ink/85 px-3 py-1.5 text-center text-[11px] uppercase tracking-[0.06em] text-ash">
            {label}
            <span className="sr-only"> — {title}</span>
          </p>
        </div>
      </div>
    );
  }
  const ratio = mode === "card" ? WIN / (file.w / file.h) : 1; // page height in window heights
  const pan = ratio > 1.06;
  const media = "block h-full w-full object-cover object-top";
  const poster = `${file.src}-720.webp`;
  return (
    <div className="case-win flex flex-col overflow-hidden border border-steel bg-ink">
      {chrome}
      <div className="relative overflow-hidden" style={{ aspectRatio: mode === "card" ? `${WIN}` : `${file.w} / ${file.h}` }}>
        <div
          className={pan ? "shot-inner absolute inset-x-0 top-0" : "absolute inset-0"}
          style={pan ? ({ height: `${ratio * 100}%`, "--shot-shift": `${-(1 - 1 / ratio) * 100}%` } as React.CSSProperties) : undefined}
        >
          {file.video ? (
            <>
              <span className="sr-only">{`${alt}: ${title}`}</span>
              <ShotVideo src={file.video} poster={poster} className={media} />
            </>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={poster}
              srcSet={`${file.src}-720.webp 720w, ${file.src}-${file.big}.webp ${file.big}w`}
              sizes={mode === "card" ? "(min-width: 768px) 900px, 84vw" : "(min-width: 768px) 1100px, 92vw"}
              width={file.w}
              height={file.h}
              alt={`${alt}: ${title}`}
              loading="lazy"
              decoding="async"
              className={media}
            />
          )}
        </div>
        {pan && (
          <span className="absolute bottom-1.5 right-1.5 top-1.5 w-[3px] bg-paper/10" aria-hidden>
            <span
              className="shot-thumb block w-full bg-paper/55"
              style={{ height: `${100 / ratio}%`, "--thumb-shift": `${(ratio - 1) * 100}%` } as React.CSSProperties}
            />
          </span>
        )}
      </div>
    </div>
  );
}

/** Case dialog: the whole page first, then the facts in readable sizes. */
/** Cases built under the 1-day landing offer: "similar project" leads to that offer. */
const DAY_LANDINGS = new Set(["fragblock", "cirra"]);

function CaseDialog({ item, copy }: { item: CaseItem; copy: CasesCopy }) {
  const tg = useTelegram();
  return (
    <>
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="mono text-[12px] uppercase tracking-[0.08em] text-accent-light">
            {item.tag}
            {item.year && <span className="text-ash"> · {item.year}</span>}
          </p>
          <Dialog.Title className="mt-3 text-[clamp(30px,4.4vw,60px)] leading-[1]">{item.title}</Dialog.Title>
        </div>
        <Dialog.Close className="kbtn kbtn--ghost kbtn--sm shrink-0">
          <span className="kbtn__fill" aria-hidden />
          <span className="kbtn__mark" aria-hidden />
          <span className="kbtn__label">{copy.close}</span>
        </Dialog.Close>
      </div>
      <Dialog.Description className="sr-only">{item.task}</Dialog.Description>
      <div className="mt-8">
        <Shot id={item.id} title={item.title} label={copy.shotPlaceholder} alt={copy.shotAlt} mode="full" />
      </div>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <dl>
          <dt className="eyebrow">{copy.task}</dt>
          <dd className="mt-3 text-[clamp(19px,1.7vw,24px)] leading-[1.35] text-paper">
            <Txt>{item.task}</Txt>
          </dd>
          {item.stack.length > 0 && (
            <>
              <dt className="eyebrow mt-8">{copy.stack}</dt>
              <dd className="mt-3">
                <ul className="flex flex-wrap gap-2">
                  {item.stack.map((t) => (
                    <li key={t} className="mono border border-steel px-3 py-1.5 text-[13px] text-paper/85">
                      {t}
                    </li>
                  ))}
                </ul>
              </dd>
            </>
          )}
        </dl>
        <div>
          <p className="eyebrow">{copy.done}</p>
          <ul className="dlist mt-3 text-[17px] text-paper/90">
            {item.done.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <div className="mt-9">
            <ButtonLink href={DAY_LANDINGS.has(item.id) ? tg.landing : tg.project} target="_blank" rel="noopener">
              {copy.similar}
            </ButtonLink>
          </div>
        </div>
      </div>
    </>
  );
}

export function Cases({ copy }: { copy: CasesCopy }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const n = copy.items.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const dist = () => el.scrollWidth - el.clientWidth;
        const tween = gsap.to(el, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: ".cases-pin",
            start: "top top",
            end: () => `+=${dist()}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        st.current = tween.scrollTrigger ?? null;
        return () => {
          st.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  /** Keep a keyboard-focused card in view. */
  const goTo = (i: number) => {
    const idx = Math.max(0, Math.min(n - 1, i));
    const trigger = st.current;
    if (trigger) {
      scrollToTarget(trigger.start + ((trigger.end - trigger.start) * idx) / (n - 1));
    } else {
      const card = track.current?.children[idx] as HTMLElement | undefined;
      card?.scrollIntoView({ inline: "start", block: "nearest" });
    }
  };

  /** The card that is mostly on screen is "active": its long page scrolls inside the window. */
  useEffect(() => {
    const cards = Array.from(track.current?.querySelectorAll<HTMLElement>(".case-card") ?? []);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-active", e.intersectionRatio >= 0.6)),
      { threshold: [0, 0.6] },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [n]);

  return (
    <section ref={root} id="cases" data-section="cases" className="on-dark relative" aria-labelledby="cases-title">
      <div className="cases-pin relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 md:pb-[calc(var(--status-h)+20px)] md:pt-[calc(var(--nav-h)+8px)]">
        <div className="container-site">
          <div>
            <Eyebrow>{copy.eyebrow}</Eyebrow>
            <h2 id="cases-title" className="cases-title mt-3 text-[clamp(48px,6vw,96px)]">
              {copy.title}
            </h2>
          </div>
        </div>

        <div
          ref={track}
          className="mt-8 flex snap-x snap-mandatory scroll-px-[clamp(20px,4vw,40px)] gap-4 overflow-x-auto px-[clamp(20px,4vw,40px)] pb-2 [scrollbar-width:none] md:mt-7 md:snap-none md:gap-8 md:overflow-visible md:pl-[max(clamp(20px,4vw,40px),calc((100vw-1280px)/2+40px))]"
        >
          {copy.items.map((item, i) => {
            const glow = SHOTS[item.id]?.glow;
            return (
              <article
                key={item.id}
                className="case-card group relative w-[88vw] shrink-0 snap-start md:w-[min(1160px,76vw,calc((var(--stage-h)-82px)*2+240px))]"
                data-cursor="case"
                data-cursor-label={copy.open}
              >
                {/* Stage: the project's own colours, blurred, around a window of fixed proportions. */}
                <div className="relative aspect-[16/10] overflow-hidden border border-steel bg-graphite [container-type:size] transition-colors duration-500 group-hover:border-ash/40 md:aspect-auto md:h-[var(--stage-h)]">
                  {glow && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={glow}
                      alt=""
                      aria-hidden
                      className="absolute inset-0 h-full w-full scale-110 object-cover opacity-55 transition-opacity duration-700 group-hover:opacity-90 group-data-[active]:opacity-75"
                    />
                  )}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_35%,rgb(24_24_28/0.9)_100%)]" aria-hidden />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="w-[min(calc(100cqw-20px),calc((100cqh-54px)*2))] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] transition-transform duration-700 ease-[cubic-bezier(0.33,1,0.68,1)] group-hover:-translate-y-1.5 md:w-[min(calc(100cqw-72px),calc((100cqh-82px)*2))]">
                      <Shot id={item.id} title={item.title} label={copy.shotPlaceholder} alt={copy.shotAlt} mode="card" />
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex items-end justify-between gap-6">
                  <div className="min-w-0">
                    <p className="mono text-[12px] uppercase tracking-[0.08em] text-accent-light">
                      {item.tag}
                      {item.year && <span className="text-ash"> · {item.year}</span>}
                    </p>
                    <h3 className="cases-cap mt-2 text-[clamp(26px,2.7vw,42px)] leading-[1.02]">{item.title}</h3>
                  </div>
                  <span
                    className="hidden h-12 shrink-0 items-center gap-3 rounded-full border border-paper/30 px-6 text-[15px] font-semibold transition-colors duration-300 group-hover:border-accent-deep group-hover:bg-accent-deep group-hover:text-white sm:inline-flex"
                    aria-hidden
                  >
                    <span className="size-2 rotate-45 bg-current" />
                    {copy.open}
                  </span>
                </div>
                <button
                  type="button"
                  className="absolute inset-0 z-[1]"
                  aria-label={`${copy.open}: ${item.title}`}
                  onFocus={() => goTo(i)}
                  onClick={() => setOpen(i)}
                />
              </article>
            );
          })}
          <div className="w-[6vw] shrink-0" aria-hidden />
        </div>
      </div>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/70 backdrop-blur-sm data-[state=open]:animate-[fadeIn_.3s]" />
          <Dialog.Content
            // Focus the sheet itself on open, not the Close button (which would light up as if hovered).
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement | null)?.focus();
            }}
            className="on-dark fixed inset-x-3 bottom-0 top-[calc(var(--nav-h)+8px)] z-[71] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-b-0 border-steel p-5 pb-16 data-[state=open]:animate-[sheetUp_.55s_cubic-bezier(0.22,1,0.36,1)] md:inset-x-auto md:left-1/2 md:w-[min(1180px,94vw)] md:-translate-x-1/2 md:p-10 md:pb-20"
            data-lenis-prevent
          >
            {open !== null && <CaseDialog item={copy.items[open]} copy={copy} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}

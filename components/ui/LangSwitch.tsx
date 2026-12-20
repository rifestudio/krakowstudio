"use client";

import { useId } from "react";
import { useCopy, homePath, other, type Locale } from "@/components/i18n/Copy";
import { cn } from "@/lib/utils";

/* Round flags on a 32×32 box. Official colours; the US stars are tiny diamonds, a nod to the mark. */
function FlagRU({ clip }: { clip: string }) {
  return (
    <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden focusable="false">
      <clipPath id={clip}>
        <circle cx="16" cy="16" r="16" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="32" height="32" fill="#FFFFFF" />
        <rect y="10.67" width="32" height="10.67" fill="#0039A6" />
        <rect y="21.33" width="32" height="10.67" fill="#D52B1E" />
      </g>
    </svg>
  );
}

function FlagUS({ clip }: { clip: string }) {
  const s = 32 / 13;
  const stars: [number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) stars.push([3.2 + c * 3.4 + (r % 2) * 1.7, 2.4 + r * 3.1]);
  return (
    <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden focusable="false">
      <clipPath id={clip}>
        <circle cx="16" cy="16" r="16" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="32" height="32" fill="#FFFFFF" />
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} y={i * 2 * s} width="32" height={s} fill="#B22234" />
        ))}
        <rect width="16.5" height={7 * s} fill="#3C3B6E" />
        {stars.map(([x, y], i) => (
          <rect key={i} x={x - 0.6} y={y - 0.6} width="1.2" height="1.2" fill="#FFFFFF" transform={`rotate(45 ${x} ${y})`} />
        ))}
      </g>
    </svg>
  );
}

const FACE = "absolute inset-0 overflow-hidden rounded-full [backface-visibility:hidden]";

/**
 * One round flag showing the current language. Clicking flips the coin to the other flag and swaps
 * the copy in place (no reload). It stays a real link, so crawlers and no-JS visitors get /en or /.
 */
export function LangSwitch({ className }: { className?: string }) {
  const { locale, m, prefetch, switchTo } = useCopy();
  const id = useId().replace(/:/g, "");
  const next: Locale = other(locale);
  const warm = () => prefetch(next);

  return (
    <a
      href={homePath(next)}
      hrefLang={next}
      onPointerEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (switchTo(next)) e.preventDefault();
      }}
      aria-label={m.nav.switchLang}
      title={m.nav.switchLang}
      className={cn("group relative block h-8 w-8 shrink-0 rounded-full [perspective:240px]", className)}
    >
      <span
        className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] [transform-style:preserve-3d] group-hover:[--tilt:-14deg] motion-reduce:transition-none"
        style={{ transform: `rotateY(calc(${locale === "ru" ? 0 : 180}deg + var(--tilt, 0deg)))` }}
      >
        <span className={FACE}>
          <FlagRU clip={`${id}-ru`} />
        </span>
        <span className={cn(FACE, "[transform:rotateY(180deg)]")}>
          <FlagUS clip={`${id}-us`} />
        </span>
      </span>
      {/* hairline ring, same as the rest of the UI; turns accent on hover/focus */}
      <span
        className="pointer-events-none absolute -inset-[3px] rounded-full border border-line transition-colors duration-300 group-hover:border-accent [.on-dark_&]:border-steel"
        aria-hidden
      />
    </a>
  );
}

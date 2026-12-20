"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { TELEGRAM_PRESETS } from "@/lib/utils";
import { flushSync } from "react-dom";
import { ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/components/Providers";
import { useUI } from "@/lib/store";
import { SITE_URL } from "@/lib/utils";
import { ym } from "@/components/analytics/Metrika";

export type Locale = "ru" | "en";
export type Messages = typeof import("@/messages/ru.json");

/* Each locale is its own small async chunk (~4 KB gzip): nothing extra ships until the visitor asks for it. */
const LOADERS: Record<Locale, () => Promise<{ default: unknown }>> = {
  ru: () => import("@/messages/ru.json"),
  en: () => import("@/messages/en.json"),
};

export const homePath = (l: Locale) => (l === "ru" ? "/" : "/en");
export const other = (l: Locale): Locale => (l === "ru" ? "en" : "ru");

interface CopyState {
  locale: Locale;
  m: Messages;
  /** Warm the other locale's chunk (hover / focus on the switch). */
  prefetch: (l: Locale) => void;
  /** Swap the language in place. Returns false when a full navigation is needed instead (non-home pages). */
  switchTo: (l: Locale) => boolean;
}

const Ctx = createContext<CopyState | null>(null);

export function useCopy() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCopy outside <CopyProvider>");
  return v;
}

/** Preset Telegram links for the current language: `landing` = the 1-day landing offer, `project` = any other project. */
export function useTelegram() {
  return TELEGRAM_PRESETS[useCopy().locale];
}

/** Remember where the visitor is (section + fraction of it) so the swap keeps them in place. */
function anchor() {
  const id = useUI.getState().activeSection;
  const el = id ? document.querySelector<HTMLElement>(`[data-section="${id}"]`) : null;
  if (!el) return { id: "", frac: 0, y: window.scrollY };
  const top = el.getBoundingClientRect().top + window.scrollY;
  return { id, frac: (window.scrollY - top) / Math.max(1, el.offsetHeight), y: window.scrollY };
}

function restore(a: ReturnType<typeof anchor>) {
  let y = a.y;
  const el = a.id ? document.querySelector<HTMLElement>(`[data-section="${a.id}"]`) : null;
  if (el) y = el.getBoundingClientRect().top + window.scrollY + a.frac * el.offsetHeight;
  const lenis = getLenis();
  if (lenis) {
    lenis.resize(); // page height changed with the new copy; don't let a stale limit clamp the jump
    lenis.scrollTo(y, { immediate: true, force: true });
  }
  else window.scrollTo(0, y);
}

function syncHead(l: Locale, m: Messages) {
  document.documentElement.lang = l;
  document.title = m.meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", m.meta.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", l === "ru" ? SITE_URL : `${SITE_URL}/en`);
}

export function CopyProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: ReactNode }) {
  const [state, setState] = useState({ locale, m: messages });
  const cache = useRef<Partial<Record<Locale, Promise<Messages>>>>({ [locale]: Promise.resolve(messages) });
  const busy = useRef(false);

  const load = useCallback((l: Locale) => (cache.current[l] ??= LOADERS[l]().then((mod) => mod.default as Messages)), []);
  const prefetch = useCallback((l: Locale) => void load(l).catch(() => delete cache.current[l]), [load]);

  const switchTo = useCallback(
    (l: Locale) => {
      // Only the home page is rendered from client-side copy; other routes (404) navigate normally.
      if (!document.querySelector('[data-page="home"]')) return false;
      if (busy.current) return true;
      busy.current = true;
      load(l)
        .then((m) => {
          const a = anchor();
          const apply = () => {
            syncHead(l, m);
            flushSync(() => setState({ locale: l, m }));
            ScrollTrigger.refresh();
            restore(a);
            const from = location.href;
            history.replaceState(history.state, "", homePath(l) + location.search + location.hash);
            // The URL changed without a page load: report it to Metrika as a hit.
            ym("hit", location.href, { title: m.meta.title, referer: from });
          };
          // Instant swap, no View Transition: snapshotting the page over a live WebGL canvas costs far more
          // than it's worth. The coin flip and the sections' own entrance motion carry the change.
          apply();
          busy.current = false;
        })
        .catch(() => {
          // Offline or chunk failed: fall back to a normal page load.
          busy.current = false;
          location.assign(homePath(l));
        });
      return true;
    },
    [load],
  );

  const value = useMemo(() => ({ ...state, prefetch, switchTo }), [state, prefetch, switchTo]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

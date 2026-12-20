"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { live, useUI } from "@/lib/store";
import { detectTier } from "@/lib/quality";

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

export function scrollToTarget(target: string | HTMLElement | number) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView();
  }
}

const ASCII = `
 ████████    ◆
 ████████   ◆◆◆
 ████████  ◆◆◆◆◆
 ████████ ◆◆◆◆◆◆◆
 ████████  ◆◆◆◆◆
 ████████   ◆◆◆
 ████████    ◆
`;

export function Providers({ children, tabAway, locale }: { children: ReactNode; tabAway: string; locale: string }) {
  const setTier = useUI((s) => s.setTier);
  const setReduced = useUI((s) => s.setReduced);
  const setActiveSection = useUI((s) => s.setActiveSection);

  // Smooth scroll on the GSAP ticker
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduced);
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
      lenisInstance = lenis;
      lenis.on("scroll", (l: Lenis) => {
        live.scroll = l.scroll;
        live.velocity = l.velocity;
        ScrollTrigger.update();
      });
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    } else {
      const onScroll = () => (live.scroll = window.scrollY);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    return () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisInstance = null;
    };
  }, [setReduced]);

  // Quality tier
  useEffect(() => {
    let alive = true;
    const forced = new URLSearchParams(location.search).get("tier");
    if (forced === "high" || forced === "mid" || forced === "low") {
      live.pinnedTier = true;
      setTier(forced);
      return;
    }
    detectTier().then((t) => alive && setTier(t));
    return () => {
      alive = false;
    };
  }, [setTier]);

  // Pointer → transient store
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      live.px = e.clientX;
      live.py = e.clientY;
      live.mx = (e.clientX / window.innerWidth) * 2 - 1;
      live.my = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Active section for nav + status bar
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveSection((e.target as HTMLElement).dataset.section!);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
    // locale: sections remount on an in-place language swap, observe the new nodes
  }, [setActiveSection, locale]);

  // Tab title while away + console greeting
  useEffect(() => {
    const original = document.title;
    const onVis = () => (document.title = document.hidden ? tabAway : original);
    document.addEventListener("visibilitychange", onVis);
    const w = window as unknown as { __krakowHello?: boolean };
    if (!w.__krakowHello) {
      w.__krakowHello = true;
      console.log(`%c${ASCII}`, "color:#5865FF;font-family:monospace;line-height:1.1");
      console.log("%cИщете разработчиков? @metanomiya", "font:600 14px monospace;color:#0D0D0F;background:#F2F1EC;padding:6px 10px");
    }
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [tabAway]);

  return <>{children}</>;
}

import { create } from "zustand";

export type Tier = "high" | "mid" | "low";

interface UIState {
  tier: Tier;
  tierResolved: boolean;
  reduced: boolean;
  preloaderDone: boolean;
  canvasReady: boolean;
  activeSection: string;
  storyChapter: number;
  setTier: (tier: Tier) => void;
  setReduced: (v: boolean) => void;
  setPreloaderDone: () => void;
  setCanvasReady: () => void;
  setActiveSection: (id: string) => void;
  setStoryChapter: (n: number) => void;
}

export const useUI = create<UIState>((set) => ({
  tier: "mid",
  tierResolved: false,
  reduced: false,
  preloaderDone: false,
  canvasReady: false,
  activeSection: "hero",
  storyChapter: 0,
  setTier: (tier) => set({ tier, tierResolved: true }),
  setReduced: (reduced) => set({ reduced }),
  setPreloaderDone: () => set({ preloaderDone: true }),
  setCanvasReady: () => set({ canvasReady: true }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setStoryChapter: (storyChapter) => set({ storyChapter }),
}));

/**
 * Transient per-frame values. Written by scroll/pointer handlers, read inside
 * useFrame / rAF loops. Never triggers React renders.
 */
export const live = {
  /** pointer in NDC, -1..1 */
  mx: 0,
  my: 0,
  /** pointer in px */
  px: -9999,
  py: -9999,
  scroll: 0,
  velocity: 0,
  /** 0..1 — how far the hero has scrolled out */
  hero: 0,
  /** 0..1 — pinned story progress */
  story: 0,
  /** set by the Konami egg so 3D can react */
  chaos: false,
  /** QA: ?tier=… pins the tier and disables auto-downgrade */
  pinnedTier: false,
  /** DOM hotspot nodes positioned by the 3D story each frame */
  hotspots: [] as (HTMLElement | null)[],
};

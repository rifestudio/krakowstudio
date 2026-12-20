"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useUI } from "@/lib/store";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Loads the single WebGL canvas after first paint + idle, only on mid/high tiers. */
export function SceneLoader() {
  const tier = useUI((s) => s.tier);
  const resolved = useUI((s) => s.tierResolved);
  const preloaderDone = useUI((s) => s.preloaderDone);
  const [go, setGo] = useState(false);

  useEffect(() => {
    if (!resolved || tier === "low" || !preloaderDone || go) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
    const id = ric(() => setGo(true), { timeout: 900 } as IdleRequestOptions);
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, [resolved, tier, preloaderDone, go]);

  return go && tier !== "low" ? <Scene /> : null;
}

/** True when the 3D layer should render views (tier ok + canvas requested). */
export function use3D() {
  const tier = useUI((s) => s.tier);
  const resolved = useUI((s) => s.tierResolved);
  const preloaderDone = useUI((s) => s.preloaderDone);
  return resolved && preloaderDone && tier !== "low";
}

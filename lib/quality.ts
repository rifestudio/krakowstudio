"use client";

import type { Tier } from "./store";

export async function detectTier(): Promise<Tier> {
  if (typeof window === "undefined") return "low";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 768px)").matches;
  if (reduced) return "low";
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return "low";
  } catch {
    return "low";
  }
  try {
    const { getGPUTier } = await import("detect-gpu");
    // Benchmarks are self-hosted in /public/gpu — no third-party CDN at runtime.
    const gpu = await getGPUTier({ benchmarksURL: "/gpu" });
    if (gpu.tier <= 1) return "low";
    if (small || gpu.isMobile) return gpu.tier >= 3 ? "mid" : "low";
    return gpu.tier >= 3 ? "high" : "mid";
  } catch {
    return small ? "low" : "mid";
  }
}

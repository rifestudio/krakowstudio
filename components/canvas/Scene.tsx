"use client";

import { Canvas } from "@react-three/fiber";
import { View, PerformanceMonitor } from "@react-three/drei";
import { live, useUI } from "@/lib/store";

/** The one and only WebGL context. Every 3D scene is a <View> tracked to a DOM box. */
export default function Scene() {
  const tier = useUI((s) => s.tier);
  const setTier = useUI((s) => s.setTier);
  const setReady = useUI((s) => s.setCanvasReady);

  return (
    <Canvas
      aria-hidden
      dpr={tier === "high" ? [1, 2] : [1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1 }}
      onCreated={() => setReady()}
    >
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => !live.pinnedTier && setTier(tier === "high" ? "mid" : "low")}
      />
      <View.Port />
    </Canvas>
  );
}

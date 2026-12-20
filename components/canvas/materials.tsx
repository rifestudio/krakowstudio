"use client";

import { useMemo } from "react";
import { CanvasTexture, Color, SRGBColorSpace } from "three";
import { MeshTransmissionMaterial } from "@react-three/drei";
import type { Tier } from "@/lib/store";

export const PAPER = new Color("#F2F1EC");
export const INK = "#0D0D0F";
export const ACCENT = "#5865FF";

/** Glass diamond on high, physical on mid, flat emissive on low. */
export function DiamondMaterial({ tier, background = PAPER }: { tier: Tier; background?: Color }) {
  if (tier === "high")
    return (
      <MeshTransmissionMaterial
        color="#5865FF"
        thickness={0.6}
        roughness={0.1}
        chromaticAberration={0.05}
        anisotropy={0.25}
        distortion={0.08}
        distortionScale={0.4}
        temporalDistortion={0.04}
        ior={1.45}
        samples={6}
        resolution={512}
        background={background}
      />
    );
  if (tier === "mid")
    return (
      <meshPhysicalMaterial
        color={ACCENT}
        roughness={0.12}
        metalness={0.05}
        clearcoat={1}
        clearcoatRoughness={0.1}
        emissive={ACCENT}
        emissiveIntensity={0.18}
      />
    );
  return <meshBasicMaterial color={ACCENT} />;
}

/** Soft radial accent glow texture (generated, no assets). */
export function useGlowTexture(color = "88,101,255") {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, `rgba(${color},0.55)`);
    grd.addColorStop(0.45, `rgba(${color},0.18)`);
    grd.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [color]);
}

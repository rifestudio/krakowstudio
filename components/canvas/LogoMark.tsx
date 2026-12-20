"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { easing } from "maath";
import { AdditiveBlending, type Group, type Mesh } from "three";
import { live, useUI, type Tier } from "@/lib/store";
import { DiamondMaterial, INK, useGlowTexture } from "./materials";

/*
 * Proportions from the 1080×1080 logo grid (÷100):
 * column 174×483, gap 40 between column and diamond, diamond diagonal 321,
 * centres aligned vertically. Composition centred at x = 540.
 */
const COL_W = 1.74;
const COL_H = 4.83;
const DEPTH = 0.6;
const COL_X = (272 + 174 / 2 - 540) / 100; // -1.81
const DIA_DIAG = 3.21;
const DIA_SIDE = DIA_DIAG / Math.SQRT2;
const DIA_X = (446 + 40 + DIA_DIAG * 50 - 540) / 100; // 1.07

export function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 8]} intensity={1.6} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, -1, 3]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="circle" intensity={1.2} position={[0, -6, 2]} scale={4} />
      </Environment>
    </>
  );
}

export function LogoMark({ tier }: { tier: Tier }) {
  const group = useRef<Group>(null!);
  const col = useRef<Mesh>(null!);
  const dia = useRef<Group>(null!);
  const spin = useRef<Group>(null!);
  const glow = useRef<Mesh>(null!);
  const appear = useRef({ v: 0 });
  const spring = useRef({ x: DIA_X, y: 0, vx: 0, vy: 0 });
  const reduced = useUI((s) => s.reduced);
  const glowTex = useGlowTexture();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;
    const h = live.hero;

    easing.damp(appear.current, "v", 1, 0.6, dt);
    const a = appear.current.v;
    group.current.scale.setScalar(0.82 + 0.18 * a);

    // Inertial tilt towards the pointer + a slow breathing turn around the vertical axis.
    const idle = reduced ? 0 : Math.sin(t * 0.35) * 0.28;
    easing.dampE(group.current.rotation, [-live.my * 0.2 + 0.1, live.mx * 0.5 + idle - 0.32 - (1 - a) * 0.6, 0], 0.4, dt);

    // Scroll: the column and the diamond drift apart to free the stage.
    easing.damp3(col.current.position, [COL_X - h * 3.2, -h * 1.1, 0], 0.25, dt);

    // Spring — only the diamond is allowed to overshoot.
    const s = spring.current;
    const tx = DIA_X + h * 3.6 + live.mx * 0.22;
    const ty = h * 1.6 + live.my * 0.22;
    const k = 70;
    const c = 8.5;
    s.vx += ((tx - s.x) * k - s.vx * c) * dt;
    s.vy += ((ty - s.y) * k - s.vy * c) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    dia.current.position.set(s.x, s.y, 0.05);
    glow.current.position.set(s.x, s.y - 0.1, -0.6);
    if (!reduced) spin.current.rotation.y = Math.sin(t * 0.5) * 0.45;
    (glow.current.material as { opacity: number }).opacity = 0.9 * a * (1 - h * 0.7);
  });

  return (
    <group ref={group}>
      <RoundedBox ref={col} args={[COL_W, COL_H, DEPTH]} radius={0.025} smoothness={3} position={[COL_X, 0, 0]}>
        <meshStandardMaterial color={INK} roughness={0.6} metalness={0.15} />
      </RoundedBox>
      <mesh ref={glow} position={[DIA_X, 0, -0.6]}>
        <planeGeometry args={[6.5, 6.5]} />
        <meshBasicMaterial map={glowTex} transparent depthWrite={false} blending={AdditiveBlending} opacity={0} toneMapped={false} />
      </mesh>
      <group ref={dia} position={[DIA_X, 0, 0.05]}>
        <group ref={spin}>
          <mesh rotation-z={Math.PI / 4}>
            <boxGeometry args={[DIA_SIDE, DIA_SIDE, DEPTH]} />
            <DiamondMaterial tier={tier} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function LogoCamera() {
  return <PerspectiveCamera makeDefault fov={28} position={[0, 0, 14]} />;
}

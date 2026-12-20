"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, PerspectiveCamera } from "@react-three/drei";
import { easing } from "maath";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera as PCam,
  Quaternion,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Mesh,
} from "three";
import { live, useUI } from "@/lib/store";
import { range } from "@/lib/utils";
import { useGlowTexture } from "./materials";
import { StudioLights } from "./LogoMark";

/* ---------------- layout of the page being built (normalised 0..1) ---------------- */
type Role = "ink" | "accent" | "block" | "muted" | "slot";
interface R {
  x: number;
  y: number;
  w: number;
  h: number;
  role: Role;
}
const RECTS: R[] = (() => {
  const r: R[] = [];
  // nav
  r.push({ x: 0.03, y: 0.035, w: 0.05, h: 0.04, role: "ink" });
  for (let i = 0; i < 4; i++) r.push({ x: 0.52 + i * 0.075, y: 0.045, w: 0.055, h: 0.02, role: "muted" });
  r.push({ x: 0.84, y: 0.03, w: 0.13, h: 0.05, role: "accent" }); // nav CTA (shard target 0)
  // hero headline as word blocks
  const words1 = [0.14, 0.09, 0.12];
  let x = 0.05;
  for (const w of words1) {
    r.push({ x, y: 0.15, w, h: 0.075, role: "ink" });
    x += w + 0.015;
  }
  x = 0.05;
  for (const w of [0.11, 0.16]) {
    r.push({ x, y: 0.245, w, h: 0.075, role: "ink" });
    x += w + 0.015;
  }
  // subtitle
  r.push({ x: 0.05, y: 0.355, w: 0.38, h: 0.022, role: "muted" });
  r.push({ x: 0.05, y: 0.39, w: 0.29, h: 0.022, role: "muted" });
  // CTAs
  r.push({ x: 0.05, y: 0.45, w: 0.15, h: 0.06, role: "accent" }); // shard target 1
  r.push({ x: 0.215, y: 0.45, w: 0.12, h: 0.06, role: "block" });
  // guarantee ticks
  for (let i = 0; i < 3; i++) r.push({ x: 0.05 + i * 0.09, y: 0.54, w: 0.075, h: 0.016, role: "muted" });
  // hero 3D slot
  r.push({ x: 0.56, y: 0.13, w: 0.39, h: 0.43, role: "slot" }); // shard target 2
  // three cards with inner lines
  for (let i = 0; i < 3; i++) {
    const cx = 0.05 + i * 0.305;
    r.push({ x: cx, y: 0.62, w: 0.285, h: 0.17, role: "block" });
    r.push({ x: cx + 0.02, y: 0.645, w: 0.03, h: 0.03, role: "accent" });
    r.push({ x: cx + 0.02, y: 0.70, w: 0.18, h: 0.02, role: "ink" });
    r.push({ x: cx + 0.02, y: 0.735, w: 0.22, h: 0.014, role: "muted" });
    r.push({ x: cx + 0.02, y: 0.76, w: 0.15, h: 0.014, role: "muted" });
  }
  // form
  r.push({ x: 0.05, y: 0.83, w: 0.2, h: 0.06, role: "block" });
  r.push({ x: 0.265, y: 0.83, w: 0.2, h: 0.06, role: "block" });
  r.push({ x: 0.48, y: 0.83, w: 0.2, h: 0.06, role: "block" });
  r.push({ x: 0.71, y: 0.83, w: 0.24, h: 0.06, role: "accent" }); // shard target 3
  r.push({ x: 0.05, y: 0.92, w: 0.3, h: 0.014, role: "muted" });
  return r;
})();
const SHARD_TARGETS = [5, 13, 18, RECTS.length - 2];
const N = RECTS.length;

const FINAL: Record<Role, Color> = {
  ink: new Color("#0D0D0F"),
  accent: new Color("#5865FF"),
  block: new Color("#DEDDD6"),
  muted: new Color("#A9A8A2"),
  slot: new Color("#E4E5FB"),
};
const WIRE = new Color("#3E3E48");
const SCREEN_OFF = new Color("#18181C");
const SCREEN_ON = new Color("#F2F1EC");

/* browser geometry */
const W = 7.2;
const H = 4.5;
const BAR = 0.42;
const PAD = 0.15;
const CW = W - PAD * 2;
const CH = H - BAR - PAD * 2;
const CX0 = -W / 2 + PAD;
const CY1 = H / 2 - BAR - PAD * 0.6;

function toLocal(r: { x: number; y: number; w: number; h: number }) {
  return {
    x: CX0 + (r.x + r.w / 2) * CW,
    y: CY1 - (r.y + r.h / 2) * CH,
    sx: r.w * CW,
    sy: r.h * CH,
  };
}

/* start: the logo, built from slabs */
const S = 0.78;
const COL = { x: -1.81 * S - 0.4, w: 1.74 * S, h: 4.83 * S };
const DIA = { x: 1.07 * S - 0.4, diag: 3.21 * S };

/* hotspot anchors in normalised page coords: two per chapter */
export const HOTSPOT_ANCHORS: { x: number; y: number }[] = [
  { x: 0.5, y: 0.7 },
  { x: 0.125, y: 0.48 },
  { x: 0.75, y: 0.33 },
  { x: 0.2, y: 0.19 },
  { x: 0.84, y: 0.86 },
  { x: 0.3, y: -0.06 }, // address bar → analytics
];

function makeTexture(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function drawMobilePage(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#F2F1EC";
  g.fillRect(0, 0, w, h);
  const u = w / 20;
  g.fillStyle = "#0D0D0F";
  g.fillRect(u * 1.5, u * 1.5, u * 1.6, u * 2.4);
  g.fillStyle = "#5865FF";
  g.save();
  g.translate(u * 4.6, u * 2.7);
  g.rotate(Math.PI / 4);
  g.fillRect(-u * 0.8, -u * 0.8, u * 1.6, u * 1.6);
  g.restore();
  g.fillStyle = "#0D0D0F";
  g.fillRect(u * 1.5, u * 6, u * 15, u * 1.8);
  g.fillRect(u * 1.5, u * 8.4, u * 11, u * 1.8);
  g.fillStyle = "#A9A8A2";
  g.fillRect(u * 1.5, u * 11, u * 16, u * 0.6);
  g.fillRect(u * 1.5, u * 12.2, u * 12, u * 0.6);
  g.fillStyle = "#5865FF";
  g.fillRect(u * 1.5, u * 14, u * 9, u * 2);
  g.fillStyle = "#E4E5FB";
  g.fillRect(u * 1.5, u * 17.5, u * 17, u * 11);
  g.fillStyle = "#0D0D0F";
  g.fillRect(u * 7, u * 19.5, u * 2.4, u * 7);
  g.fillStyle = "#5865FF";
  g.save();
  g.translate(u * 12.6, u * 23);
  g.rotate(Math.PI / 4);
  g.fillRect(-u * 2.3, -u * 2.3, u * 4.6, u * 4.6);
  g.restore();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = "#DEDDD6";
    g.fillRect(u * 1.5, u * (30 + i * 4.4), u * 17, u * 3.6);
    g.fillStyle = "#5865FF";
    g.fillRect(u * 2.4, u * (31 + i * 4.4), u * 1.2, u * 1.2);
  }
}

function Device({ kind, screen }: { kind: "phone" | "tablet"; screen: CanvasTexture }) {
  const dims = kind === "phone" ? [1.35, 2.75, 0.14] : [2.7, 3.6, 0.14];
  return (
    <group>
      <RoundedBox args={dims as [number, number, number]} radius={kind === "phone" ? 0.16 : 0.14} smoothness={4}>
        <meshStandardMaterial color="#1E1E24" roughness={0.35} metalness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, dims[2] / 2 + 0.002]}>
        <planeGeometry args={[dims[0] - 0.14, dims[1] - 0.2]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function BrowserBuild() {
  const tier = useUI((s) => s.tier);
  const root = useRef<Group>(null!);
  const browser = useRef<Group>(null!);
  const frame = useRef<Group>(null!);
  const screen = useRef<Mesh>(null!);
  const inst = useRef<InstancedMesh>(null!);
  const shards = useRef<Group>(null!);
  const mini = useRef<Group>(null!);
  const glow = useRef<Mesh>(null!);
  const phone = useRef<Group>(null!);
  const tablet = useRef<Group>(null!);
  const springs = useRef({ phone: { x: 0, v: 0 }, tablet: { x: 0, v: 0 } });
  const glowTex = useGlowTexture();

  const tex = useMemo(() => {
    const address = makeTexture(
      (g, w, h) => {
        g.fillStyle = "#26262D";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#8B8B94";
        g.font = "500 34px ui-monospace, monospace";
        g.textBaseline = "middle";
        g.fillText("krakow.work", 44, h / 2 + 2);
        g.fillStyle = "#5865FF";
        g.save();
        g.translate(22, h / 2);
        g.rotate(Math.PI / 4);
        g.fillRect(-6, -6, 12, 12);
        g.restore();
      },
      512,
      56,
    );
    const mobile = makeTexture(drawMobilePage, 400, 820);
    const tabletT = makeTexture(drawMobilePage, 540, 720);
    return { address, mobile, tablet: tabletT };
  }, []);

  /* per-instance start (column slab) and end (page block) transforms */
  const data = useMemo(() => {
    const order = RECTS.map((r, i) => ({ i, y: r.y })).sort((a, b) => a.y - b.y);
    const home: { x: number; y: number; sx: number; sy: number }[] = new Array(N);
    const slabH = COL.h / N;
    order.forEach(({ i }, k) => {
      home[i] = { x: COL.x, y: COL.h / 2 - (k + 0.5) * slabH, sx: COL.w, sy: slabH * 0.86 };
    });
    const target = RECTS.map(toLocal);
    const rank = new Array(N);
    order.forEach(({ i }, k) => (rank[i] = k));
    return { home, target, rank };
  }, []);

  const tmp = useMemo(
    () => ({ o: new Object3D(), c: new Color(), v: new Vector3(), m: new Matrix4(), q: new Quaternion() }),
    [],
  );

  useLayoutEffect(() => {
    for (let i = 0; i < N; i++) inst.current.setColorAt(i, WIRE);
    if (inst.current.instanceColor) inst.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const p = live.story;
    const p1 = range(p, 0.02, 0.3);
    const p2 = range(p, 0.36, 0.64);
    const p3 = range(p, 0.7, 0.95);
    const t = state.clock.elapsedTime;
    const camera = state.camera as PCam;
    const size = state.size;

    /* fit camera so a 14 × 7.4 stage is always visible */
    const aspect = size.width / Math.max(1, size.height);
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const z = Math.max(6.3 / 2 / tan, 11.6 / 2 / tan / aspect);
    easing.damp(camera.position, "z", z, 0.3, dt);

    /* whole-stage turn: from a three-quarter view to frontal, plus pointer */
    easing.dampE(
      root.current.rotation,
      [-live.my * 0.06 + 0.04 * (1 - p1), live.mx * 0.14 - 0.32 * (1 - p1) + 0.06 * p3, 0],
      0.35,
      dt,
    );

    /* browser frame appears during chapter 1 and makes room in chapter 3 */
    const fa = range(p1, 0.05, 0.6);
    frame.current.scale.setScalar(0.92 + 0.08 * fa);
    frame.current.visible = fa > 0.001;
    frame.current.traverse((o) => {
      const m = (o as Mesh).material as MeshBasicMaterial | undefined;
      if (m && "opacity" in m) {
        m.transparent = true;
        m.opacity = fa;
      }
    });
    easing.damp3(browser.current.scale, [1 - 0.2 * p3, 1 - 0.2 * p3, 1], 0.25, dt);
    easing.damp3(browser.current.position, [0, 0.15 * p3, 0], 0.25, dt);

    /* screen powers on */
    const on = range(p2, 0.15, 0.75);
    const sm = screen.current.material as MeshBasicMaterial;
    sm.color.copy(SCREEN_OFF).lerp(SCREEN_ON, on);
    sm.transparent = true;
    sm.opacity = fa;

    /* instances: column slab → wireframe block, then colour */
    const { o, c } = tmp;
    for (let i = 0; i < N; i++) {
      const k = data.rank[i] / N;
      const lp = range(p1, k * 0.45, k * 0.45 + 0.55);
      const e = 1 - Math.pow(1 - lp, 3);
      const a = data.home[i];
      const b = data.target[i];
      const lift = Math.sin(lp * Math.PI) * 0.9;
      o.position.set(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, 0.05 + lift * (0.6 + (i % 3) * 0.2) * (1 - p1 * 0.2));
      o.rotation.set(0, 0, Math.sin(lp * Math.PI) * 0.35 * (i % 2 ? 1 : -1));
      o.scale.set(a.sx + (b.sx - a.sx) * e, a.sy + (b.sy - a.sy) * e, 0.36 + (0.04 - 0.36) * e);
      o.updateMatrix();
      inst.current.setMatrixAt(i, o.matrix);

      const role = RECTS[i].role;
      const shardIdx = SHARD_TARGETS.indexOf(i);
      let cp: number;
      if (shardIdx >= 0) cp = range(p2, 0.18 + shardIdx * 0.1, 0.38 + shardIdx * 0.1);
      else cp = range(p2, 0.3 + (data.rank[i] / N) * 0.4, 0.5 + (data.rank[i] / N) * 0.4);
      c.copy(WIRE).lerp(FINAL[role], cp);
      inst.current.setColorAt(i, c);
    }
    inst.current.instanceMatrix.needsUpdate = true;
    if (inst.current.instanceColor) inst.current.instanceColor.needsUpdate = true;

    /* diamond: hovers by the column, then splits into 4 shards that paint the accents */
    const pieces = shards.current.children;
    const q = DIA.diag / 4;
    const offsets = [
      [0, q],
      [q, 0],
      [-q, 0],
      [0, -q],
    ];
    for (let j = 0; j < 4; j++) {
      const sh = pieces[j];
      const sp = range(p2, j * 0.1, 0.32 + j * 0.1);
      const e = sp * sp * (3 - 2 * sp);
      const crack = range(p2, 0, 0.12);
      const aside = 1 - Math.pow(1 - range(p1, 0.1, 0.8), 3);
      const ds = 1 - 0.55 * aside;
      const bx = DIA.x + aside * 4.4 + offsets[j][0] * ds * (1 + crack * 0.35);
      const by = aside * 0.9 + offsets[j][1] * ds * (1 + crack * 0.35) + Math.sin(t * 1.4) * 0.06 * (1 - crack);
      const tg = data.target[SHARD_TARGETS[j]];
      sh.position.set(bx + (tg.x - bx) * e, by + (tg.y - by) * e, 0.05 + Math.sin(e * Math.PI) * 1.6);
      sh.rotation.set(0, e * Math.PI * 2, Math.PI / 4);
      sh.scale.setScalar(Math.max(0.0001, (1 - e) * ds));
      sh.visible = sp < 0.999;
    }
    shards.current.position.x = (1 - fa) * 0.0;

    /* mini logo grows inside the hero slot */
    const mg = range(p2, 0.55, 0.9);
    const slot = data.target[18];
    mini.current.position.set(slot.x, slot.y, 0.35);
    mini.current.scale.setScalar(Math.max(0.0001, mg * 0.42));
    mini.current.rotation.y = t * 0.6;

    /* launch: glow + devices slide out on a spring */
    (glow.current.material as MeshBasicMaterial).opacity = p3 * 0.85;
    const sp = springs.current;
    for (const [key, target] of [
      ["phone", p3 > 0.15 ? 1 : 0],
      ["tablet", p3 > 0.05 ? 1 : 0],
    ] as const) {
      const s = sp[key];
      s.v += ((target - s.x) * 90 - s.v * 11) * dt;
      s.x += s.v * dt;
    }
    phone.current.position.set(sp.phone.x * 4.15, -0.75 * sp.phone.x, -0.4 + sp.phone.x * 0.9);
    phone.current.rotation.y = -0.3 * sp.phone.x;
    phone.current.visible = sp.phone.x > 0.01;
    tablet.current.position.set(-sp.tablet.x * 4.3, -0.45 * sp.tablet.x, -0.5 + sp.tablet.x * 0.6);
    tablet.current.rotation.y = 0.28 * sp.tablet.x;
    tablet.current.visible = sp.tablet.x > 0.01;

    /* project hotspot anchors to the DOM overlay */
    const els = live.hotspots;
    if (els) {
      browser.current.updateWorldMatrix(true, false);
      for (let h = 0; h < HOTSPOT_ANCHORS.length; h++) {
        const el = els[h];
        if (!el) continue;
        const an = HOTSPOT_ANCHORS[h];
        tmp.v.set(CX0 + an.x * CW, an.y < 0 ? H / 2 - BAR / 2 : CY1 - an.y * CH, 0.1);
        tmp.v.applyMatrix4(browser.current.matrixWorld).project(camera);
        const x = ((tmp.v.x + 1) / 2) * size.width;
        const y = ((1 - tmp.v.y) / 2) * size.height;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault fov={30} position={[0, 0, 16]} />
      <StudioLights />
      <group ref={root}>
        <mesh ref={glow} position={[0, 0, -1.2]}>
          <planeGeometry args={[16, 11]} />
          <meshBasicMaterial map={glowTex} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </mesh>

        <group ref={tablet} visible={false}>
          <Device kind="tablet" screen={tex.tablet} />
        </group>
        <group ref={phone} visible={false}>
          <Device kind="phone" screen={tex.mobile} />
        </group>

        <group ref={browser}>
          <group ref={frame}>
            <RoundedBox args={[W + 0.08, H + 0.08, 0.14]} radius={0.08} smoothness={4} position={[0, 0, -0.1]}>
              <meshStandardMaterial color="#1E1E24" roughness={0.4} metalness={0.4} transparent />
            </RoundedBox>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[-W / 2 + 0.28 + i * 0.2, H / 2 - BAR / 2, 0.0]}>
                <circleGeometry args={[0.055, 20]} />
                <meshBasicMaterial color={i === 0 ? "#5865FF" : "#3A3A44"} transparent />
              </mesh>
            ))}
            <mesh position={[0.2, H / 2 - BAR / 2, 0.0]}>
              <planeGeometry args={[3.2, 0.26]} />
              <meshBasicMaterial map={tex.address} transparent toneMapped={false} />
            </mesh>
          </group>
          <mesh ref={screen} position={[0, -BAR / 2 + 0.02, -0.02]}>
            <planeGeometry args={[W - 0.1, H - BAR - 0.06]} />
            <meshBasicMaterial color={SCREEN_OFF} toneMapped={false} />
          </mesh>

          <instancedMesh ref={inst} args={[undefined, undefined, N]} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial roughness={0.55} metalness={0.05} />
          </instancedMesh>

          <group ref={shards}>
            {[0, 1, 2, 3].map((j) => (
              <mesh key={j}>
                <boxGeometry args={[DIA.diag / 2 / Math.SQRT2, DIA.diag / 2 / Math.SQRT2, 0.42]} />
                {tier === "high" ? (
                  <meshPhysicalMaterial color="#5865FF" roughness={0.1} clearcoat={1} emissive="#5865FF" emissiveIntensity={0.35} />
                ) : (
                  <meshStandardMaterial color="#5865FF" roughness={0.25} emissive="#5865FF" emissiveIntensity={0.3} />
                )}
              </mesh>
            ))}
          </group>

          <group ref={mini} scale={0.0001}>
            <mesh position={[-0.9, 0, 0]}>
              <boxGeometry args={[0.87, 2.4, 0.3]} />
              <meshStandardMaterial color="#0D0D0F" roughness={0.5} />
            </mesh>
            <mesh position={[0.55, 0, 0]} rotation-z={Math.PI / 4}>
              <boxGeometry args={[1.13, 1.13, 0.3]} />
              <meshStandardMaterial color="#5865FF" roughness={0.2} emissive="#5865FF" emissiveIntensity={0.25} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
}

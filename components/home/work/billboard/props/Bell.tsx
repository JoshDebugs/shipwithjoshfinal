"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { ink } from "../kit";
import { dropIn, lerp, propCue, range } from "../timeline";
import { usePoke } from "./usePoke";

const BRASS = "#E2AE45", BRASS_DARK = "#A9772A";
/** The marks of its ring, dark because the poster behind them is pale. */
const RING = "#1E150E";

/** StarScale's prop: a hotel reception bell. It lands, and rings when you touch it. */
export function Bell({ progress, k, drop }: { progress: MotionValue<number>; k: number; drop: number }) {
  const g = useMemo(() => {
    const lip = [[1.5, 0], [1.6, 0.05], [1.6, 0.13], [1.46, 0.19]].map(([x, y]) => new THREE.Vector2(x, y));
    // the dome proper: a squashed quarter circle, so it curves all the way up
    const curve = (from: number, to: number, grow = 1) => Array.from({ length: 29 }, (_, i) => { const a = lerp(from, to, i / 28) * Math.PI * 0.5; return new THREE.Vector2(Math.cos(a) * 1.42 * grow, 0.19 + Math.sin(a) * 1.24 * grow); });
    const dome = [...lip, ...curve(0, 1)];
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i + Math.PI / 2, r = i % 2 ? 0.15 : 0.35;
      if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    return {
      dome: new THREE.LatheGeometry(dome, 72),
      // a strip of the same curve, lifted a hair: the shine, as one flat shape
      shine: new THREE.LatheGeometry(curve(0.24, 0.72, 1.008), 12, -0.86, 0.26),
      glint: new THREE.LatheGeometry(curve(0.24, 0.5, 1.008), 6, -0.5, 0.09),
      base: new THREE.CylinderGeometry(1.36, 1.56, 0.34, 48),
      foot: new THREE.CylinderGeometry(1.62, 1.62, 0.1, 48),
      stem: new THREE.CylinderGeometry(0.13, 0.13, 0.42, 16),
      button: new THREE.CylinderGeometry(0.3, 0.34, 0.16, 24),
      star: new THREE.ExtrudeGeometry(star, { depth: 0.12, bevelEnabled: false }),
      wave: [0.5, 0.86].map((r) => new THREE.TorusGeometry(r, 0.055, 8, 26, Math.PI * 0.42)),
    };
  }, []);
  const { handlers, since } = usePoke();
  const root = useRef<THREE.Group>(null), dome = useRef<THREE.Group>(null), plunger = useRef<THREE.Group>(null), waves = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const { inn } = propCue(progress.get(), k);
    const r = root.current;
    if (!r) return;
    r.visible = inn > 0;
    if (!r.visible) return;
    r.position.y = dropIn(range(inn, 0, 0.85), drop);
    r.rotation.set(0, 0, (1 - range(inn, 0, 0.55)) * -0.3);
    const hit = Math.sin(range(inn, 0.3, 0.42) * Math.PI) * 0.1;
    r.scale.set(1 + hit * 0.6, 1 - hit, 1 + hit * 0.6);
    // a ring is a press, then a shiver that dies away: on a poke, or by itself every few seconds
    const now = clock.elapsedTime, t = Math.min(since(now), now % 5.2) / 2.8;
    const live = range(inn, 0.9, 1);
    const press = Math.sin(range(t, 0, 0.07) * Math.PI) * live;
    const ring = Math.max(0, 1 - (t - 0.035) / 0.36) * (t > 0.035 ? 1 : 0) * live;
    if (plunger.current) plunger.current.position.y = 1.72 - press * 0.15;
    if (dome.current) dome.current.rotation.z = Math.sin(t * 150) * 0.022 * ring;
    waves.current.forEach((w, i) => {
      if (!w) return;
      const o = i % 2, c = range(t, 0.03 + o * 0.05, 0.26 + o * 0.05), on = c > 0 && c < 1 ? Math.sin(c * Math.PI) * live : 0;
      w.visible = on > 0.02;
      w.scale.setScalar(0.72 + c * 0.42);
      (w.material as THREE.MeshBasicMaterial).opacity = Math.min(1, on * 1.6);
    });
  });

  const brass = ink(BRASS), dark = ink(BRASS_DARK), wood = ink("#8A4F28"), foot = ink("#5E3318");
  const shine = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FFF1CF", side: THREE.DoubleSide }), []);
  const wave = useMemo(() => Array.from({ length: 4 }, () => new THREE.MeshBasicMaterial({ color: RING, transparent: true })), []);
  return (
    <group ref={root} {...handlers}>
      <mesh geometry={g.foot} material={foot} position={[0, 0.05, 0]} castShadow receiveShadow />
      <mesh geometry={g.base} material={wood} position={[0, 0.25, 0]} castShadow receiveShadow />
      {/* flat against the base, which slopes back by 0.53 */}
      <mesh geometry={g.star} material={brass} position={[0, 0.235, 1.46]} rotation={[-0.53, 0, 0]} scale={0.44} />
      <group ref={dome} position={[0, 0.42, 0]}>
        <mesh geometry={g.dome} material={brass} castShadow />
        <mesh geometry={g.shine} material={shine} />
        <mesh geometry={g.glint} material={shine} />
      </group>
      <group ref={plunger} position={[0, 1.72, 0]}>
        <mesh geometry={g.stem} material={dark} position={[0, 0.12, 0]} castShadow />
        <mesh geometry={g.button} material={brass} position={[0, 0.36, 0]} castShadow />
      </group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(m) => void (waves.current[i] = m)} geometry={g.wave[i % 2]} material={wave[i]} position={[i < 2 ? -0.62 : 0.62, 2.2, 0]} rotation={[0, 0, i < 2 ? Math.PI * 0.62 : -Math.PI * 0.04]} visible={false} />
      ))}
    </group>
  );
}

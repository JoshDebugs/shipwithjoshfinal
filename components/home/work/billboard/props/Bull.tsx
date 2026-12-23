"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { INK, PAPER, ink, rounded } from "../kit";
import { backOut, easeInCubic, propCue, range } from "../timeline";
import { usePoke } from "./usePoke";

const HIDE = "#3A2C22", HIDE_LIGHT = "#4B3A2D", MUZZLE = "#D9BFA0", HORN = "#D8B98A", HORN_TIP = "#2A211B";
const UP = PAPER, DOWN = "#FF4257";

/** Candles of the couch: x, height, ink. The tall ones are its arm and back. */
const BARS: [number, number, string][] = [
  [-1.72, 0.95, UP],
  [-0.86, 0.72, DOWN],
  [0, 1.02, UP],
  [0.86, 0.8, DOWN],
  [1.72, 2.15, UP],
];
const SEAT = 1.02;

/** LazyBull's prop: a bull fast asleep on candlesticks that rise under it. Its Zs climb `rise` high. */
export function Bull({ progress, k, rise }: { progress: MotionValue<number>; k: number; rise: number }) {
  const g = useMemo(
    () => ({
      bar: rounded(0.8, 1, 1.5, 0.07, 2),
      body: rounded(2.75, 1.22, 1.32, 0.52, 6),
      hump: new THREE.SphereGeometry(0.56, 24, 18),
      head: rounded(1.16, 1.04, 0.98, 0.36, 6),
      muzzle: rounded(0.94, 0.44, 0.42, 0.19, 5),
      nostril: new THREE.SphereGeometry(0.05, 10, 8),
      ring: new THREE.TorusGeometry(0.16, 0.038, 10, 26),
      lid: new THREE.TorusGeometry(0.13, 0.034, 8, 18, Math.PI),
      eye: new THREE.CircleGeometry(0.17, 24),
      ear: new THREE.SphereGeometry(0.22, 14, 10),
      horn: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 0.05, 0), new THREE.Vector3(0.47, 0.24, 0.02), new THREE.Vector3(0.46, 0.5, 0.05)]), 18, 0.1, 10),
      tip: new THREE.SphereGeometry(0.1, 12, 10),
      paw: rounded(1.02, 0.34, 0.42, 0.16, 4),
      haunch: new THREE.SphereGeometry(0.62, 22, 16),
      tail: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.24, 0.05, 0.08), new THREE.Vector3(0.36, -0.35, 0.12), new THREE.Vector3(0.3, -0.95, 0.12)]), 20, 0.055, 8),
      tuft: new THREE.SphereGeometry(0.15, 12, 10),
      z: (() => {
        const s = new THREE.Shape();
        [[0, 1], [0.8, 1], [0.8, 0.76], [0.36, 0.24], [0.8, 0.24], [0.8, 0], [0, 0], [0, 0.24], [0.44, 0.76], [0, 0.76]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
        return new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: false });
      })(),
    }),
    [],
  );
  const { handlers, since } = usePoke(2.4);
  const head = useRef<THREE.Group>(null), eye = useRef<THREE.Group>(null), lid = useRef<THREE.Mesh>(null);
  const root = useRef<THREE.Group>(null), bull = useRef<THREE.Group>(null), torso = useRef<THREE.Group>(null), tail = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.Mesh | null)[]>([]), zs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const { inn, out } = propCue(progress.get(), k);
    const t = clock.elapsedTime;
    const live = inn > 0 && out < 1;
    if (!root.current || !bull.current) return;
    root.current.visible = live;
    if (!live) return;
    const down = 1 - easeInCubic(out);
    BARS.forEach(([, h], i) => {
      const m = bars.current[i];
      if (!m) return;
      const s = Math.max(0.001, backOut(range(inn, i * 0.07, 0.62 + i * 0.07), 1.1) * down) * h;
      // too flat to be a candle yet: not a tile on the ledge either
      m.visible = s > 0.02;
      m.scale.y = s;
      m.position.y = s / 2;
    });
    // the bull pops up on the seat as it rises, and flattens back into it on the way out
    const lift = backOut(range(inn, 0.12, 0.86), 1.15) * down;
    const puff = Math.max(0.001, backOut(range(inn, 0.2, 0.92), 1.9) * (1 - easeInCubic(range(out, 0.35, 1))));
    bull.current.visible = puff > 0.02;
    bull.current.position.y = SEAT * lift + 0.55 * puff;
    bull.current.scale.set(0.55 + 0.45 * Math.min(1, puff), puff, 0.55 + 0.45 * Math.min(1, puff));
    // one slow breath every four seconds; the tail keeps its own time
    const breath = Math.sin(t * 1.55);
    torso.current?.scale.set(1, 1 + breath * 0.022, 1);
    if (tail.current) tail.current.rotation.z = -0.25 + Math.sin(t * 1.1) * 0.12 + (Math.sin(t * 0.37) > 0.92 ? Math.sin(t * 14) * 0.15 : 0);
    // poked, it lifts its head, opens one eye, and goes straight back to sleep
    const p = since(t), awake = range(p, 0, 0.16) * (1 - range(p, 1.5, 2.2));
    head.current?.position.set(-1.62, 0.12 + awake * 0.16 + breath * 0.012, 0.42);
    head.current?.rotation.set(0.1 - awake * 0.16, -0.2 + awake * 0.16, 0.1 - awake * 0.12);
    if (eye.current) {
      eye.current.visible = awake > 0.01;
      eye.current.scale.set(1, Math.max(0.001, awake), 1);
    }
    if (lid.current) lid.current.visible = awake < 0.3;
    zs.current.forEach((z, i) => {
      if (!z) return;
      const c = (t * 0.24 + i / 3) % 1;
      const s = Math.sin(Math.min(1, c * 1.35) * Math.PI * 0.5) * (1 - range(c, 0.8, 1)) * lift * (1 - awake);
      z.scale.setScalar(Math.max(0.001, s * (0.34 + c * 0.3)));
      z.position.set(-0.95 + c * 1.35 + Math.sin(c * 6 + i) * 0.12, 0.95 + c * rise, 0.3);
      z.rotation.z = Math.sin(c * 5 + i) * 0.2;
    });
  });

  const zInk = useMemo(() => [new THREE.MeshBasicMaterial({ color: PAPER }), new THREE.MeshBasicMaterial({ color: INK })], []);
  const [white, black] = zInk;
  const hide = ink(HIDE), light = ink(HIDE_LIGHT), muzzle = ink(MUZZLE), horn = ink(HORN), dark = ink("#120D0A"), gold = ink("#F1C661");
  return (
    <group ref={root} {...handlers}>
      {BARS.map(([x, , color], i) => (
        <mesh key={x} ref={(m) => void (bars.current[i] = m)} geometry={g.bar} material={ink(color)} position={[x, 0, 0]} castShadow receiveShadow />
      ))}
      <group ref={bull} position={[-0.32, 0, 0.06]}>
        <group ref={torso}>
          <mesh geometry={g.body} material={hide} castShadow receiveShadow />
          <mesh geometry={g.hump} material={hide} position={[-0.72, 0.42, 0]} scale={[1, 0.8, 1]} castShadow />
        </group>
        <mesh geometry={g.haunch} material={light} position={[0.86, -0.12, 0.5]} scale={[1, 0.86, 0.5]} castShadow />
        <mesh geometry={g.paw} material={light} position={[0.52, -0.46, 0.76]} rotation={[0, 0.12, 0]} castShadow />
        <mesh geometry={g.paw} material={light} position={[-1.28, -0.46, 0.74]} rotation={[0, -0.1, 0]} castShadow />
        <mesh geometry={g.paw} material={hide} position={[-1.42, -0.46, 0.2]} castShadow />
        <group ref={tail} position={[1.26, 0.22, 0.1]} scale={0.7}>
          <mesh geometry={g.tail} material={hide} castShadow />
          <mesh geometry={g.tuft} material={dark} position={[0.3, -1.05, 0.12]} scale={[0.9, 1.4, 0.9]} castShadow />
        </group>
        {/* the head rests on the front paw, turned to the road */}
        <group ref={head} position={[-1.62, 0.12, 0.42]} rotation={[0.1, -0.2, 0.1]}>
          <mesh geometry={g.head} material={hide} castShadow />
          <mesh geometry={g.muzzle} material={muzzle} position={[0, -0.27, 0.46]} castShadow />
          <mesh geometry={g.nostril} material={dark} position={[-0.24, -0.21, 0.665]} scale={[1, 0.7, 0.6]} />
          <mesh geometry={g.nostril} material={dark} position={[0.24, -0.21, 0.665]} scale={[1, 0.7, 0.6]} />
          <mesh geometry={g.ring} material={gold} position={[0, -0.42, 0.66]} rotation={[0.25, 0, 0]} castShadow />
          <group ref={eye} position={[0.27, 0.14, 0.5]} scale={[1, 0.001, 1]}>
            <mesh geometry={g.eye} material={white} />
            <mesh geometry={g.eye} material={black} position={[-0.03, -0.01, 0.012]} scale={0.55} />
          </group>
          {[-1, 1].map((s) => (
            <group key={s} scale={[s, 1, 1]}>
              <mesh ref={s > 0 ? lid : undefined} geometry={g.lid} material={ink(PAPER)} position={[0.27, 0.15, 0.5]} rotation={[0, 0, Math.PI]} />
              <mesh geometry={g.ear} material={light} position={[0.68, 0.2, 0]} rotation={[0, 0, -0.35]} scale={[1.25, 0.6, 0.5]} castShadow />
              <group position={[0.38, 0.42, 0]}>
                <mesh geometry={g.horn} material={horn} castShadow />
                <mesh geometry={g.tip} material={ink(HORN_TIP)} position={[0.46, 0.5, 0.05]} scale={[1.04, 1.7, 1.04]} castShadow />
              </group>
            </group>
          ))}
        </group>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(m) => void (zs.current[i] = m)} geometry={g.z} material={zInk} />
        ))}
      </group>
    </group>
  );
}

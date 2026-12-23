"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { PAPER, ink, rounded } from "../kit";
import { backOut, dropIn, easeInCubic, easeInOutCubic, easeOutCubic, propCue, range } from "../timeline";
import { usePoke } from "./usePoke";

const BOX = "#26211B", EDGE = "#F1C661", W = 2.9, H = 1.6, D = 2;

/** Frags n Flavs' prop: the real black-and-gold box. It lands, and the lid comes up on what's inside. */
export function GiftBox({ progress, k, drop }: { progress: MotionValue<number>; k: number; drop: number }) {
  const mark = useLoader(THREE.TextureLoader, "/assets/work/billboard/fnf-mark.webp");
  const g = useMemo(() => {
    mark.colorSpace = THREE.SRGBColorSpace;
    const pack = new THREE.Shape();
    // a snack pouch: straight sides, crimped top and bottom
    const n = 7, pw = 0.92, ph = 1.2;
    pack.moveTo(-pw / 2, -ph / 2);
    for (let i = 1; i <= n * 2; i++) pack.lineTo(-pw / 2 + (pw * i) / (n * 2), -ph / 2 + (i % 2 ? 0.055 : 0));
    pack.lineTo(pw / 2, ph / 2);
    for (let i = n * 2 - 1; i >= 0; i--) pack.lineTo(-pw / 2 + (pw * i) / (n * 2), ph / 2 - (i % 2 ? 0.055 : 0));
    const loop = new THREE.Shape();
    loop.moveTo(0, 0);
    loop.bezierCurveTo(0.35, 0.75, 1.15, 0.75, 1.1, 0.2);
    loop.bezierCurveTo(1.05, -0.25, 0.4, -0.18, 0, 0);
    const hole = new THREE.Path();
    hole.moveTo(0.26, 0.09);
    hole.bezierCurveTo(0.5, 0.48, 0.95, 0.5, 0.92, 0.2);
    hole.bezierCurveTo(0.88, -0.04, 0.5, -0.02, 0.26, 0.09);
    loop.holes.push(hole);
    return {
      base: rounded(W, H, D, 0.05, 2),
      lid: rounded(W + 0.14, 0.52, D + 0.14, 0.05, 2),
      line: new THREE.BoxGeometry(1, 1, 1),
      pack: new THREE.ExtrudeGeometry(pack, { depth: 0.2, bevelEnabled: false }),
      jar: new THREE.CylinderGeometry(0.42, 0.42, 1.15, 28),
      cap: new THREE.CylinderGeometry(0.45, 0.45, 0.24, 28),
      loop: new THREE.ExtrudeGeometry(loop, { depth: 0.34, bevelEnabled: false, curveSegments: 14 }),
      knot: rounded(0.36, 0.34, 0.46, 0.1, 3),
      dot: new THREE.CircleGeometry(0.2, 24),
      decal: new THREE.PlaneGeometry(1.42, 1.08),
    };
  }, [mark]);
  const decal = useMemo(() => new THREE.MeshBasicMaterial({ map: mark, transparent: true, depthWrite: false }), [mark]);
  useEffect(() => () => (decal.dispose(), mark.dispose()), [decal, mark]);
  const { handlers, since } = usePoke();
  const root = useRef<THREE.Group>(null), lid = useRef<THREE.Group>(null), inside = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }) => {
    const { inn, out, late } = propCue(progress.get(), k);
    const r = root.current;
    if (!r) return;
    r.visible = inn > 0 && out < 1;
    if (!r.visible) return;
    const t = clock.elapsedTime;
    const gone = easeInCubic(out);
    // it leaves by tipping off the front of the ledge
    r.position.set(0, dropIn(range(inn, 0, 0.85), drop) + Math.sin(Math.min(1, out * 1.6) * Math.PI) * 0.5 - gone * 13, easeOutCubic(out) * 3.4);
    r.rotation.set(gone * 1.5, -0.34 + (1 - range(inn, 0, 0.5)) * 0.5, (1 - range(inn, 0, 0.6)) * 0.22);
    // squash as it lands
    const hit = Math.sin(range(inn, 0.3, 0.42) * Math.PI) * 0.09;
    r.scale.set(1 + hit * 0.6, 1 - hit, 1 + hit * 0.6);
    const open = easeInOutCubic(range(late, 0, 0.7)) * (1 - range(out, 0, 0.3)), poked = since(t);
    const hop = (delay: number) => Math.sin(range(poked, delay, delay + 0.5) * Math.PI) * open;
    if (lid.current) {
      lid.current.position.set(0, H + 0.02 + open * 1.32 + hop(0) * 0.6, -open * 0.5);
      lid.current.rotation.set(-open * 0.5, 0, open * (0.12 + Math.sin(t * 1.2) * 0.018));
    }
    inside.current.forEach((o, i) => o && (o.position.y = H - 0.9 + backOut(range(late, 0.25 + i * 0.1, 0.8 + i * 0.1), 1.8) * 0.95 * (1 - range(out, 0, 0.3)) + Math.sin(t * 1.4 + i * 2) * 0.02 + hop(0.05 + i * 0.07) * 0.7));
  });

  const box = ink(BOX), gold = ink(EDGE), paper = ink(PAPER);
  const strip = (key: string, s: [number, number, number], p: [number, number, number]) => <mesh key={key} geometry={g.line} material={gold} scale={s} position={p} />;
  return (
    <group ref={root} {...handlers}>
      <mesh geometry={g.base} material={box} position={[0, H / 2, 0]} castShadow receiveShadow />
      {strip("band", [0.4, H + 0.01, D + 0.02], [0.86, H / 2, 0])}
      <mesh geometry={g.decal} material={decal} position={[-0.34, H / 2 - 0.02, D / 2 + 0.012]} />
      <group>
        <group ref={(o) => void (inside.current[0] = o)} position={[-0.82, 0, 0.1]}>
          <mesh geometry={g.jar} material={ink("#6B3A1F")} castShadow />
          <mesh geometry={g.cap} material={gold} position={[0, 0.66, 0]} castShadow />
          <mesh geometry={g.dot} material={paper} position={[0, 0.02, 0.425]} />
        </group>
        <group ref={(o) => void (inside.current[1] = o)} position={[0.12, 0, 0.22]}>
          <mesh geometry={g.pack} material={ink("#E4572E")} rotation={[-0.08, 0.1, 0.1]} castShadow />
          <mesh geometry={g.dot} material={paper} position={[0, 0.1, 0.24]} rotation={[-0.08, 0.1, 0]} />
        </group>
        <group ref={(o) => void (inside.current[2] = o)} position={[0.9, 0, 0.02]}>
          <mesh geometry={g.pack} material={ink("#F4A428")} rotation={[-0.06, -0.12, -0.12]} castShadow />
          <mesh geometry={g.dot} material={paper} position={[0, 0.1, 0.23]} rotation={[-0.06, -0.12, 0]} />
        </group>
      </group>
      <group ref={lid} position={[0, H, 0]}>
        <mesh geometry={g.lid} material={box} position={[0, 0.16, 0]} castShadow receiveShadow />
        {strip("lidband", [0.42, 0.54, D + 0.17], [0.86, 0.165, 0])}
        {strip("rim", [W + 0.17, 0.045, D + 0.17], [0, -0.07, 0])}
        <group position={[0.86, 0.44, 0.35]}>
          <mesh geometry={g.loop} material={gold} position={[0, 0, -0.17]} rotation={[0, 0, 0.12]} castShadow />
          <mesh geometry={g.loop} material={gold} position={[0, 0, 0.17]} rotation={[0, Math.PI, 0.12]} castShadow />
          <mesh geometry={g.knot} material={gold} castShadow />
        </group>
      </group>
    </group>
  );
}

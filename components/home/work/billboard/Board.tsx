"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { FACES } from "./faces";
import letters from "./letters.json";
import { BOARD, PAPER, STEEL, STEEL_DARK, ink, ledgeY, type Shape } from "./kit";
import { lampOn, lettersOut, slatTurn } from "./timeline";

/** A slat is a prism, so the board carries exactly three startups: a fourth in faces.ts is a type error here. */
const SIDES: (typeof FACES)["length"] = 3;

/** One slat: a three-sided prism that carries strip `i` of every face. */
function prism(i: number, n: number, w: number, h: number) {
  const slat = w / n, r = slat / (2 * Math.sqrt(3)), half = (slat * 1.0004) / 2;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  const g = new THREE.BufferGeometry();
  for (let k = 0; k < SIDES; k++) {
    // face k comes to the front after k turns of 120°
    const a = (-k * 2 * Math.PI) / SIDES, nx = Math.sin(a), nz = Math.cos(a);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pos.push(nx * r + nz * half * sx, (sy * h) / 2, nz * r - nx * half * sx);
      nor.push(nx, 0, nz);
      uv.push((i + (sx + 1) / 2) / n, (sy + 1) / 2);
    }
    const o = k * 4;
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    g.addGroup(k * 6, 6, k);
  }
  g.setIndex(idx);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return { geometry: g, x: -w / 2 + slat * (i + 0.5), z: -r };
}

/** Three posters on turning slats, like a roadside tri-vision board. */
export function Slats({ shape, progress }: { shape: Shape; progress: MotionValue<number> }) {
  const { w, h, slats } = BOARD[shape];
  const maps = useLoader(THREE.TextureLoader, FACES.map((f) => `/assets/work/billboard/${f.id}-${shape}.webp`));
  const aniso = useThree((s) => s.gl.capabilities.getMaxAnisotropy());
  const materials = useMemo(
    () =>
      maps.map((map) => {
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = Math.min(8, aniso);
        return new THREE.MeshLambertMaterial({ map });
      }),
    [maps, aniso],
  );
  const parts = useMemo(() => Array.from({ length: slats }, (_, i) => prism(i, slats, w, h)), [slats, w, h]);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useEffect(() => () => parts.forEach((p) => p.geometry.dispose()), [parts]);
  // the posters are cached by useLoader, so let go of this canvas's copies (see releaseInks)
  useEffect(() => () => materials.forEach((m) => (m.dispose(), m.map?.dispose())), [materials]);

  useFrame(() => {
    const u = progress.get();
    refs.current.forEach((m, i) => m && (m.rotation.y = (slatTurn(u, i, slats) * 2 * Math.PI) / SIDES));
  });

  return (
    <>
      {parts.map((p, i) => (
        <mesh key={i} ref={(m) => void (refs.current[i] = m)} geometry={p.geometry} material={materials} position={[p.x, 0, p.z]} receiveShadow />
      ))}
    </>
  );
}

function letterShapes(d: string) {
  const path = new THREE.ShapePath();
  for (const [, c, args] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const a = args.trim().split(/\s+/).map(Number);
    if (c === "M") path.moveTo(a[0], a[1]);
    else if (c === "L") path.lineTo(a[0], a[1]);
    else if (c === "Q") path.quadraticCurveTo(a[0], a[1], a[2], a[3]);
    else if (c === "C") path.bezierCurveTo(a[0], a[1], a[2], a[3], a[4], a[5]);
  }
  return path.toShapes();
}

/** The big number, pushed out of its own print. */
export function Letters({ shape, progress }: { shape: Shape; progress: MotionValue<number> }) {
  const { w, h } = BOARD[shape];
  const parts = useMemo(
    () =>
      FACES.map((f) => {
        const spec = letters[f.id][shape];
        return {
          geometry: new THREE.ExtrudeGeometry(letterShapes(spec.d), { depth: 1, bevelEnabled: false, curveSegments: 7 }),
          materials: [new THREE.MeshLambertMaterial({ color: f.front }), new THREE.MeshBasicMaterial({ color: f.block })],
          size: spec.size * w,
          x: (spec.x - 0.5) * w,
          y: h / 2 - spec.y * w,
        };
      }),
    [shape, w, h],
  );
  useEffect(() => () => parts.forEach((p) => (p.geometry.dispose(), p.materials.forEach((m) => m.dispose()))), [parts]);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const depth = shape === "land" ? 0.62 : 0.46;

  useFrame(() => {
    const u = progress.get();
    parts.forEach((p, k) => {
      const m = refs.current[k];
      if (!m) return;
      const a = lettersOut(u, k);
      m.visible = a > 0.004;
      if (!m.visible) return;
      // sheared, so its sides always read as the hard block shadow of a printed poster, from
      // any angle the camera takes; the front face stays lined up with the type above it
      const s = 0.19 * a;
      m.matrix.set(p.size, 0, -s, p.x + s * 1.7, 0, p.size, s, p.y - s * 0.6, 0, 0, depth * a, 0.004, 0, 0, 0, 1);
    });
  });

  return (
    <>
      {parts.map((p, k) => (
        <mesh key={FACES[k].id} ref={(m) => void (refs.current[k] = m)} geometry={p.geometry} material={p.materials} matrixAutoUpdate={false} castShadow visible={false} />
      ))}
    </>
  );
}

/** Steel round the slats, the ledge, and the posts it all stands on. */
export function Structure({ shape }: { shape: Shape }) {
  const { w, h } = BOARD[shape];
  const t = 0.3, d = 0.86, y = ledgeY(shape);
  const bar = (key: string, size: [number, number, number], position: [number, number, number], color = STEEL) => (
    <mesh key={key} position={position} material={ink(color)} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
  return (
    <group>
      {bar("top", [w + t * 2, t, d], [0, h / 2 + t / 2, -d / 2 + 0.2])}
      {bar("bottom", [w + t * 2, t, d], [0, -h / 2 - t / 2, -d / 2 + 0.2])}
      {bar("left", [t, h, d], [-w / 2 - t / 2, 0, -d / 2 + 0.2])}
      {bar("right", [t, h, d], [w / 2 + t / 2, 0, -d / 2 + 0.2])}
      {bar("back", [w, h, 0.1], [0, 0, -0.75], STEEL_DARK)}
      {bar("ledge", [w + 1.5, 0.2, 2.9], [0, y - 0.1, 1.0])}
      {bar("lip", [w + 1.5, 0.12, 0.12], [0, y - 0.06, 2.46], "#4A453C")}
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[w * x, y - 5.2, -0.3]} material={ink("#24211D")}>
          <boxGeometry args={[0.6, 10, 0.6]} />
        </mesh>
      ))}
    </group>
  );
}

const BEAM = {
  vertex: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragment:
    "varying vec2 vUv; uniform float uOn; uniform vec3 uColor; void main(){ float x = abs(vUv.x - 0.5) * 2.0; float side = 1.0 - smoothstep(0.25, 1.0, x); float a = pow(1.0 - vUv.y, 2.6) * side; gl_FragColor = vec4(uColor, a * uOn * 0.42); }",
};

/** Floodlights on arms in front of the ledge, throwing beams up the board. */
export function Lamps({ shape, progress }: { shape: Shape; progress: MotionValue<number> }) {
  const { w } = BOARD[shape];
  const y = ledgeY(shape);
  const xs = shape === "land" ? [-0.36, -0.11, 0.14] : [-0.32, 0.02];
  const beam = useMemo(() => {
    // a fan from the lens to the board
    const g = new THREE.BufferGeometry();
    // rows, so the spread stays a true cone when the uv is interpolated
    const rows = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= rows; i++) {
      const v = i / rows, half = 0.34 + v * 2.7;
      pos.push(-half, v * 5.6, -v * 2.5, half, v * 5.6, -v * 2.5);
      uv.push(0, v, 1, v);
      if (i < rows) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, []);
  const lit = useMemo(
    () =>
      xs.map(() => ({
        beam: new THREE.ShaderMaterial({ uniforms: { uOn: { value: 0 }, uColor: { value: new THREE.Color(PAPER) } }, vertexShader: BEAM.vertex, fragmentShader: BEAM.fragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
        lens: new THREE.MeshBasicMaterial({ color: PAPER }),
      })),
    [xs.length], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => () => (beam.dispose(), lit.forEach((l) => (l.beam.dispose(), l.lens.dispose()))), [beam, lit]);
  const head = useMemo(() => {
    // a flared hood, narrow at the bracket and wide at the lens
    const s = new THREE.Shape();
    [[-0.34, -0.26], [0.34, -0.26], [0.66, 0.2], [0.66, 0.3], [-0.66, 0.3], [-0.66, 0.2]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }).translate(0, 0, -0.25);
  }, []);
  const off = useMemo(() => new THREE.Color(STEEL_DARK), []);
  const on = useMemo(() => new THREE.Color(PAPER), []);
  useFrame(() => {
    const u = progress.get();
    lit.forEach((l, j) => {
      const v = lampOn(u, j);
      l.beam.uniforms.uOn.value = v;
      l.lens.color.copy(off).lerp(on, v);
    });
  });
  return (
    <>
      {xs.map((x, j) => (
        <group key={x} position={[x * w, y - 0.02, 2.5]} scale={0.84}>
          <mesh position={[0, -0.36, 0.42]} material={ink("#4A453C")}>
            <boxGeometry args={[0.16, 0.12, 1.3]} />
          </mesh>
          <group position={[0, -0.16, 1.05]} rotation={[-0.3, 0, 0]}>
            <mesh geometry={head} material={ink("#57514A")} />
            <mesh position={[0, 0.33, 0]} material={lit[j].lens}>
              <boxGeometry args={[1.2, 0.07, 0.42]} />
            </mesh>
          </group>
          <mesh geometry={beam} material={lit[j].beam} position={[0, 0.12, 0.98]} renderOrder={5} />
        </group>
      ))}
    </>
  );
}

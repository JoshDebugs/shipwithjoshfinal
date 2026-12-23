"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type Dpr } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import type { Stage } from "../useStageProgress";
import { Lamps, Letters, Slats, Structure } from "./Board";
import { FACES } from "./faces";
import { BOARD, UNIT, ledgeY, releaseInks, type Shape } from "./kit";
import { Pace } from "./Pace";
import { Bell } from "./props/Bell";
import { Bull } from "./props/Bull";
import { GiftBox } from "./props/GiftBox";
import { easeOutCubic, lampOn, lerp, push, range, swing } from "./timeline";

export type Pointer = RefObject<{ x: number; y: number }>;
const FOV = 26;
/** Height of everything round the poster itself: frame, ledge, lamps. */
const OUTER = 2;
/**
 * The most pixels a frame may have. At full sharpness a 27" 5K screen would take eleven
 * million, too many even for a fast laptop to draw sixty times a second.
 */
const MAX_PIXELS = 5e6;

/** Frames the board for the screen, follows the turning slats, and leans with the pointer. */
function Rig({ shape, progress, pointer }: { shape: Shape; progress: MotionValue<number>; pointer: Pointer }) {
  const { camera, size } = useThree();
  const lean = useRef({ x: 0, y: 0 });
  const b = BOARD[shape];
  const fit = useMemo(() => {
    const { width: sw, height: sh } = size;
    // px kept clear of the board, matching the link's classes in Billboard.tsx (no `md:` is a phone,
    // and `short:`). The nav pill is above it (at the bottom on phones) and the link under it, or beside it on a big phone held sideways
    const is = (query: string) => window.matchMedia(query).matches;
    const phone = !is("(min-width: 48rem)"), short = is("(max-height: 540px)");
    const above = short ? (phone ? 14 : 90) : phone ? 34 : 94;
    const below = short ? (phone ? 104 : 12) : phone ? 152 : 66;
    const room = Math.max(120, sh - above - below);
    // units of height in view: enough for the frame, ledge and lamps, and for the width
    const view = Math.max((OUTER * sh) / room + (b.h * sh) / room, (b.w / (shape === "land" ? 0.76 : 0.88)) * (sh / sw));
    // the board, ledge and lamps, centred in the room that's left
    const look = ((above - below) / 2 / sh) * view - 0.52;
    return { z: view / (2 * Math.tan((FOV * Math.PI) / 360)), look };
  }, [size, shape, b]);
  useFrame((_, dt) => {
    const u = progress.get(), k = 1 - Math.exp(-dt * 4);
    lean.current.x += (pointer.current.x - lean.current.x) * k;
    lean.current.y += (pointer.current.y - lean.current.y) * k;
    const { x, y } = lean.current;
    // it starts low, looking up at the board, and rises to it as the stage arrives
    const arrive = 1 - easeOutCubic(range(u, -0.9, 0.1)), land = shape === "land";
    camera.position.set((land ? 1.15 : 0.6) + x * 1.5 + swing(u) * (land ? 2.6 : 1.5), -1.7 + y * 0.9 - arrive * 3.4, fit.z + 0.6 + arrive * 3 - push(u) * (land ? 0.8 : 0.5));
    camera.lookAt(x * 0.25, fit.look, 0);
  });
  return null;
}

/** The key light and the room, both coming up with the lamps. */
function Lights({ shape, progress }: { shape: Shape; progress: MotionValue<number> }) {
  const key = useRef<THREE.DirectionalLight>(null), rim = useRef<THREE.DirectionalLight>(null), room = useRef<THREE.AmbientLight>(null);
  const r = BOARD[shape].w * 0.72;
  useFrame(() => {
    const u = progress.get(), power = (lampOn(u, 0) + lampOn(u, 1) + lampOn(u, 2)) / 3;
    if (key.current) key.current.intensity = UNIT * lerp(0.03, 0.76, power);
    if (rim.current) rim.current.intensity = UNIT * 0.5 * power;
    if (room.current) room.current.intensity = UNIT * lerp(0.07, 0.38, power);
  });
  return (
    <>
      <ambientLight ref={room} />
      <directionalLight ref={key} position={[-6, 8, 15]} castShadow shadow-mapSize={shape === "land" ? [2048, 2048] : [1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-r, r, r, -r, 1, 40]} />
      </directionalLight>
      {/* a street light from behind, so dark shapes keep an edge against the night */}
      <directionalLight ref={rim} position={[12, 5, -3]} color="#FFE2B8" />
    </>
  );
}

/** A quiet moment between frames, or just the next frame when there's no time to lose. */
const pause = (hurry: boolean) =>
  new Promise<void>((done) => {
    // not every Safari has requestIdleCallback
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o: { timeout: number }) => number };
    if (hurry) requestAnimationFrame(() => done());
    else if (w.requestIdleCallback) w.requestIdleCallback(() => done(), { timeout: 400 });
    else setTimeout(done, 60);
  });

/**
 * A first draw decodes every poster and compiles every shader: over 100 ms in one frame on a
 * fast laptop, landing just as the board scrolls in. So all of that happens early instead, off
 * screen and in pieces, and the scene starts drawing once it's done. When the board is already
 * `wanted` (a deep link, a rebuilt canvas) the pieces follow each other without waiting.
 */
function WarmUp({ wanted, onDone }: { wanted: boolean; onDone: () => void }) {
  const { gl, scene, camera } = useThree();
  const hurry = useRef(wanted);
  useEffect(() => void (hurry.current = wanted), [wanted]);
  useEffect(() => {
    let live = true;
    const materials = new Set<THREE.MeshBasicMaterial>(), hidden: THREE.Object3D[] = [];
    const asFound = () => {
      hidden.forEach((o) => (o.visible = false));
      materials.forEach((m) => (m.visible = true));
    };
    const run = async () => {
      scene.traverse((o) => {
        if (!o.visible) hidden.push(o);
        for (const m of [(o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material ?? []].flat()) materials.add(m);
      });
      for (const map of new Set([...materials].flatMap((m) => m.map ?? []))) {
        await (map.image as HTMLImageElement).decode();
        await pause(hurry.current);
        if (!live) return;
        gl.initTexture(map);
      }
      await gl.compileAsync(scene, camera);
      await pause(hurry.current);
      // Even compiled, a shader blocks for 10 to 50 ms the first time it draws. So draw one
      // material at a time (hidden parts too), then the shadows, which have a shader of their
      // own, with a break after every slow turn. One pixel will do, and spares the graphics chip.
      gl.setScissor(0, 0, 1, 1);
      gl.setScissorTest(true);
      for (const only of [...materials, "shadows"]) {
        if (!live) return;
        gl.shadowMap.autoUpdate = only === "shadows";
        hidden.forEach((o) => (o.visible = true));
        materials.forEach((m) => (m.visible = only === "shadows" || m === only));
        const start = performance.now();
        gl.render(scene, camera);
        asFound();
        if (performance.now() - start > 6) await pause(hurry.current);
      }
    };
    run()
      .catch(() => {}) // best effort: whatever was missed, the first real frame does
      .finally(() => {
        asFound();
        gl.setScissorTest(false);
        gl.shadowMap.autoUpdate = true;
        if (live) onDone();
      });
    return () => void (live = false);
  }, [gl, scene, camera, onDone]);
  return null;
}

/** A prop belongs to its startup, wherever faces.ts puts that on the board. */
const at = (id: (typeof FACES)[number]["id"]) => FACES.findIndex((f) => f.id === id);

/** The whole night scene. Decorative: the real text and links live in the DOM around it. */
export default function Scene({ progress, shape, stage, running, pointer, onReady, onLost }: { progress: MotionValue<number>; shape: Shape; stage: Stage; running: boolean; pointer: Pointer; onReady: () => void; onLost: () => void }) {
  const land = shape === "land";
  const prop: [number, number, number] = land ? [BOARD.land.w / 2 - 1.9, ledgeY(shape), 1.25] : [BOARD.port.w / 2 - 1.75, ledgeY(shape), 1.25];
  const scale = land ? 1.12 : 0.86;
  /** High enough to be out of sight on every screen of this shape. */
  const drop = land ? 13.5 : 19;
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => (setWarm(true), onReady()), [onReady]);
  useEffect(() => releaseInks, []);

  // a phone's 3x is lost on flat colour, so stop at 1.75
  const most = Math.min(1.75, Math.sqrt(MAX_PIXELS / (stage.w * stage.h)));
  const [share, setShare] = useState(1);
  const dprAt = (share: number): Dpr => (share === 1 ? [0.5, most] : Math.min(window.devicePixelRatio, most) * share);
  return (
    <Canvas
      aria-hidden
      flat
      shadows="percentage"
      dpr={dprAt(share)}
      frameloop={running && warm ? "always" : "never"}
      camera={{ fov: FOV, near: 1, far: 90, position: [1.5, -2, 30] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
      resize={{ scroll: false }}
      onCreated={({ gl }) => {
        // checking makes the page wait for every shader, so only do it where someone reads the log
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        const el = gl.domElement;
        el.addEventListener("webglcontextlost", (e) => {
          // R3F also drops the context of a canvas it has unmounted: ignore that one
          if (!el.isConnected) return;
          e.preventDefault();
          onLost();
        });
      }}
    >
      <Pace dprAt={dprAt} onShare={setShare} />
      <Rig shape={shape} progress={progress} pointer={pointer} />
      <Lights shape={shape} progress={progress} />
      <Structure shape={shape} />
      <Lamps key={shape} shape={shape} progress={progress} />
      <Suspense fallback={null}>
        <Slats key={shape} shape={shape} progress={progress} />
        <Letters key={`l-${shape}`} shape={shape} progress={progress} />
        <group position={prop} scale={scale}>
          <Bull progress={progress} k={at("lazybull")} rise={land ? 2.5 : 1.35} />
          <GiftBox progress={progress} k={at("frags-n-flavs")} drop={drop} />
          <Bell progress={progress} k={at("starscale")} drop={drop} />
        </group>
        <WarmUp wanted={running} onDone={onWarm} />
      </Suspense>
    </Canvas>
  );
}

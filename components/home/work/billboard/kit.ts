import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Inks shared by the board and the props. */
export const INK = "#0B0B0B";
export const PAPER = "#F4F0E6";
export const STEEL = "#2B2823";
export const STEEL_DARK = "#1A1815";

/** Lights are physical in three: this makes "1" mean "the colour exactly as inked". */
export const UNIT = Math.PI;

let ramp: THREE.DataTexture | null = null;
/** Four flat tones with hard edges, no gradients: printed ink, not plastic. */
function tones() {
  if (ramp) return ramp;
  // by how squarely a surface faces the light, in tenths; only what faces it gets full ink
  ramp = new THREE.DataTexture(new Uint8Array([92, 92, 92, 132, 132, 132, 188, 188, 255, 255]), 10, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}

const inks = new Map<string, THREE.MeshToonMaterial>();
export function ink(color: string) {
  let m = inks.get(color);
  if (!m) inks.set(color, (m = new THREE.MeshToonMaterial({ color, gradientMap: tones() })));
  return m;
}

/**
 * Call when a canvas goes away. Whatever a renderer has drawn keeps hold of it, canvas and
 * all, until it's disposed, and these inks outlive every canvas. They stay cached: the next
 * renderer simply sets them up again.
 */
export function releaseInks() {
  inks.forEach((m) => m.dispose());
  ramp?.dispose();
}

export const rounded = (w: number, h: number, d: number, r: number, s = 5) => new RoundedBoxGeometry(w, h, d, s, r);

/** Board shapes in scene units, matching the poster art's proportions. */
export const BOARD = {
  land: { w: 16, h: 9, slats: 20 },
  port: { w: 8, h: 10, slats: 10 },
} as const;
export type Shape = keyof typeof BOARD;
/** Top of the ledge the props stand on. */
export const ledgeY = (shape: Shape) => -BOARD[shape].h / 2 - 0.46;

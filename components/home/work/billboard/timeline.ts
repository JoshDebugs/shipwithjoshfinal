import { FACES } from "./faces";

/**
 * The billboard's choreography as numbers. Everything is a pure function of `u`, the
 * section's scroll progress: startup k owns [k, k + 1], and below 0 the stage is still
 * scrolling into place. Scrolling back plays it all in reverse.
 */
export const COUNT = FACES.length;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const easeInCubic = (t: number) => t ** 3;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const backOut = (t: number, s = 1.4) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
/** Falls, lands at 1, and bounces twice. */
function bounceOut(t: number) {
  const n = 7.5625, d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
}

/** Height of a prop dropping onto the ledge: from `from`, out of sight, down to 0, then two small bounces. */
export const dropIn = (t: number, from: number) => (1 - bounceOut(t)) * (t < 1 / 2.75 ? from : 10);

/** Share of a startup's scroll spent turning the slats to it. */
export const FLIP = 0.36;

/** One slat's turn: swings over, clacks just past flat, settles. */
const turn = (t: number) => easeInOutCubic(Math.min(1, t / 0.86)) + Math.sin(range(t, 0.7, 1) * Math.PI) * 0.028;

/** How many faces slat `i` of `n` has turned by `u`. The wave runs right to left. */
export function slatTurn(u: number, i: number, n: number) {
  let faces = 0;
  for (let k = 1; k < COUNT; k++) faces += turn(range((u - k) / FLIP, 0.55 * (1 - i / (n - 1)), 0.45 + 0.55 * (1 - i / (n - 1))));
  return faces;
}

/** 0 → 1 while startup k's number stands out from the board. The last one stays out. */
export function lettersOut(u: number, k: number) {
  const from = k === 0 ? 0.02 : k + FLIP - 0.03;
  const inn = backOut(range(u, from, from + 0.15), 1.2);
  return k === COUNT - 1 ? inn : inn * (1 - easeInCubic(range(u, k + 0.9, k + 0.985)));
}

/** Startup k's prop: `inn` 0 → 1 as it arrives, `out` 0 → 1 as it leaves. */
export function propCue(u: number, k: number) {
  const from = k === 0 ? 0.1 : k + FLIP - 0.06;
  return { inn: range(u, from, from + 0.22), out: k === COUNT - 1 ? 0 : range(u, k + 0.86, k + 1.01), late: range(u, from + 0.17, from + 0.31) };
}

/** Lamp j coming on as the stage arrives, with one flicker. */
export function lampOn(u: number, j: number) {
  const t = (u + 0.46 - j * 0.09) / 0.1;
  if (t <= 0) return 0;
  if (t < 0.25) return 0.7;
  if (t < 0.45) return 0.12;
  return easeOutCubic(clamp01((t - 0.45) / 0.55)) * 0.88 + 0.12;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** The camera's sideways swing: out while the slats turn, back as the number rises. */
export function swing(u: number) {
  let s = 0;
  for (let k = 1; k < COUNT; k++) s += Math.sin(smooth(range(u, k - 0.08, k + FLIP + 0.2)) * Math.PI);
  return s;
}

/** The camera's slow push towards a startup while it holds; let go as the next one turns in. */
export function push(u: number) {
  let s = 0;
  for (let k = 0; k < COUNT; k++) s += range(u, k + (k ? FLIP : 0.1), k + 0.92) - (k < COUNT - 1 ? smooth(range(u, k + 0.92, k + 1.24)) : 0);
  return s;
}

/** The startup on the board at u, for the DOM around it. */
export const current = (u: number) => Math.min(COUNT - 1, Math.max(0, Math.floor(u - FLIP * 0.5)));

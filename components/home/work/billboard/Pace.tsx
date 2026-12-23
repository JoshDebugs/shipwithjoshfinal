"use client";

import { useRef } from "react";
import { useFrame, useThree, type Dpr } from "@react-three/fiber";

/** Shares of full sharpness, tried in this order. */
const SHARES = [1, 0.75, 0.55];
/** A frame longer than this missed its turn on a 60 Hz screen (seconds). */
const LATE = 1 / 45;

/**
 * Keeps the scroll smooth on weak graphics chips: after two seconds in a row with more than
 * four late frames in ten it draws fewer pixels, twice at most. If that doesn't speed things up
 * the pixels weren't the problem (a phone saving its battery draws 30 frames a second whatever
 * we do), so it goes back to where it was and leaves it at that. It may also have been a busy
 * moment that passed, so after five smooth seconds it tries each sharper step once more.
 */
export function Pace({ dprAt, onShare }: { dprAt: (share: number) => Dpr; onShare: (share: number) => void }) {
  const setDpr = useThree((s) => s.setDpr);
  const watch = useRef({ step: 0, time: 0, frames: 0, late: 0, slowSeconds: 0, smoothSeconds: 0, rateBefore: 0, tried: SHARES.length, done: false });
  useFrame((_, dt) => {
    const w = watch.current;
    if (w.done) return;
    // a gap this long is a hidden tab or a busy page, not the drawing: start the second over
    if (dt > 0.5) return void (w.time = w.frames = w.late = 0);
    w.time += dt;
    w.frames++;
    if (dt > LATE) w.late++;
    if (w.time < 1) return;

    const rate = w.frames / w.time, slow = w.late > w.frames * 0.4;
    w.time = w.frames = w.late = 0;
    const step = (to: number) => {
      w.step = to;
      w.smoothSeconds = 0;
      // now, just before this frame is drawn, so the resized canvas never shows empty
      setDpr(dprAt(SHARES[to]));
      onShare(SHARES[to]);
    };
    if (w.rateBefore) {
      const helped = rate > w.rateBefore * 1.15;
      w.rateBefore = 0;
      if (!helped) return void ((w.done = true), step(w.step - 1));
    }
    w.slowSeconds = slow ? w.slowSeconds + 1 : 0;
    w.smoothSeconds = slow ? 0 : w.smoothSeconds + 1;
    if (w.smoothSeconds >= 5 && w.step > 0 && w.step <= w.tried) return step((w.tried = w.step - 1));
    if (w.slowSeconds < 2) return;
    w.slowSeconds = 0;
    if (w.step === SHARES.length - 1) return;
    w.rateBefore = rate;
    step(w.step + 1);
  });
  return null;
}

"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { clamp01, easeOutCubic } from "../ease";

/** Fixed, hand-picked starts, so the skyline is uneven but never random between renders. */
const DESKTOP = [0.18, 0.04, 0.3, 0.1, 0.38, 0.22, 0, 0.27, 0.08, 0.34, 0.16, 0.05, 0.29, 0.13];
const PHONE = [0.16, 0.02, 0.3, 0.1, 0.36, 0.06, 0.24, 0.12];
/** Starts live in [0, SPAN], so the last bar still finishes exactly at the end of the wipe. */
const SPAN = 0.4;
/** Gap between candles (share of a bar's width), closed before the chapter's content lands. */
const GUTTER = 0.16;
const FUSE_FROM = 0.8;
const FUSE_TO = 0.95;

/**
 * Into LazyBull: bars rise from the bottom at uneven speeds, a skyline of candles on a
 * chart, and merge into one solid field. Scroll-tied, so it runs backwards too.
 */
export function Candles({ wipe, color, compact }: { wipe: MotionValue<number>; color: string; compact: boolean }) {
  const starts = compact ? PHONE : DESKTOP;
  return (
    <div data-work-wipe aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {starts.map((start, i) => (
        <Bar key={i} index={i} count={starts.length} start={start} wipe={wipe} color={color} />
      ))}
    </div>
  );
}

function Bar({ index, count, start, wipe, color }: { index: number; count: number; start: number; wipe: MotionValue<number>; color: string }) {
  const y = useTransform(wipe, (w) => `${(1 - easeOutCubic(clamp01((w - start) / (1 - SPAN)))) * 101}%`);
  // separate candles while they rise, fused into one field as the wipe lands
  const scaleX = useTransform(wipe, (w) => 1 - GUTTER + GUTTER * clamp01((w - FUSE_FROM) / (FUSE_TO - FUSE_FROM)) + 0.02 * clamp01((w - FUSE_TO) / (1 - FUSE_TO)));
  return (
    <motion.div
      className="pointer-events-auto absolute bottom-0 h-full"
      style={{ left: `${(index * 100) / count}%`, width: `calc(${100 / count}% + 1px)`, background: color, y, scaleX }}
    />
  );
}

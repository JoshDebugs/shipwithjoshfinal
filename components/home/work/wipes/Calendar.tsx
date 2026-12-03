"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { clamp01, easeOutCubic } from "../ease";
import type { Stage } from "../useStageProgress";

const COLUMNS = 7;
/** Cells start in reading order across this share of the wipe, then take the rest to fill:
 *  a few at a time, like a cursor booking day after day. */
const SPREAD = 0.85;
/** Finished cells overshoot a touch so neighbours meet without seams. */
const FULL = 1.03;

/**
 * Into StarScale: the sand fills a 7-column grid square by square, row by row, like days
 * being booked on a calendar. Scroll-tied, so it runs backwards too.
 */
export function Calendar({ wipe, color, stage }: { wipe: MotionValue<number>; color: string; stage: Stage }) {
  if (!stage.w || !stage.h) return null;
  const cell = stage.w / COLUMNS;
  const rows = Math.ceil(stage.h / cell);
  const total = COLUMNS * rows;
  return (
    <div data-work-wipe aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: total }, (_, i) => (
        <Cell key={i} index={i} total={total} cell={cell} wipe={wipe} color={color} />
      ))}
    </div>
  );
}

function Cell({ index, total, cell, wipe, color }: { index: number; total: number; cell: number; wipe: MotionValue<number>; color: string }) {
  const start = (index / Math.max(1, total - 1)) * SPREAD;
  const scale = useTransform(wipe, (w) => FULL * easeOutCubic(clamp01((w - start) / (1 - SPREAD))));
  return (
    <motion.div
      className="pointer-events-auto absolute"
      style={{
        left: (index % COLUMNS) * cell,
        top: Math.floor(index / COLUMNS) * cell,
        // 1px of overlap so finished cells meet without hairlines
        width: cell + 1,
        height: cell + 1,
        background: color,
        scale,
      }}
    />
  );
}

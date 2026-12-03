"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { easeOutCubic } from "../ease";

/**
 * Into Frags n Flavs: the navy comes down from the top like a box lid closing, its gold
 * edge leading, and the edge goes as the lid lands. Scroll-tied, so it runs backwards too.
 */
export function Lid({ wipe, color, edge }: { wipe: MotionValue<number>; color: string; edge: string }) {
  // fast attack, soft landing: it answers the first flick of the wheel
  const y = useTransform(wipe, (w) => `${(easeOutCubic(w) - 1) * 100}%`);
  const edgeOpacity = useTransform(wipe, [0, 0.88, 1], [1, 1, 0]);
  return (
    <div data-work-wipe aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="pointer-events-auto absolute inset-0" style={{ y, background: color }}>
        <motion.div className="absolute inset-x-0 bottom-0 h-[5px]" style={{ background: edge, opacity: edgeOpacity }} />
      </motion.div>
    </div>
  );
}

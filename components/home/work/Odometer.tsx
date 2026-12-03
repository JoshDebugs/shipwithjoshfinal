"use client";

import { motion } from "framer-motion";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { emWidth } from "./fit";

/** Matches the big number's letter-spacing in takeover.module.css. */
const TRACKING = -0.06;

/** Two turns of the wheel, so every digit (0 included) rolls at least once before it lands. */
const WHEEL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * A big number whose digits roll into place like an odometer ("₹50k", "10 days").
 * The real value is in the page as text for screen readers and search engines; the
 * rolling digits are decoration. `still` renders the final value with no motion.
 */
export function Odometer({ value, shown, still }: { value: string; shown: boolean; still: boolean }) {
  let digit = 0;
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden data-nosnippet className="inline-flex items-start">
        {[...value].map((glyph, i) => {
          if (/\d/.test(glyph)) {
            const order = digit++;
            return <Digit key={i} value={Number(glyph)} shown={shown} still={still} delay={0.08 + order * 0.07} />;
          }
          return (
            <motion.span
              key={i}
              data-work-reveal
              className="inline-block leading-[0.86]"
              initial={false}
              animate={{ opacity: shown || still ? 1 : 0 }}
              transition={still ? { duration: 0 } : { duration: shown ? 0.6 : 0.2, delay: shown ? 0.2 : 0, ease: EASE_OUT_EXPO }}
            >
              {glyph === " " ? " " : glyph}
            </motion.span>
          );
        })}
      </span>
    </>
  );
}

function Digit({ value, shown, still, delay }: { value: number; shown: boolean; still: boolean; delay: number }) {
  const end = `${-((10 + value) / WHEEL.length) * 100}%`;
  const landed = shown || still;
  return (
    // the window is exactly as wide as the digit it lands on, so "10" sets tight
    <span className="inline-block h-[0.86em] overflow-hidden text-center leading-[0.86]" style={{ width: `${emWidth(String(value), TRACKING)}em` }}>
      <motion.span
        data-odo-col
        className="block"
        style={{ "--end": end } as React.CSSProperties}
        initial={false}
        animate={{ y: landed ? end : "0%" }}
        // on the way out, wait for the chapter to fade before the wheel resets
        transition={still ? { duration: 0 } : landed ? { duration: 1.25, delay, ease: EASE_OUT_EXPO } : { duration: 0, delay: 0.3 }}
      >
        {WHEEL.map((n, i) => (
          <span key={i} className="block h-[0.86em] tracking-normal">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

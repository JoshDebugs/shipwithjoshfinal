"use client";

import { motion } from "framer-motion";
import { projects } from "@/lib/data/projects";
import { EASE_OUT_EXPO, fadeUp } from "@/lib/motion";
import { Takeover } from "./work/Takeover";

/**
 * Selected work: three startups, each taking over the screen in its own brand colours.
 * Every number on screen comes from lib/data/projects.ts and must stay true.
 */
export function Work() {
  return (
    <section id="work" className="relative bg-bg">
      <div className="relative px-6 md:px-12 pt-20 md:pt-32 pb-14 md:pb-20">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-20%" }}
          custom={0}
          className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted"
        >
          // 01 ── selected work
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, letterSpacing: "0.4em", y: 20 }}
          whileInView={{ opacity: 1, letterSpacing: "-0.04em", y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.05 }}
          className="mt-8 text-[clamp(2.5rem,9vw,7.5rem)] font-medium leading-[0.95]"
        >
          Three startups<span className="text-accent">.</span>
        </motion.h2>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-15%" }}
          custom={0.4}
          className="mt-6 max-w-2xl text-fg-soft text-base md:text-lg leading-relaxed"
        >
          <span className="text-fg">Two I co-founded, one I ran solo.</span> All three met the real world: buyers
          at a stall, a hotel as a client, testers on a live product.
        </motion.p>
      </div>

      <Takeover projects={projects} />
    </section>
  );
}

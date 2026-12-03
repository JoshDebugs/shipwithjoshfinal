"use client";

import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { labProjects, type LabStatus } from "@/lib/data/ai-projects";
import { LabCard } from "./LabCard";

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
/** "Nine" for 9; digits past twelve. */
const countWord = (n: number) => WORDS[n] ?? String(n);

const STATUS_WORDS: [LabStatus, string][] = [
  ["shipped", "shipped"],
  ["open-source", "open source"],
  ["wip", "in progress"],
  ["archived", "archived"],
];

/** "All eight are open source." or "Two shipped, six in progress." Built from the data, so it can't go stale. */
function statusLine(): string {
  const total = labProjects.length;
  const counts = STATUS_WORDS.map(([status, words]) => [labProjects.filter((p) => p.status === status).length, words] as const);
  const all = counts.find(([n]) => n === total);
  if (all && total > 1) {
    return `All ${countWord(total).toLowerCase()} are ${all[1] === "in progress" ? "still in progress" : all[1]}.`;
  }
  const text = counts
    .filter(([n]) => n > 0)
    .map(([n, words]) => `${countWord(n).toLowerCase()} ${words}`)
    .join(", ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

const STATUS_LINE = statusLine();

/** Column spans that leave no hole in the last row: 2 columns on tablets, 3 on desktop (a 6-track grid). */
function spanClass(i: number, n: number): string {
  const sm = n % 2 === 1 && i === 0 ? "sm:col-span-2" : "";
  const lg =
    n % 3 === 1 && i === 0
      ? "lg:col-span-6"
      : n % 3 === 2 && i < 2
        ? "lg:col-span-3"
        : "lg:col-span-2";
  return `${sm} ${lg}`;
}

export function Lab() {
  return (
    <section id="lab" className="relative bg-bg">
      {/* Heading */}
      <div className="relative px-6 md:px-12 pt-20 md:pt-32 pb-12 md:pb-16">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-20%" }}
          custom={0}
          className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted"
        >
          // 04 ── the lab
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, letterSpacing: "0.4em", y: 20 }}
          whileInView={{ opacity: 1, letterSpacing: "-0.04em", y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{
            duration: 1.1,
            ease: [0.16, 1, 0.3, 1],
            delay: 0.05,
          }}
          className="mt-8 text-[clamp(2.5rem,9vw,7.5rem)] font-medium leading-[0.95]"
        >
          The lab<span className="text-accent">.</span>
        </motion.h2>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-15%" }}
          custom={0.4}
          className="mt-6 max-w-2xl text-fg-soft text-base md:text-lg leading-relaxed"
        >
          {countWord(labProjects.length)} side projects. Not flagships:{" "}
          <span className="text-fg">sharpening sessions</span>.{" "}
          <span className="text-accent">{STATUS_LINE}</span>
        </motion.p>
      </div>

      {/* Grid (a swipeable row on small phones) */}
      <div className="px-6 md:px-12 pb-20 md:pb-32">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 md:gap-4 max-[550px]:flex max-[550px]:flex-nowrap max-[550px]:overflow-x-auto max-[550px]:snap-x max-[550px]:snap-mandatory max-[550px]:-mx-6 max-[550px]:px-[7.5vw] max-[550px]:pb-6 max-[550px]:gap-4 max-[550px]:[scrollbar-width:none] max-[550px]:[&::-webkit-scrollbar]:hidden">
          {labProjects.map((p, i) => (
            <div
              key={p.id}
              className={`${spanClass(i, labProjects.length)} h-full max-[550px]:h-auto max-[550px]:w-[85vw] max-[350px]:w-[92vw] max-[550px]:flex-none max-[550px]:snap-center max-[550px]:shrink-0`}
            >
              <LabCard project={p} index={i + 1} />
            </div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{
            duration: 0.7,
            delay: 0.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-12 md:mt-16 max-w-xl text-sm md:text-base text-fg-soft leading-relaxed"
        >
          The flagships are above.{" "}
          <span className="text-fg">These are the studio floor</span>, where
          the practice happens.
        </motion.p>
      </div>
    </section>
  );
}

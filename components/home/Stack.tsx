"use client";

import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { IconType } from "react-icons";
import {
  SiNextdotjs,
  SiTypescript,
  SiTrpc,
  SiTailwindcss,
  SiReact,
  SiPostgresql,
  SiPrisma,
  SiRedis,
  SiSupabase,
  SiVercel,
  SiAnthropic,
  SiFramer,
  SiGreensock,
  SiThreedotjs,
} from "react-icons/si";
import { FiDatabase, FiCpu, FiLayers, FiTerminal, FiMove } from "react-icons/fi";

type Freq = "daily" | "often" | "exploring";

/** A tool (icon, how often it's used) or a trait (just a name and one line). */
type Item = {
  name: string;
  reason: string;
  freq?: Freq;
  Icon?: IconType;
  color?: string;
};

type Category = {
  key: string;
  caption: string;
  kind: "tools" | "traits";
  items: Item[];
  /** Spans the whole last row and lays its items out in columns. Keep it last. */
  wide?: boolean;
};

const stack: Category[] = [
  {
    key: "core",
    caption: "the build spine. opinionated, boring, fast.",
    kind: "tools",
    items: [
      {
        name: "Next.js",
        freq: "daily",
        reason: "default for any product i ship.",
        Icon: SiNextdotjs,
        color: "#ffffff",
      },
      {
        name: "TypeScript",
        freq: "daily",
        reason: "non-negotiable past v1.",
        Icon: SiTypescript,
        color: "#3178C6",
      },
      {
        name: "tRPC",
        freq: "often",
        reason: "type-safe contracts, zero glue code.",
        Icon: SiTrpc,
        color: "#2596B6",
      },
      {
        name: "Tailwind",
        freq: "daily",
        reason: "design system in a single file.",
        Icon: SiTailwindcss,
        color: "#06B6D4",
      },
      {
        name: "React",
        freq: "daily",
        reason: "still the right primitive.",
        Icon: SiReact,
        color: "#61DAFB",
      },
    ],
  },
  {
    key: "data",
    caption: "the data layer. boringly reliable.",
    kind: "tools",
    items: [
      {
        name: "PostgreSQL",
        freq: "daily",
        reason: "primary store. always.",
        Icon: SiPostgresql,
        color: "#4169E1",
      },
      {
        name: "Prisma",
        freq: "daily",
        reason: "schemas as code, migrations as commits.",
        Icon: SiPrisma,
        color: "#ffffff",
      },
      {
        name: "Redis · Upstash",
        freq: "often",
        reason: "edge-native caching + rate limits.",
        Icon: SiRedis,
        color: "#DC382D",
      },
      {
        name: "Supabase",
        freq: "often",
        reason: "fast scaffolding for MVPs.",
        Icon: SiSupabase,
        color: "#3ECF8E",
      },
      {
        name: "Pinecone",
        freq: "often",
        reason: "vector store for retrieval.",
        Icon: FiDatabase,
        color: "#ffffff",
      },
    ],
  },
  {
    key: "ai",
    caption: "AI as infrastructure, not feature.",
    kind: "tools",
    items: [
      {
        name: "Agent workflows",
        freq: "daily",
        reason: "multi-step tool use, claude-driven.",
        Icon: FiCpu,
        color: "#ffffff",
      },
      {
        name: "RAG + embeddings",
        freq: "often",
        reason: "pinecone retrieval, openai embeddings.",
        Icon: FiLayers,
        color: "#ffffff",
      },
      {
        name: "Vercel AI SDK",
        freq: "daily",
        reason: "streaming + tool calls, type-safe.",
        Icon: SiVercel,
        color: "#ffffff",
      },
      {
        name: "Anthropic + OpenAI",
        freq: "daily",
        reason: "inference layer. claude-first.",
        Icon: SiAnthropic,
        color: "#D97757",
      },
      {
        name: "Cursor · Claude Code",
        freq: "daily",
        reason: "shipping 5x faster with agents.",
        Icon: FiTerminal,
        color: "#ffffff",
      },
    ],
  },
  {
    key: "motion",
    caption: "where it stops feeling like a website.",
    kind: "tools",
    items: [
      {
        name: "Framer Motion",
        freq: "daily",
        reason: "default for UI motion + gestures.",
        Icon: SiFramer,
        color: "#0055FF",
      },
      {
        name: "GSAP",
        freq: "often",
        reason: "complex scroll choreography.",
        Icon: SiGreensock,
        color: "#88CE02",
      },
      {
        name: "Lenis",
        freq: "often",
        reason: "smooth scroll without the jank.",
        Icon: FiMove,
        color: "#ffffff",
      },
      {
        name: "Three.js · R3F",
        freq: "exploring",
        reason: "3D only where it adds signal.",
        Icon: SiThreedotjs,
        color: "#ffffff",
      },
    ],
  },
  {
    key: "thinking",
    caption: "how problems get taken apart.",
    kind: "traits",
    items: [
      { name: "Critical thinking", reason: "question the brief before building it." },
      { name: "First principles", reason: "strip it to what's true, rebuild from there." },
      { name: "Systems thinking", reason: "map what a change touches before making it." },
      { name: "Product sense", reason: "what users do beats what they say." },
      { name: "Prioritization", reason: "the 20% that moves 80%, first." },
    ],
  },
  {
    key: "design",
    caption: "taste, with the theory to back it.",
    kind: "traits",
    items: [
      { name: "Design theory", reason: "hierarchy, contrast, rhythm. taste with reasons." },
      { name: "Typography", reason: "type sets the tone before a word is read." },
      { name: "Color", reason: "palettes picked with intent, not vibes." },
      { name: "Layout + grids", reason: "white space and alignment that hold up." },
      { name: "Motion design", reason: "easing and timing that feel physical." },
    ],
  },
  {
    key: "character",
    caption: "the parts that don't show up in a repo.",
    kind: "traits",
    wide: true,
    items: [
      { name: "Ownership", reason: "owned Frags n Flavs' storefront, product design and socials." },
      { name: "Speed", reason: "LazyBull's v1 shipped in 2 days, as a team of three." },
      { name: "Curiosity", reason: "too many obsessions. some turn into products." },
      { name: "Taste", reason: "picky about details. and about roles." },
      { name: "Resilience", reason: "a few spectacular failures. still building." },
      { name: "Self-taught", reason: "learning in public. the roadmap is on this site." },
    ],
  },
];

const count = (kind: Category["kind"]) =>
  stack.filter((c) => c.kind === kind).reduce((n, c) => n + c.items.length, 0);

const freqLabel: Record<Freq, string> = {
  daily: "text-fg",
  often: "text-fg-soft",
  exploring: "text-accent",
};

export function Stack() {
  return (
    <section id="stack" className="relative bg-bg">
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
          03 ── the stack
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
          Built to ship<span className="text-accent">.</span>
        </motion.h2>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-15%" }}
          custom={0.4}
          className="mt-6 max-w-2xl text-fg-soft text-base md:text-lg leading-relaxed"
        >
          A stack chosen for one thing:{" "}
          <span className="text-fg">
            getting products in front of users
          </span>
          . Every tool here earned its slot. So did the habits.
        </motion.p>
      </div>

      {/* Legend + meta strip */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-15%" }}
        custom={0.5}
        className="px-6 md:px-12 pb-8 md:pb-10"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[10px] uppercase tracking-[0.22em] text-fg-soft">
          <span className="flex items-center gap-2">
            <FiCpu className="h-3 w-3 text-accent" />
            daily driver
          </span>
          <span className="flex items-center gap-2">
            <FiCpu className="h-3 w-3 text-fg-soft" />
            often
          </span>
          <span className="flex items-center gap-2">
            <FiCpu className="h-3 w-3 text-accent/50" />
            exploring
          </span>
          <span className="ml-auto text-muted tabular">
            {count("tools")} tools · {count("traits")} traits · 0 fluff
          </span>
        </div>
      </motion.div>

      {/* Grid */}
      <div className="px-6 md:px-12 pb-20 md:pb-32">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10%" }}
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.09, delayChildren: 0.1 },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 max-[550px]:flex max-[550px]:flex-nowrap max-[550px]:overflow-x-auto max-[550px]:snap-x max-[550px]:snap-mandatory max-[550px]:-mx-6 max-[550px]:px-[7.5vw] max-[550px]:pb-6 max-[550px]:gap-4 max-[550px]:[scrollbar-width:none] max-[550px]:[&::-webkit-scrollbar]:hidden"
        >
          {stack.map((cat, ci) => (
            <motion.div
              key={cat.key}
              variants={{
                hidden: { opacity: 0, y: 18 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative rounded-lg border border-line bg-bg-soft/40 p-5 md:p-6 transition-colors duration-300 hover:border-accent/40 hover:bg-bg-soft/60 max-[550px]:w-[85vw] max-[350px]:w-[92vw] max-[550px]:flex-none max-[550px]:snap-center max-[550px]:shrink-0 ${
                cat.wide ? "md:col-span-2 lg:col-span-3" : ""
              }`}
              data-cursor="hover"
            >
              {/* Header */}
              <div className="flex items-baseline justify-between mb-1.5">
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-fg">
                  {cat.key}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted tabular">
                  {cat.items.length.toString().padStart(2, "0")} ─ {cat.kind}
                </div>
              </div>

              {/* Caption */}
              <p className="text-sm text-fg-soft leading-relaxed mb-5">
                {cat.caption}
              </p>

              {/* Items */}
              <ul
                className={
                  cat.wide
                    ? "grid gap-x-8 gap-y-3 md:grid-cols-2 lg:grid-cols-3"
                    : "space-y-3"
                }
              >
                {cat.items.map((item) => (
                  <li
                    key={item.name}
                    className="group/tool flex items-start justify-between gap-3 -mx-2 px-2 py-1 rounded-md transition-colors duration-200 hover:bg-bg-soft/60"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {item.Icon && (
                        <div className="mt-[3px] flex-none">
                          <item.Icon
                            className={`h-[15px] w-[15px] transition-colors duration-300 ${
                              item.freq === "daily"
                                ? "group-hover/tool:animate-pulse"
                                : ""
                            }`}
                            style={{ color: item.color }}
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-[15px] font-medium text-fg leading-snug group-hover/tool:text-accent transition-colors duration-300">
                          {item.name}
                        </div>
                        <div className="mt-1 font-mono text-[10.5px] text-muted leading-snug group-hover/tool:text-fg-soft transition-colors duration-300">
                          {item.reason}
                        </div>
                      </div>
                    </div>
                    {item.freq && (
                      <span
                        className={`mt-1 flex-none font-mono text-[10px] uppercase tracking-[0.18em] ${
                          freqLabel[item.freq]
                        }`}
                      >
                        {item.freq}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {/* corner status LED. slow pulse, staggered per card */}
              <motion.span
                animate={{ opacity: [0.35, 0.85, 0.35] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: ci * 0.4,
                }}
                className="pointer-events-none absolute right-4 top-4 h-1.5 w-1.5 rounded-full bg-accent"
                aria-hidden
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Closing line */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{
            duration: 0.7,
            delay: 0.15,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-12 md:mt-16 max-w-xl text-sm md:text-base text-fg-soft leading-relaxed"
        >
          If a tool isn't on this list,{" "}
          <span className="text-fg">
            it's because I haven't shipped with it
          </span>{" "}
          <span className="text-accent">yet</span>.
        </motion.p>
      </div>
    </section>
  );
}

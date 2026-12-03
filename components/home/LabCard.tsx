"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { labStatusLabel, type LabProject } from "@/lib/data/ai-projects";

const SPRING = { stiffness: 200, damping: 22, mass: 0.4 };
const TILT_DEG = 5;
const STATUS: Record<LabProject["status"], { dot: string; text: string }> = {
  shipped: { dot: "bg-fg", text: "text-fg" },
  wip: { dot: "bg-accent animate-pulse", text: "text-accent" },
  archived: { dot: "bg-muted", text: "text-muted" },
  "open-source": { dot: "bg-accent", text: "text-accent" },
};

/** One Lab build. The whole card opens its project page, /lab/[id]. */
export function LabCard({
  project,
  index,
}: {
  project: LabProject;
  index: number;
}) {
  const ref = useRef<HTMLElement>(null);

  // Mouse position within card (0–1 on each axis)
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const sx = useSpring(x, SPRING);
  const sy = useSpring(y, SPRING);

  // 3D tilt — clamped so it never feels uncanny
  const rotateX = useTransform(sy, [0, 1], [TILT_DEG, -TILT_DEG]);
  const rotateY = useTransform(sx, [0, 1], [-TILT_DEG, TILT_DEG]);

  // Sync CSS variables for the cursor-following glow
  useMotionValueEvent(sx, "change", (latest) => {
    ref.current?.style.setProperty("--mx", `${latest * 100}%`);
  });
  useMotionValueEvent(sy, "change", (latest) => {
    ref.current?.style.setProperty("--my", `${latest * 100}%`);
  });

  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width);
    y.set((e.clientY - r.top) / r.height);
  };

  const handleLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  const status = STATUS[project.status];

  return (
    <motion.article
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={
        {
          rotateX,
          rotateY,
          transformPerspective: 1100,
          transformStyle: "preserve-3d",
          "--mx": "50%",
          "--my": "50%",
        } as React.CSSProperties
      }
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-bg-soft/40 transition-colors duration-300 hover:border-accent/40 will-change-transform"
    >
      {/* cursor-following glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx) var(--my), rgba(197,255,61,0.16), transparent 45%)",
        }}
        aria-hidden
      />

      {project.image && (
        <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
          {/* decorative cover: the card's heading already names the project */}
          <Image
            src={project.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}

      {/* content */}
      <div className="@container relative flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[10px] tabular tracking-[0.22em] text-muted">
              {String(index).padStart(2, "0")}
            </span>
            <h3 className="text-lg md:text-xl font-medium tracking-[-0.025em] text-fg leading-tight">
              {project.name}
            </h3>
          </div>

          <div className="mt-0.5 flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-1 font-mono text-[9px] uppercase tracking-[0.2em]">
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              <span className={status.text}>{labStatusLabel[project.status]}</span>
            </span>
            <span
              aria-hidden
              className="text-sm text-muted transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:text-accent"
            >
              →
            </span>
          </div>
        </div>

        <p className="text-[clamp(13px,6.2cqw,17px)] font-bold leading-snug tracking-[-0.015em] text-fg">
          {project.tagline}
        </p>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {project.stack.map((s) => (
            <span
              key={s}
              className="inline-flex items-center rounded-full border border-line bg-bg-soft px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.15em] text-fg-soft"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* the whole card is the link to its project page */}
      <Link
        href={`/lab/${project.id}`}
        aria-label={`${project.name}: about the project`}
        data-cursor="hover"
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      />

      {/* hairline accent rule on hover, bottom-left */}
      <span
        className="absolute bottom-0 left-0 h-px w-0 bg-accent transition-all duration-500 group-hover:w-full"
        aria-hidden
      />
    </motion.article>
  );
}

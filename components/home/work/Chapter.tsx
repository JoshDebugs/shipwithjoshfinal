"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Project } from "@/lib/data/projects";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { clamp01, WIPE } from "./ease";
import { emWidth, nameLines } from "./fit";
import { Odometer } from "./Odometer";
import type { Stage } from "./useStageProgress";
import { Calendar } from "./wipes/Calendar";
import { Candles } from "./wipes/Candles";
import { Lid } from "./wipes/Lid";
import css from "./takeover.module.css";

const NAME_TRACKING = -0.055;
const BIG_TRACKING = -0.06;

/** Fully revealed: a little beyond every edge, so the clip never crops an image that bleeds. */
const OPEN = "inset(-20% -150% -20% -150%)";

type Props = {
  project: Project;
  /** 0-based position, and how many chapters there are. */
  k: number;
  count: number;
  /** "pinned": a layer on the held stage. "stacked": a panel in normal flow. */
  mode: "pinned" | "stacked";
  /** Content visible. Always true when stacked. */
  shown: boolean;
  /** No motion at all (reduced motion, stacked). */
  still: boolean;
  stage: Stage;
  /** Takeover progress, 0 → count. Pinned only. */
  progress?: MotionValue<number>;
  /** Keyboard focus landed inside this chapter. */
  onFocusChapter?: (k: number) => void;
};

/**
 * One startup taking over the stage: its brand field (brought in by its wipe), name,
 * product, the one big number with the proof under it, then my role and the case study.
 * The same markup serves the pinned stage and the stacked fallback.
 */
export function Chapter({ project, k, count, mode, shown, still, stage, progress, onFocusChapter }: Props) {
  const s = project.showcase;
  const lines = nameLines(project.name, NAME_TRACKING);
  const pinned = mode === "pinned";
  const visible = shown || still;
  const [screen, photo] = s.shots;
  const closed = s.media === "right" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";

  const vars = {
    "--bg": s.theme.bg,
    "--ink": s.theme.ink,
    "--display": s.theme.display ?? s.theme.ink,
    "--accent": s.theme.accent,
    "--name-em-1": emWidth(project.name, NAME_TRACKING).toFixed(3),
    "--name-em": Math.max(...lines.map((l) => emWidth(l, NAME_TRACKING))).toFixed(3),
    "--name-cap": lines.length > 1 ? "12.5cqh" : "16.5cqh",
    "--big-em": emWidth(s.big.value, BIG_TRACKING).toFixed(3),
    zIndex: pinned ? k + 1 : undefined,
  } as React.CSSProperties;

  /** One transition rule for every part: still = instant, in = staggered, out = quick. */
  const timing = (delay: number, duration = 0.7) =>
    still ? { duration: 0 } : shown ? { duration, delay, ease: EASE_OUT_EXPO } : { duration: 0.22 };
  const rise = (delay: number) => ({
    initial: false as const,
    animate: visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    transition: timing(delay),
  });

  return (
    <article
      data-work-chapter
      aria-labelledby={`work-${project.id}`}
      className={`${css.chapter} ${pinned ? "" : css.stacked} ${s.media === "left" ? css.left : ""}`}
      style={{ ...vars, pointerEvents: pinned && !shown ? "none" : undefined }}
      onFocusCapture={onFocusChapter ? () => onFocusChapter(k) : undefined}
    >
      {pinned && progress && <Wipe project={project} k={k} progress={progress} stage={stage} />}

      <div className={css.layout}>
        <div className={css.head}>
          <p className={css.index}>
            {String(k + 1).padStart(2, "0")}
            <span>/ {String(count).padStart(2, "0")}</span>
          </p>
          <h3 id={`work-${project.id}`} className={css.name}>
            {lines.map((line, i) => (
              <span key={line} className={css.nameLine}>
                {i > 0 && " "}
                <motion.span
                  data-work-reveal
                  initial={false}
                  animate={{ y: visible ? "0%" : "115%" }}
                  transition={timing(i * 0.07, 0.95)}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h3>
          <motion.p data-work-reveal className={css.tagline} {...rise(0.15)}>
            {s.line}
          </motion.p>
          <motion.p data-work-reveal className={css.status} {...rise(0.22)}>
            <span className={css.dot} aria-hidden />
            <span>{s.status}</span>
          </motion.p>
        </div>

        <div className={css.media}>
          <Drift k={k} progress={pinned && !still ? progress : undefined} stage={stage}>
            <motion.div
              data-work-reveal
              className="absolute inset-0"
              initial={false}
              animate={{ clipPath: visible ? OPEN : closed }}
              transition={timing(0.1, 1)}
            >
              <Image
                src={screen.src}
                alt={screen.alt}
                width={screen.width}
                height={screen.height}
                sizes={screen.frame === "whole" ? "(min-width: 960px) 48vw, 95vw" : "(min-width: 960px) 82vw, 122vw"}
                className={`${css.shot} ${screen.frame === "whole" ? css.whole : ""}`}
              />
            </motion.div>
            {photo && (
              <motion.div
                data-work-reveal
                className="absolute inset-0"
                initial={false}
                animate={{ clipPath: visible ? "inset(-20% -20% -20% -20%)" : "inset(100% 0% 0% 0%)" }}
                transition={timing(0.32, 0.9)}
              >
                <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 960px) 19vw, 26vw" className={css.print} />
              </motion.div>
            )}
          </Drift>
        </div>

        <div className={css.proof}>
          <motion.p
            data-work-reveal
            className={css.big}
            initial={false}
            animate={{ opacity: visible ? 1 : 0 }}
            transition={still ? { duration: 0 } : { duration: shown ? 0.3 : 0.22 }}
          >
            <Odometer value={s.big.value} shown={shown} still={still} />
          </motion.p>
          <motion.p data-work-reveal className={css.caption} {...rise(0.35)}>
            {s.big.caption}
          </motion.p>
          {s.split && (
            <div className={css.split}>
              <div className={css.splitBar} aria-hidden>
                {s.split.map((part, i) => (
                  <motion.span
                    key={part.label}
                    data-work-reveal
                    style={{ width: `${part.share}%`, background: SPLIT_TINTS[i % SPLIT_TINTS.length](s.theme) }}
                    initial={false}
                    animate={{ scaleX: visible ? 1 : 0 }}
                    transition={timing(0.45 + i * 0.08, 0.8)}
                  />
                ))}
              </div>
              <motion.p data-work-reveal className={css.splitLabels} {...rise(0.55)}>
                {s.split.map((part) => (
                  <span key={part.label} style={{ width: `${part.share}%` }}>
                    {part.label} {part.value}
                  </span>
                ))}
              </motion.p>
            </div>
          )}
          <ul className={css.facts}>
            {s.facts.map((fact, i) => (
              <motion.li key={fact.label} data-work-reveal {...rise(0.5 + i * 0.06)}>
                <span className={css.factValue}>{fact.value}</span>
                <span className={css.factLabel}>{fact.label}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.div data-work-reveal className={css.foot} {...rise(0.62)}>
          <p className={css.role}>{s.role}</p>
          <div className={css.actions}>
            <Link href={`/work/${project.id}`} data-cursor="hover" className={css.cta}>
              {/* the visible label stays at the start of the accessible name (WCAG 2.5.3) */}
              <span className={css.long}>Read the case study</span>
              <span className={css.short}>Case study</span>
              <span className="sr-only"> for {project.name}</span>
              <span className={css.arrow} aria-hidden>
                →
              </span>
            </Link>
            {s.site && (
              <a href={s.site.href} target="_blank" rel="noopener noreferrer" data-cursor="hover" className={css.site}>
                {s.site.label} <span aria-hidden>↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </article>
  );
}

/** Bar tints, darkest last: display colour, a deeper shade of it, then the body ink. */
const SPLIT_TINTS: ((t: Project["showcase"]["theme"]) => string)[] = [
  (t) => t.display ?? t.ink,
  (t) => `color-mix(in srgb, ${t.display ?? t.ink} 72%, ${t.bg})`,
  (t) => t.ink,
];

function Wipe({ project, k, progress, stage }: { project: Project; k: number; progress: MotionValue<number>; stage: Stage }) {
  const wipe = useTransform(progress, (u) => clamp01((u - k) / WIPE));
  const { theme, wipe: kind } = project.showcase;
  const compact = stage.w > 0 && stage.w < 768;
  if (kind === "candles") return <Candles wipe={wipe} color={theme.bg} compact={compact} />;
  if (kind === "lid") return <Lid wipe={wipe} color={theme.bg} edge={theme.accent} />;
  return <Calendar wipe={wipe} color={theme.bg} stage={stage} />;
}

/** While a chapter holds, its product drifts up a little against the still type. */
function Drift({ k, progress, stage, children }: { k: number; progress?: MotionValue<number>; stage: Stage; children: React.ReactNode }) {
  if (!progress) return <div className={css.drift}>{children}</div>;
  return (
    <Drifting k={k} progress={progress} stage={stage}>
      {children}
    </Drifting>
  );
}

function Drifting({ k, progress, stage, children }: { k: number; progress: MotionValue<number>; stage: Stage; children: React.ReactNode }) {
  const amount = stage.h * 0.03;
  const y = useTransform(progress, [k, k + 1], [amount, -amount]);
  return (
    <motion.div className={css.drift} style={{ y }}>
      {children}
    </motion.div>
  );
}

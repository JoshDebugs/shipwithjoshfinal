"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValueEvent } from "framer-motion";
import type { Project } from "@/lib/data/projects";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { Chapter } from "./Chapter";
import { HIDE_AT, LAND_AT, SHOW_AT } from "./ease";
import { useStageProgress, type Stage } from "./useStageProgress";
import css from "./takeover.module.css";

/** Shorter than this (a phone turned sideways, a phone with its toolbars out), chapters stack. */
const MIN_STAGE_H = 600;

/** Stage heights of scroll per chapter: a little less on phones. */
const perChapter = (stage: Stage) => (stage.w > 0 && stage.w < 768 ? 0.85 : 1);

/** Before the stage is measured: the scroll container's height (100svh minus the frame). */
const STAGE_H = "var(--stage-h, calc(100svh - 20px))";

/**
 * Without JavaScript the stage can't hold or wipe, so show the chapters as plain
 * full-colour panels with every fact visible. The stage also drops its size containment,
 * or its height (and every height-based font size) would collapse to zero.
 */
const NO_SCRIPT = `<style>
[data-work-track]{height:auto!important}
[data-work-stage]{position:static!important;height:auto!important;overflow:visible!important;container-type:normal!important}
[data-work-nav]{display:none!important}
[data-work-chapter]{position:relative!important;inset:auto!important;min-height:100svh;background:var(--bg)!important;container-type:inline-size!important}
[data-work-wipe]{display:none!important}
[data-work-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}
[data-odo-col]{transform:translateY(var(--end))!important}
</style>`;

/** The chapter whose content shows at progress u, with hysteresis so the edge never flickers. */
function pickActive(u: number, previous: number, count: number) {
  let active = -1;
  for (let k = 0; k < count; k++) {
    if (u >= k + (k <= previous ? HIDE_AT : SHOW_AT)) active = k;
  }
  return active;
}

/**
 * The Work takeover. When the stage reaches the top it holds still, and scrolling hands
 * the whole screen to each startup in turn, in its own brand colours. Reduced motion,
 * short screens and no JavaScript get the same chapters as stacked panels.
 */
export function Takeover({ projects }: { projects: Project[] }) {
  const count = projects.length;
  const reduced = usePrefersReducedMotion();
  const { trackRef, stage, progress, scrollToProgress } = useStageProgress(count, perChapter);
  const mode = reduced || (stage.h > 0 && stage.h < MIN_STAGE_H) ? "stacked" : "pinned";

  const [active, setActive] = useState(-1);
  const activeRef = useRef(active);
  // The stage nav steps out while the next brand wipes in, and comes back in its ink.
  const [navShown, setNavShown] = useState(false);
  useMotionValueEvent(progress, "change", (u) => {
    const next = pickActive(u, activeRef.current, count);
    activeRef.current = next;
    setActive(next);
    setNavShown(next >= 0 && u <= next + 1);
  });

  const jump = useCallback((k: number, immediate = false) => scrollToProgress(k + LAND_AT, immediate), [scrollToProgress]);

  // Tabbing into a chapter that isn't on screen brings it in at once, so focus is never hidden.
  const onFocusChapter = useCallback(
    (k: number) => {
      if (k !== activeRef.current) jump(k, true);
    },
    [jump],
  );

  // Deep links (/#lazybull, /#frags-n-flavs, /#starscale) land on their chapter; each case
  // study's "back to work" uses them.
  useEffect(() => {
    if (mode !== "pinned" || !stage.h) return;
    const go = () => {
      const k = projects.findIndex((p) => `#${p.id}` === window.location.hash);
      if (k >= 0) jump(k, true);
    };
    // after the page (and Lenis) settle on their own first scroll
    const t = setTimeout(go, 120);
    window.addEventListener("hashchange", go);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", go);
    };
  }, [jump, mode, projects, stage.h]);

  const stageVar = { "--stage-h": stage.h ? `${stage.h}px` : undefined } as React.CSSProperties;

  if (mode === "stacked") {
    return (
      <div data-work-track className="-mx-3 md:-mx-4" style={stageVar}>
        {projects.map((project, k) => (
          <div key={project.id} id={project.id}>
            <Chapter project={project} k={k} count={count} mode="stacked" shown still stage={stage} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      data-work-track
      className="relative -mx-3 md:-mx-4"
      style={{ ...stageVar, height: `calc(${STAGE_H} * ${1 + count * perChapter(stage)})` }}
    >
      <div data-work-stage className="sticky top-0 overflow-hidden bg-bg" style={{ height: STAGE_H, containerType: "size" }}>
        <StageNav projects={projects} current={Math.max(0, active)} shown={navShown} onJump={jump} />
        {projects.map((project, k) => (
          <Chapter
            key={project.id}
            project={project}
            k={k}
            count={count}
            mode="pinned"
            shown={active >= k}
            still={false}
            stage={stage}
            progress={progress}
            onFocusChapter={onFocusChapter}
          />
        ))}
      </div>
      <noscript dangerouslySetInnerHTML={{ __html: NO_SCRIPT }} />
    </div>
  );
}

/**
 * "01 / 03" and the three names, in the current chapter's ink. It's first in the tab order
 * and fades out while the next brand wipes in. Below 1100px the names give way to three
 * short bars, so nothing collides with the floating nav pill.
 */
function StageNav({ projects, current, shown, onJump }: { projects: Project[]; current: number; shown: boolean; onJump: (k: number) => void }) {
  const theme = projects[current].showcase.theme;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <nav
      data-work-nav
      aria-label="Startups"
      className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-[5.3cqw] pt-[2.7cqh] transition-opacity duration-300 @min-[1100px]:px-[3.4cqw]"
      style={{ color: theme.ink, opacity: shown ? 1 : 0, visibility: shown ? undefined : "hidden" }}
    >
      <p className="text-[13px] font-bold tabular @min-[768px]:text-[14px]" aria-hidden>
        {pad(current + 1)}
        <span className="ml-1 opacity-70">/ {pad(projects.length)}</span>
      </p>
      <ul className="hidden items-center gap-5 text-[14px] font-bold tracking-[-0.01em] @min-[1100px]:flex">
        {projects.map((project, k) => (
          <li key={project.id}>
            <button
              type="button"
              data-cursor="hover"
              onClick={() => onJump(k)}
              aria-current={k === current ? "step" : undefined}
              className={`${css.navButton} ${k === current ? css.navCurrent : ""}`}
              style={{ opacity: k === current ? 1 : 0.7, color: k === current ? theme.display ?? theme.ink : undefined }}
            >
              {project.name}
            </button>
          </li>
        ))}
      </ul>
      <ul className="flex items-center @min-[1100px]:hidden">
        {projects.map((project, k) => (
          <li key={project.id}>
            <button
              type="button"
              data-cursor="hover"
              onClick={() => onJump(k)}
              aria-current={k === current ? "step" : undefined}
              aria-label={project.name}
              // a 44px target around a 22px bar
              className={`${css.navButton} flex h-11 w-11 items-center justify-center`}
              style={{ opacity: k === current ? 1 : 0.5 }}
            >
              <span className="block h-[4px] w-[22px] bg-current" />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

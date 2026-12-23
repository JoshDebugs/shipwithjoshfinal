"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { useMotionValueEvent } from "framer-motion";
import { projects, type Project } from "@/lib/data/projects";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { useIntroRevealed } from "@/lib/intro";
import { hasGraphicsChip } from "@/lib/webgl";
import { FACES } from "./billboard/faces";
import { current } from "./billboard/timeline";
import type { Shape } from "./billboard/kit";
import { useStageProgress } from "./useStageProgress";

const Scene = dynamic(() => import("./billboard/Scene"), { ssr: false });

/** The startups on the board, in the order it turns to them. */
const STARTUPS = FACES.map(({ id }) => {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`faces.ts puts "${id}" on the billboard, but lib/data/projects.ts has no such project.`);
  return project;
});

/** Stage heights of scroll per startup: enough to turn the board, then hold on it. */
const PER_STARTUP = 1.1;
/** Before the stage is measured: the scroll container's height (100svh minus the frame). */
const STAGE_H = "var(--stage-h, calc(100svh - 20px))";
/** Where a jump lands in a startup's stretch of scroll: the number out, the prop settled. */
const LAND_AT = 0.68;
/** How long the hero's entrance takes, in ms: the 3D loads after it, not under it. */
const ENTRANCE = 1500;
/** Fresh canvases tried after the GPU drops one, before settling for the still boards. */
const MAX_REBUILDS = 2;

/** A chunk or poster that won't load must not take the page down with it. */
class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Three startups on a three-sided billboard at night. Scrolling turns it. */
export function Billboard() {
  const reduced = usePrefersReducedMotion();
  const [works, setWorks] = useState(true);
  const [rebuilds, setRebuilds] = useState(0);
  useEffect(() => setWorks(hasGraphicsChip()), []);
  /** The turning board, or else the still ones. */
  const live = works && !reduced && rebuilds <= MAX_REBUILDS;

  const { trackRef, stage, progress, scrollToProgress } = useStageProgress(STARTUPS.length, PER_STARTUP, live);
  const shape: Shape = stage.w > 0 && stage.w / stage.h < 0.95 ? "port" : "land";

  // Load the 3D a screen and a half early, once the intro and the hero's entrance have played
  // or the visitor starts scrolling; draw it only while it's on screen.
  const revealed = useIntroRevealed();
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = trackRef.current, root = document.getElementById("scroll-container");
    if (!live || !revealed || !el || !root) return;
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { root, rootMargin: "150% 0px" });
    const run = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { root, rootMargin: "5% 0px" });
    const start = () => load.observe(el);
    // someone who arrived by a startup's address isn't looking at the hero
    const wait = window.setTimeout(start, root.scrollTop > 0 ? 0 : ENTRANCE);
    root.addEventListener("scroll", start, { once: true, passive: true });
    run.observe(el);
    return () => (clearTimeout(wait), root.removeEventListener("scroll", start), load.disconnect(), run.disconnect());
  }, [trackRef, live, revealed]);

  const [now, setNow] = useState(0);
  const [lit, setLit] = useState(false);
  useMotionValueEvent(progress, "change", (u) => {
    setNow(current(u));
    setLit(u > -0.12);
  });
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onLost = useCallback(() => window.setTimeout(() => setRebuilds((n) => n + 1), 150), []);
  const onFail = useCallback(() => setWorks(false), []);

  const pointer = useRef({ x: 0, y: 0 });
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 };
  };

  const show = (k: number) => {
    if (live) scrollToProgress(k + LAND_AT);
    else document.getElementById(STARTUPS[k].id)?.scrollIntoView();
  };
  // Every startup has an address (/#lazybull), which its case study's "back to work" uses. Go there
  // on arrival and when the address changes, and only then: it stays in the bar while they read on.
  const visit = useRef(() => {});
  visit.current = () => {
    const k = STARTUPS.findIndex((p) => `#${p.id}` === window.location.hash);
    if (k < 0) return;
    show(k);
    // from "back to work" the next Tab goes on from here. Not on a first visit: nobody has pressed
    // anything yet, and Chrome would draw a focus ring for everyone
    if (live && navigator.userActivation?.hasBeenActive) links.current[k]?.focus({ preventScroll: true });
  };
  const laidOut = !live || stage.h > 0;
  useEffect(() => {
    if (!laidOut) return;
    const go = () => visit.current();
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [laidOut]);
  // if the board gives way to the still ones under the reader, stay with the startup it was showing
  const wasLive = useRef(live);
  useLayoutEffect(() => {
    if (wasLive.current && !live && inView && lit) show(now);
    wasLive.current = live;
  }, [live]); // eslint-disable-line react-hooks/exhaustive-deps

  // The links lie on top of each other and only the shown one can be seen. Tabbing to one turns
  // the board to it, and when the board turns, focus goes along: Enter always opens what's shown.
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const following = useRef(false), away = useRef(false);
  // still the page's active element, so it's the whole window that lost focus
  const onBlur = (e: FocusEvent) => void (away.current = document.activeElement === e.currentTarget);
  const onFocus = (e: FocusEvent, k: number) => {
    // back from another tab or app: the browser focuses the link again, wherever they've read on to
    if (away.current) return void (away.current = false);
    // a mouse press focuses the link too, and mustn't move the page under the pointer
    if (following.current || !e.currentTarget.matches(":focus-visible")) return;
    if (Math.abs(progress.get() - (k + LAND_AT)) > 0.2) show(k);
  };
  useEffect(() => {
    const k = links.current.findIndex((a) => a === document.activeElement);
    if (k < 0 || k === now) return;
    following.current = true;
    links.current[now]?.focus({ preventScroll: true });
    following.current = false;
  }, [now]);

  if (!live) return <Still />;

  const track = { "--stage-h": stage.h ? `${stage.h}px` : undefined, height: `calc(${STAGE_H} * ${1 + STARTUPS.length * PER_STARTUP})` } as CSSProperties;
  return (
    <>
      {/* without JavaScript nothing can turn: show the three boards instead */}
      <noscript>
        <style>{"[data-work-track]{display:none}"}</style>
        <Still />
      </noscript>
      {/* past the page's own padding, right up to the frame */}
      <div ref={trackRef} data-work-track className="relative -mx-3 md:-mx-4" style={track}>
        <div data-work-stage onPointerMove={onPointerMove} onPointerLeave={() => void (pointer.current = { x: 0, y: 0 })} className="sticky top-0 overflow-hidden bg-bg" style={{ height: STAGE_H }}>
          {/* the wall behind picks up a little of the light, like the projector room on /life */}
          <div
            aria-hidden
            className="absolute inset-0 transition-opacity duration-700 [--x:50%] md:short:[--x:66%]"
            style={{ opacity: lit ? 1 : 0, background: "radial-gradient(58% 46% at var(--x) 46%, rgba(244,240,230,0.13), rgba(244,240,230,0) 100%)" }}
          />
          <div data-work-canvas className="absolute inset-0 transition-opacity duration-700 md:short:translate-x-[16%]" style={{ opacity: ready ? 1 : 0 }}>
            {near && stage.h > 0 && (
              <SceneBoundary onFail={onFail}>
                <Scene key={rebuilds} progress={progress} shape={shape} stage={stage} running={inView} pointer={pointer} onReady={onReady} onLost={onLost} />
              </SceneBoundary>
            )}
          </div>
          {/* the posts fade into the dark, so nothing is cut off square as the stage scrolls away */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[15%] bg-gradient-to-t from-bg to-transparent md:h-[8%]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="riso-grain" style={{ opacity: 0.1 }} />
          </div>

          <ul>
            {STARTUPS.map((p, k) => {
              const shown = lit && k === now;
              return (
                <li key={p.id} className="contents">
                  <Words project={p} />
                  {/* above the phone nav, and beside the board on a phone held sideways; Rig in Scene.tsx leaves the room */}
                  <Link
                    ref={(a) => void (links.current[k] = a)}
                    href={`/work/${p.id}`}
                    data-cursor="hover"
                    onClick={() => stayAt(p.id)}
                    onFocus={(e) => onFocus(e, k)}
                    onBlur={onBlur}
                    className="absolute bottom-[96px] left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#F4F0E6] px-5 py-2.5 text-[min(15px,4.1vw)] font-bold tracking-[-0.01em] text-[#0b0b0b] transition-[opacity,transform] duration-300 hover:scale-[1.03] md:bottom-3.5 short:bottom-[60px] short:px-4 short:py-2 short:text-[13px] md:short:bottom-3.5 md:short:left-4 md:short:translate-x-0"
                    style={{ opacity: shown ? 1 : 0, pointerEvents: shown ? "auto" : "none" }}
                  >
                    Read the {p.name} case study <span aria-hidden>→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}

/** Puts the startup's address in the bar before its case study opens, so the browser's Back returns to it. */
const stayAt = (id: string) => window.history.replaceState(null, "", `#${id}`);

/** What each board says, for screen readers and search: the board itself is a picture. */
function Words({ project: { name, poster } }: { project: Project }) {
  return (
    <>
      <h3 className="sr-only">{name}</h3>
      <p className="sr-only">
        {poster.line} {poster.number.replace("~", "About ")} {poster.caption}.
      </p>
    </>
  );
}

/** Reduced motion, no graphics chip or no JavaScript: the same three boards, standing still. */
function Still() {
  return (
    <ul className="space-y-14 pb-16 md:space-y-20">
      {STARTUPS.map((p) => (
        <li key={p.id} id={p.id} className="scroll-mt-6 text-center md:scroll-mt-16">
          <Words project={p} />
          <picture>
            <source media="(max-width: 640px)" srcSet={`/assets/work/billboard/still-${p.id}-port.webp`} width={925} height={1275} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/assets/work/billboard/still-${p.id}-land.webp`} alt="" width={1875} height={1020} loading="lazy" className="mx-auto h-auto max-h-[78svh] w-full object-contain [mask-image:linear-gradient(to_top,transparent,#000_9%)]" />
          </picture>
          <Link
            href={`/work/${p.id}`}
            data-cursor="hover"
            onClick={() => stayAt(p.id)}
            className="mt-2 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#F4F0E6] px-5 py-3 text-[min(15px,4.1vw)] font-bold tracking-[-0.01em] text-[#0b0b0b]"
          >
            Read the {p.name} case study <span aria-hidden>→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

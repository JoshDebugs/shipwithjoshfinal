"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMotionValue } from "framer-motion";
import { useLenis } from "lenis/react";

export type Stage = { w: number; h: number };

/**
 * Scroll progress through the held stage, as a MotionValue: chapter k owns [k, k + 1], and
 * values from -1 to 0 are the stage scrolling into place.
 *
 * The site scrolls inside #scroll-container (Lenis in non-root mode), so window scroll APIs
 * never tick here; this reads the track's position against the container on every Lenis
 * scroll, and once on mount and after every resize, when Lenis has nothing to report.
 *
 * `perChapter` is how many stage heights of scroll each chapter gets, and `mounted` whether
 * the track is on the page at all.
 */
export function useStageProgress(count: number, perChapter: number, mounted: boolean) {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const [stage, setStage] = useState<Stage>({ w: 0, h: 0 });
  const progress = useMotionValue(0);
  /** The progress before it's held at the section's two ends. */
  const exact = useRef(-Infinity);
  /** Where the reader was when the window changed size, until the track has its new length. */
  const held = useRef<number | null>(null);
  const lenis = useLenis();

  useEffect(() => {
    const container = document.getElementById("scroll-container");
    containerRef.current = container;
    if (!container) return;
    let last: Stage = { w: 0, h: 0 };
    const read = () => {
      const now = { w: container.clientWidth, h: container.clientHeight };
      if (now.w === last.w && now.h === last.h) return;
      if (last.h) held.current ??= exact.current;
      last = now;
      setStage(now);
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  /** Pinned scroll length in px. */
  const distance = stage.h * perChapter * count;

  const measure = useCallback(() => {
    const track = trackRef.current;
    const container = containerRef.current;
    if (!track || !container || !distance || held.current !== null) return;
    // the window has a new size and the track still its old length: wait for the next render
    if (container.clientWidth !== stage.w || container.clientHeight !== stage.h) return;
    const scrolled = container.getBoundingClientRect().top - track.getBoundingClientRect().top;
    exact.current = (scrolled / distance) * count;
    // below 0 the stage is still scrolling into place; -1 is a full chapter away
    progress.set(Math.min(Math.max(exact.current, -1), count));
  }, [count, distance, stage, progress]);

  /** Go straight to a point of the stage, e.g. k + 0.68 for "chapter k, settled". */
  const scrollToProgress = useCallback(
    (u: number) => {
      const track = trackRef.current;
      const container = containerRef.current;
      if (!track || !container || !distance) return;
      const trackTop = track.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
      const target = trackTop + (u / count) * distance;
      if (lenis) {
        // Lenis hears about a new page or window size a moment late, and stops at the old end until then
        lenis.resize();
        lenis.scrollTo(target, { immediate: true });
      } else container.scrollTop = target;
      // on a first visit nothing listens to Lenis yet, so don't count on its scroll event
      measure();
    },
    [count, distance, lenis, measure],
  );

  useLenis(measure, [measure]);
  // On a new size (a resized window, a turned phone) the same startup stays on the stage, for
  // as long as any of the stage is on screen: it arrives and leaves over one stage height.
  useLayoutEffect(() => {
    const u = held.current, screen = 1 / perChapter;
    if (mounted && u !== null && u > -screen && u < count + screen) scrollToProgress(u);
    held.current = null;
    measure();
  }, [stage, mounted, count, perChapter, scrollToProgress, measure]);

  return { trackRef, stage, progress, scrollToProgress };
}

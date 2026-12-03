"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue } from "framer-motion";
import { useLenis } from "lenis/react";

export type Stage = { w: number; h: number };

/**
 * Scroll progress through the takeover, as a MotionValue from 0 to `count`: chapter k
 * owns [k, k + 1]. The site scrolls inside #scroll-container (Lenis in non-root mode), so
 * window scroll APIs never tick here; this reads the track's position against the
 * container on every Lenis scroll, on mount and on resize. Lenis is idle while the intro
 * plays and doesn't fire on resize, hence the extra measures.
 *
 * `perChapter` (stable, module-level) says how many stage heights of scroll each chapter gets.
 */
export function useStageProgress(count: number, perChapter: (stage: Stage) => number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const [stage, setStage] = useState<Stage>({ w: 0, h: 0 });
  const progress = useMotionValue(0);
  const lenis = useLenis();

  useEffect(() => {
    const container = document.getElementById("scroll-container");
    containerRef.current = container;
    if (!container) return;
    const read = () => setStage({ w: container.clientWidth, h: container.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  /** Pinned scroll length in px. */
  const distance = stage.h * perChapter(stage) * count;

  const measure = useCallback(() => {
    const track = trackRef.current;
    const container = containerRef.current;
    if (!track || !container || !distance) return;
    const scrolled = container.getBoundingClientRect().top - track.getBoundingClientRect().top;
    progress.set(Math.min(Math.max(scrolled / distance, 0), 1) * count);
  }, [count, distance, progress]);

  useLenis(measure, [measure]);
  useEffect(() => {
    measure();
  }, [measure]);

  /**
   * Go to a point of the takeover, e.g. k + 0.32 for "chapter k, fully in". Glides, or
   * jumps when `immediate` (keyboard focus and deep links shouldn't wait on an animation).
   */
  const scrollToProgress = useCallback(
    (u: number, immediate = false) => {
      const track = trackRef.current;
      const container = containerRef.current;
      if (!track || !container || !distance) return false;
      const trackTop = track.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
      const target = trackTop + (u / count) * distance;
      if (lenis) lenis.scrollTo(target, immediate ? { immediate: true } : { duration: 1.1 });
      else container.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
      return true;
    },
    [count, distance, lenis],
  );

  return { trackRef, stage, progress, scrollToProgress };
}

import { useEffect, useState } from "react";

/**
 * The site-wide intro overlay (components/layout/IntroAnimation.tsx) plays on
 * the first document load of a session, whatever the route. It is skipped with
 * prefers-reduced-motion, on later loads in the same session, and on any
 * tap / key / scroll while it plays. It marks <html>:
 *
 * - `intro-reveal` (+ the `intro:reveal` event) once the overlay has opened,
 *   or straight away when it is skipped: entrances staged for the reveal start
 *   from this, so nothing waits on an overlay that isn't there;
 * - `intro-done` once it has gone completely.
 *
 * On the server both are false, which matches a first load (the overlay is
 * up), so the first client render agrees with the server render.
 */
export const INTRO_REVEAL_EVENT = "intro:reveal";

const has = (cls: string) => typeof document !== "undefined" && document.documentElement.classList.contains(cls);

/** True once the overlay has gone (or never played). On a page reached by navigation, always true. */
export function introDone(): boolean {
  return has("intro-done");
}

/** True once the overlay has opened (or was skipped). */
export function introRevealed(): boolean {
  return has("intro-reveal");
}

/** Mark the overlay as open (idempotent). */
export function markIntroRevealed() {
  if (introRevealed()) return;
  document.documentElement.classList.add("intro-reveal");
  window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
}

/**
 * Something else covers the screen while the page under it changes (the fall into /life,
 * components/home/life-link/hole.ts): the new page's entrance waits for the next
 * `markIntroRevealed()`, as it does under the intro.
 */
export function holdReveal() {
  document.documentElement.classList.remove("intro-reveal");
}

/** Re-renders when the overlay opens. False during a first load's hydration, true on later navigations. */
export function useIntroRevealed(): boolean {
  const [revealed, setRevealed] = useState(introRevealed);
  useEffect(() => {
    if (revealed) return;
    const on = () => setRevealed(true);
    window.addEventListener(INTRO_REVEAL_EVENT, on);
    // it may have opened between this render and the listener
    if (introRevealed()) on();
    return () => window.removeEventListener(INTRO_REVEAL_EVENT, on);
  }, [revealed]);
  return revealed;
}

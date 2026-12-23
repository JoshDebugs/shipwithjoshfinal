import { holdReveal, markIntroRevealed } from "@/lib/intro";
import { ONE_ROW, setLetters } from "./letters";
import { makeScene, type View } from "./scene";

/** How wide the hole is, in em: at rest, on a breath now and then, and open to a pointer. */
const REST = 0.72, BREATH = 1.12, OPEN = 1.6, OPEN_TWO_ROWS = 1.3;
/** Seconds each thing stays up, and while someone's pointing. */
const STAY = 2.1, STAY_POINTED = 1.05;
/** Seconds until the first breath, from one to the next, and how long one is held. */
const BREATH_FIRST = 2, BREATH_EVERY = 5, BREATH_HELD = 1.5;
/** Seconds from the click until it's dark, and the share of them the hole takes to outgrow the screen. */
const FALL = 1, OUTGROWN = 0.66;
/** Seconds in the dark before things start to fall past, if /life isn't there yet, and before it's loaded like any other link. */
const RAIN_AFTER = 0.3, GIVE_UP = 12;
/** Milliseconds the dark takes to lift off /life. */
const LIFT = 260;
/** Things stand out over the rim. How far the canvas reaches to fit them, and how far out they can be pointed at, in radii of the hole. */
const REACH = 2.1, TOUCH = 1.45;
/** The most pixels to draw in a frame. */
const PIXELS = 5e6;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const sharpness = (w: number, h: number) => Math.min(window.devicePixelRatio, Math.sqrt(PIXELS / (w * h)));

type Spring = { v: number; to: number; speed: number };
const spring = (v = 0): Spring => ({ v, to: v, speed: 0 });
/** Moves a spring on by `dt` seconds, in steps too small for a late frame to throw it. */
function step(s: Spring, stiffness: number, damping: number, dt: number) {
  const n = Math.ceil(dt * 240), h = dt / n;
  for (let i = 0; i < n; i++) {
    s.speed += ((s.to - s.v) * stiffness - s.speed * damping) * h;
    s.v += s.speed * h;
  }
}

type Line = {
  link: HTMLAnchorElement;
  letters: HTMLElement[];
  /** A disc over the hole and what stands out of it, for the pointer to find above and below the line. */
  rim: HTMLElement;
  /** What's over and under the line on the page: the hole pushes it all away as it outgrows the line. */
  above: HTMLElement[];
  below: HTMLElement[];
  /** For prefers-reduced-motion: one thing in the o, and nothing moves. */
  still: boolean;
  stopScroll: () => void;
  startScroll: () => void;
  /** Opens /life. */
  go: () => void;
};

/**
 * Turns the o of "checkout my life" into a hole in the page with things from /life coming up out
 * of it. It opens to a pointer, and a click falls through it into /life.
 */
export async function openHole({ link, letters, rim, above, below, still, stopScroll, startScroll, go }: Line) {
  const type = await setLetters(letters);
  const scene = makeScene(), { canvas } = scene;
  try {
    await scene.build();
  } catch (e) {
    scene.dispose();
    throw e;
  }

  const oneRow = window.matchMedia(ONE_ROW), scroller = document.getElementById("scroll-container");
  const hole = spring(), lookX = spring(), lookY = spring();
  const view: View = { x: 0, y: 0, r: 0, look: { x: 0, y: 0 }, open: 0, fall: 0 };
  /** From the middle of the canvas to its edge, and how many of its pixels go in one of the page's. */
  let half = 0, ratio = 1;
  /** The hole's middle, in the link. */
  let at = { x: 0, y: 0 };
  /** From the top of the link up to the neighbours above, and down to the ones below. */
  let roomAbove = 0, roomBelow = 0;
  const widest = () => (oneRow.matches ? OPEN : OPEN_TWO_ROWS);

  const shove = (els: HTMLElement[], by: number) => els.forEach((el) => (el.style.transform = by ? `translateY(${by}px)` : ""));
  /** Moves the letters and the neighbours to where they go around the hole as it is now. */
  const arrange = () => {
    const { bottom, ...middle } = type.place(Math.max(type.o, hole.v)), r = (hole.v / 2) * type.em, gap = 0.035 * type.em;
    at = middle;
    shove(above, Math.min(0, at.y - r - gap + roomAbove));
    shove(below, Math.max(0, Math.max(bottom, at.y + r) + gap - roomBelow));
    rim.style.transform = `translate(${at.x}px,${at.y}px) scale(${r * TOUCH})`;
    view.r = Math.max(r, 0.01);
    view.open = clamp((hole.v - REST) / (widest() - REST), 0, 1);
  };
  const draw = (dt: number) => {
    arrange();
    // on whole pixels, or the browser would blur it
    const snap = (v: number) => Math.round((v - half) * ratio) / ratio;
    const left = snap(at.x), top = snap(at.y);
    canvas.style.transform = `translate(${left}px,${top}px)`;
    view.x = at.x - left;
    view.y = at.y - top;
    view.look.x = lookX.v;
    view.look.y = lookY.v;
    scene.draw(view, dt);
  };
  const measure = () => {
    type.measure(link.clientWidth, oneRow.matches, REST);
    half = Math.ceil((REACH * widest() * type.em) / 2);
    ratio = sharpness(half * 2, half * 2);
    scene.size(half * 2, half * 2, ratio);
    shove([...above, ...below], 0);
    const { top } = link.getBoundingClientRect();
    roomAbove = top - Math.max(...above.map((el) => el.getBoundingClientRect().bottom));
    roomBelow = Math.min(...below.map((el) => el.getBoundingClientRect().top)) - top;
  };

  const listeners = new AbortController(), { signal } = listeners;
  let frame = 0, last = 0, seen = false, pointed = false, stay = 0, breath = -BREATH_FIRST, falling = false, closed = false;

  const live = (now: number) => {
    frame = requestAnimationFrame(live);
    const dt = clamp((now - last) / 1000, 0.001, 1 / 30);
    last = now;
    stay += dt;
    if (stay > (pointed ? STAY_POINTED : STAY)) {
      stay = 0;
      scene.next();
    }
    breath = pointed ? -BREATH_FIRST : breath + dt;
    if (breath > BREATH_HELD) breath = BREATH_HELD - BREATH_EVERY;
    hole.to = pointed ? widest() : breath > 0 ? BREATH : REST;
    if (pointed) step(hole, 300, 22, dt);
    else if (hole.v > BREATH + 0.02) step(hole, 190, 21, dt);
    else step(hole, 70, 12.5, dt);
    step(lookX, 120, 18, dt);
    step(lookY, 120, 18, dt);
    draw(dt);
  };
  const run = () => {
    if (falling) return; // that has a loop of its own, and it outlives this page
    cancelAnimationFrame(frame);
    if (still || !seen) return;
    last = performance.now();
    frame = requestAnimationFrame(live);
  };

  const lefts = () => letters.map((el) => el.getBoundingClientRect().x);
  let plain = still ? null : lefts();
  link.dataset.open = "";
  // things stand out over the letters, and the pointer goes straight through to the link
  canvas.style.cssText = "position:absolute;left:0;top:0;pointer-events:none";
  link.append(canvas);
  if (still) hole.v = hole.to = REST;
  const resized = new ResizeObserver(() => {
    if (falling) return;
    measure();
    draw(still ? 2 : 0);
    if (!plain) return;
    // the first time, the letters glide over from where the plain line had them
    const from = plain, to = lefts();
    plain = null;
    letters.forEach((el, i) => el.animate({ translate: [`${from[i] - to[i]}px`, "0px"] }, { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }));
  });
  resized.observe(link);
  // the last entry is how things are now: a busy page gets several at once
  const inView = new IntersectionObserver((entries) => ((seen = entries.at(-1)!.isIntersecting), run()), { root: scroller, threshold: 0.35 });
  inView.observe(link);

  const point = (on: boolean) => {
    if (on && !pointed) stay = Math.min(stay, STAY_POINTED - 0.45);
    pointed = on;
  };
  window.addEventListener("pointermove", (e) => {
    if (!seen || falling || e.pointerType === "touch") return;
    const box = link.getBoundingClientRect();
    lookX.to = clamp((e.clientX - box.x - at.x) / (window.innerWidth * 0.32), -1, 1);
    lookY.to = clamp((box.y + at.y - e.clientY) / (window.innerHeight * 0.32), -1, 1);
  }, { signal, passive: true });
  link.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && point(true), { signal });
  link.addEventListener("pointerleave", () => point(false), { signal });
  link.addEventListener("focus", () => link.matches(":focus-visible") && point(true), { signal });
  link.addEventListener("blur", () => point(false), { signal });
  // they may have been there before the hole was
  point(link.matches(":focus-visible") || (link.matches(":hover") && window.matchMedia("(hover: hover)").matches));

  /** Back to the plain line it was, and a link like any other. */
  const close = () => {
    if (closed) return;
    closed = true;
    listeners.abort();
    resized.disconnect();
    inView.disconnect();
    cancelAnimationFrame(frame);
    canvas.remove();
    scene.dispose();
    delete link.dataset.open;
    [...letters, rim].forEach((el) => el.removeAttribute("style"));
    shove([...above, ...below], 0);
  };
  // the graphics chip let go
  canvas.addEventListener("webglcontextlost", () => falling || close(), { signal });

  return {
    /** Falls through the hole into /life. False if it can't: then it's a link like any other. */
    fall() {
      if (still || closed || falling) return falling;
      falling = true;
      cancelAnimationFrame(frame);
      stopScroll();
      const section = link.closest("section")!, box = link.getBoundingClientRect(), w = window.innerWidth, h = window.innerHeight;
      const x = box.x + at.x, y = box.y + at.y, from = Math.max(view.r, 1);
      // well past every corner of the screen
      const to = Math.hypot(Math.max(x, w - x) + type.em, Math.max(y, h - y));

      // off the page, so nothing clips it and it can stay up while the page changes under it
      const cover = document.createElement("div");
      cover.style.cssText = "position:fixed;inset:0;z-index:9000;overflow:hidden";
      canvas.style.transform = "";
      cover.append(canvas);
      document.body.append(cover);
      scene.size(w, h, sharpness(w, h));

      let sent = false, gaveUp = false, lifting = false, painted = 0, rained = -RAIN_AFTER, until = Infinity;
      // whatever goes wrong from here, nobody is left in the dark
      const rescue = window.setTimeout(() => {
        gaveUp = true;
        window.location.assign(link.href);
      }, (FALL + GIVE_UP) * 1000);
      const wake = () => {
        clearTimeout(rescue);
        markIntroRevealed();
        startScroll();
      };
      const finish = () => {
        cover.remove();
        section.style.transform = "";
        close();
        falling = false;
      };
      const lift = async () => {
        wake();
        await cover.animate({ opacity: [1, 0] }, { duration: LIFT, easing: "ease-out", fill: "forwards" }).finished;
        finish();
      };
      // a normal page load ends it instead (no connection, a new version of the site, the rescue)?
      // Then Back brings this page back exactly as it was left: tidy, not dark
      window.addEventListener("pagehide", () => {
        wake();
        finish();
      }, { signal });

      const start = performance.now();
      last = start;
      const sink = (now: number) => {
        frame = requestAnimationFrame(sink);
        const dt = clamp((now - last) / 1000, 0.001, 1 / 30), t = Math.max(0, now - start) / 1000 / FALL;
        last = now;
        if (t < 1) {
          const p = Math.min(1, t / OUTGROWN), slid = p * p * (3 - 2 * p);
          view.r = from * (to / from) ** (p * (1.5 - 0.5 * p));
          hole.v = (2 * view.r) / type.em;
          if (p < 1) arrange();
          // the page slides until the hole is in the middle of the screen: the thing goes down there, and /life's title comes up there
          const dx = (w / 2 - box.x - at.x) * slid, dy = (h / 2 - box.y - at.y) * slid;
          section.style.transform = `translate(${dx}px,${dy}px)`;
          view.x = box.x + at.x + dx;
          view.y = box.y + at.y + dy;
          view.fall = t;
          return scene.draw(view, dt);
        }
        if (!sent) {
          sent = true;
          cover.style.background = "var(--color-bg)";
          // unless they've gone somewhere else in the meantime
          if (link.isConnected) {
            holdReveal();
            go();
          }
        }
        // the line leaves the document with its page: that's /life arriving. Nothing new comes down then, and what's on its way hurries
        const there = !link.isConnected;
        if (there) until = Math.min(until, rained);
        rained += there ? dt * 4 : dt;
        const raining = scene.rain(view, rained, until);
        // a few frames for it to paint, and up goes the dark
        if (!there || ++painted < 3 || raining || gaveUp || lifting) return;
        lifting = true;
        lift();
      };
      sink(start);
      return true;
    },
    /** For when the page goes. If it goes because of the fall, that finishes by itself. */
    close: () => falling || close(),
  };
}

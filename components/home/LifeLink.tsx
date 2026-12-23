"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { hasGraphicsChip } from "@/lib/webgl";

type Hole = Awaited<ReturnType<typeof import("./life-link/hole").openHole>>;

/**
 * The last line of the home page, and the way into /life. Its o turns into a hole with things from
 * over there coming up out of it; click, and you fall in. Until that has loaded, and wherever it
 * can't run, it's a big plain link.
 */
export function LifeLink() {
  const router = useRouter(), lenis = useLenis(), reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null), link = useRef<HTMLAnchorElement>(null), rim = useRef<HTMLSpanElement>(null), hole = useRef<Hole>(null);
  const scroll = useRef(lenis);
  scroll.current = lenis;

  useEffect(() => {
    const box = root.current, el = link.current, scroller = document.getElementById("scroll-container");
    if (!box || !el || !scroller || !hasGraphicsChip()) return;
    let gone = false;
    const near = new IntersectionObserver(
      async (entries) => {
        // the last one is how things are now: a busy page gets several at once
        if (!entries.at(-1)!.isIntersecting) return;
        near.disconnect();
        try {
          const { openHole } = await import("./life-link/hole");
          if (gone) return;
          const section = [...box.parentElement!.children] as HTMLElement[], here = section.indexOf(box);
          const opened = await openHole({
            link: el,
            letters: [...el.querySelectorAll<HTMLElement>("[data-letter]")],
            rim: rim.current!,
            above: section.slice(0, here),
            below: section.slice(here + 1),
            still: reduced,
            stopScroll: () => scroll.current?.stop(),
            startScroll: () => scroll.current?.start(),
            go: () => router.push("/life"),
          });
          if (gone) opened.close();
          else hole.current = opened;
        } catch {} // it stays the plain link it is
      },
      { root: scroller, rootMargin: "100% 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      hole.current?.close();
      hole.current = null;
    };
  }, [reduced, router]);

  const onClick = (e: MouseEvent) => {
    // a new tab or window is the browser's business
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (hole.current?.fall()) e.preventDefault();
  };

  return (
    <div ref={root} className="@container mx-6 mt-16 md:mx-12 md:mt-24">
      {/* sized in shares of the width, so the line runs from edge to edge and nothing shifts when the o opens */}
      <Link
        ref={link}
        href="/life"
        aria-label="checkout my life"
        data-cursor="hover"
        draggable={false}
        onClick={onClick}
        className="group relative z-10 mb-[14cqw] flow-root h-[50cqw] select-none whitespace-nowrap font-extrabold leading-none text-fg [-webkit-tap-highlight-color:transparent] one-row:mb-[6.8cqw] one-row:h-[11.7cqw]"
      >
        <span aria-hidden className="pointer-events-none block one-row:mt-[-0.156em] one-row:text-[13.5cqw] one-row:tracking-[-0.055em]">
          <Row text="checkout" className="block text-[23.4cqw] leading-[0.675] one-row:inline one-row:text-[1em] one-row:leading-none" />{" "}
          <Row text="my life" className="mt-[-0.012em] block text-[33.9cqw] one-row:inline one-row:text-[1em]" />
        </span>
        <span ref={rim} aria-hidden className="absolute left-[-1px] top-[-1px] hidden size-[2px] rounded-full group-data-[open]:block" />
      </Link>
    </div>
  );
}

function Row({ text, className }: { text: string; className: string }) {
  return (
    <span className={`tracking-[-0.055em] ${className}`}>
      {[...text].map((ch, i) =>
        ch === " " ? " " : (
          <span key={i} data-letter className="will-change-transform group-data-[open]:absolute group-data-[open]:left-0 group-data-[open]:top-0 group-data-[open]:leading-none group-data-[open]:tracking-normal">
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

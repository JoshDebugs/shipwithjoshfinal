"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import { useIntroRevealed } from "@/lib/intro";

/**
 * Navigation for phones and small tablets (the top pill, TopNav, is md+ only):
 * a small pill at the bottom, in thumb reach.
 *
 * It steps aside while you read: hidden while scrolling down, back on the way
 * up or near the top. /roadmap is a full-screen canvas with its own back link,
 * and on /life it leaves once the film starts (the film's HUD lives down there).
 */
const ITEMS = [
  { href: "/", label: "home" },
  { href: "/now", label: "/now" },
  { href: "/life", label: "/life" },
] as const;

/** The /life chip's four greens, as on the desktop pill. */
const LIFE_STRIPES = ["#EAF64B", "#87C34B", "#62A637", "#42923C"];

export function MobileNav() {
  const pathname = usePathname();
  const revealed = useIntroRevealed();
  const [away, setAway] = useState(false);

  const lenis = useLenis(
    (l) => {
      const y = l.scroll;
      if (pathname === "/life") setAway(y > window.innerHeight * 0.6);
      else if (y < 120) setAway(false);
      else if (l.direction === 1) setAway(true);
      else if (l.direction === -1) setAway(false);
    },
    [pathname],
  );

  // every page opens with it in view
  useEffect(() => setAway(false), [pathname]);

  if (pathname === "/roadmap") return null;
  const shown = revealed && !away;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center md:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 18px)" }}
    >
      <nav
        aria-label="primary navigation"
        // while it's slid away it's out of the tab order and the accessibility tree too
        inert={!shown}
        className={`flex items-center gap-1 rounded-full border border-line bg-bg-soft/85 p-1 font-mono text-[11px] uppercase tracking-[0.18em] shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-[transform,opacity] duration-300 ease-out ${
          shown ? "pointer-events-auto translate-y-0 opacity-100" : "translate-y-[140%] opacity-0"
        }`}
      >
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          const life = item.href === "/life";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={(e) => {
                // already home: back to the top instead of a no-op navigation
                if (item.href === "/" && pathname === "/") {
                  e.preventDefault();
                  lenis?.scrollTo(0);
                }
              }}
              className={`relative overflow-hidden rounded-full px-4 py-2.5 transition-colors duration-200 ${
                active ? (life ? "font-bold text-black" : "bg-accent text-bg") : "text-fg-soft"
              }`}
            >
              {active && life && (
                <span aria-hidden className="absolute inset-0 flex">
                  {LIFE_STRIPES.map((c) => (
                    <span key={c} className="h-full flex-1" style={{ background: c }} />
                  ))}
                </span>
              )}
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

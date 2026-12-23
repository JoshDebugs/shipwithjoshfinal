/**
 * LazyBull's swing tag, STILL BUILDING. Desktop: tied through a punched hole
 * and hung off the paper's right edge into the room. Phone: hung inside its
 * own zone on the paper. In the live world the engine drops it on its string
 * and swings it; on the still receipt it hangs at a fixed tilt.
 */
import { C } from "./colors";
import type { Refs } from "./engine";
import type { Geo } from "./geometry";

const LINES = ["STILL", "BUILDING"];
const TRACK = 0.02; // letter-spacing, em
const STEP = 0.85 + TRACK; // Rubik Mono One is monospaced: one letter's step, em

export function tagLayout(g: Geo, rowH: number) {
  const u = g.u;
  const hole = g.mobile ? { x: g.rw * 0.5, y: 10 * u } : { x: g.rw - 16 * u, y: rowH * 0.5 };
  const pivot = g.mobile ? { x: g.rw * 0.5, y: 10 * u } : { x: g.rw + 62 * u, y: rowH * 0.5 + 10 * u };
  const w = 124 * u;
  const h = (g.mobile ? 68 : 92) * u;
  const str = (g.mobile ? 8 : 14) * u;
  return { hole, pivot, w, h, str };
}

/** Pass `R` to let the engine swing it, or `tilt` (degrees) to hang it still. */
export function SwingTag({ g, rowH, R, tilt = 0 }: { g: Geo; rowH: number; R?: Refs; tilt?: number }) {
  const u = g.u;
  const { hole, pivot, w, h, str } = tagLayout(g, rowH);
  return (
    <>
      <span
        className="absolute rounded-full"
        style={{ left: hole.x - 4 * u, top: hole.y - 4 * u, width: 8 * u, height: 8 * u, background: C.ink, boxShadow: `0 0 0 ${1.5 * u}px ${C.paperDeep}` }}
      />
      {!g.mobile && (
        <svg className="absolute left-0 top-0 overflow-visible" width={1} height={1}>
          <path
            d={`M ${hole.x} ${hole.y} C ${hole.x + 18 * u} ${hole.y - 26 * u}, ${pivot.x - 12 * u} ${pivot.y - 30 * u}, ${pivot.x} ${pivot.y}`}
            stroke={C.paper}
            strokeWidth={1.6 * u}
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      )}
      <div
        ref={
          R &&
          ((el) => {
            R.swingWrap = el;
          })
        }
        className="absolute"
        style={{ left: pivot.x, top: pivot.y, width: 0, height: 0, transformOrigin: "0 0", transform: `rotate(${tilt}deg)`, opacity: R ? 0 : 1 }}
      >
        <span className="absolute" style={{ left: -0.8 * u, top: 0, width: 1.6 * u, height: str, background: g.mobile ? C.ink : C.paper }} />
        <div
          className="absolute flex flex-col items-center justify-center"
          style={{
            left: -w / 2,
            top: str,
            width: w,
            height: h,
            background: C.pink,
            color: C.paper,
            clipPath: `polygon(${14 * u}px 0, ${w - 14 * u}px 0, 100% ${14 * u}px, 100% 100%, 0 100%, 0 ${14 * u}px)`,
            borderRadius: `0 0 ${6 * u}px ${6 * u}px`,
            fontFamily: "var(--f-rubik-mono)",
            lineHeight: 1.05,
            paddingTop: (g.mobile ? 13 : 10) * u,
            boxShadow: `inset 0 0 0 ${2 * u}px ${C.ribbonFold}`,
          }}
        >
          <span
            className="absolute rounded-full"
            style={{ top: 7 * u, left: "50%", width: 8 * u, height: 8 * u, marginLeft: -4 * u, background: C.paper, boxShadow: `0 0 0 ${2 * u}px ${C.ribbonFold}` }}
          />
          {/* both lines are set to one width, so the short word prints bigger */}
          {LINES.map((line) => (
            <span key={line} style={{ fontSize: (w - 22 * u) / (line.length * STEP), letterSpacing: `${TRACK}em` }}>
              {line}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

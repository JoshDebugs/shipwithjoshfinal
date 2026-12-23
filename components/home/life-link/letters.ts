/** Where the line goes on one row, as in the `one-row:` variant in globals.css. Elsewhere it's two rows that each fill the width. */
export const ONE_ROW = "(min-width: 900px) or ((max-height: 540px) and (orientation: landscape))";

/** Between letters, between words, and between the hole and its neighbours, in em of the first row. */
const TRACK = -0.055, SPACE = 0.2, GAP = 0.035;
/** What full pressure does to a letter: from weight 800 to 300, narrower, a touch taller. */
const THIN = 500, SQUEEZE = 0.22, STRETCH = 0.05;
/** The share of the pressure each letter passes on to the next one out. */
const FALLOFF = 0.66;
/** By this much every letter is flat out. A hole that needs more pushes the line off the page. */
const FLAT_OUT = 14;
/** From the bottom of the first row to the top of the second, in em of the first. */
const LEADING = 0.2;
const WEIGHTS = [300, 400, 500, 600, 700, 800];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Letter = {
  el: HTMLElement;
  /** Its width at each of WEIGHTS, and the empty space at its left and right, in em. */
  widths: number[];
  left: number;
  right: number;
  /** How far it reaches above and below the line, in em. */
  up: number;
  down: number;
  /** The share of the hole's pressure that reaches it. */
  near: number;
  /** The gap to the next letter, in em. */
  after: number;
  size: number;
  weight: number;
};

/**
 * Sets "checkout my life" around a round hole that stands in for its o. The hole can be any size:
 * the letters thin and squeeze to make room, the nearest ones most, so the line keeps its width.
 * Widths come from the font itself, and letters only ever move by transform, so nothing on the
 * page is laid out again.
 */
export async function setLetters(els: HTMLElement[]) {
  const family = getComputedStyle(els[0]).fontFamily;
  await document.fonts.load(`800 100px ${family}`);
  const context = document.createElement("canvas").getContext("2d")!;
  /** Measured at 1000px: a pixel is a thousandth of an em. */
  const ink = (text: string, weight = 800) => {
    context.font = `${weight} 1000px ${family}`;
    return context.measureText(text);
  };
  const x = ink("x"), xHeight = x.actualBoundingBoxAscent / 1e3;
  const ascender = ink("l").actualBoundingBoxAscent / 1e3;
  /** From the top of a line of text to the line its letters stand on, at line-height 1. */
  const baseline = 0.5 + (x.fontBoundingBoxAscent - x.fontBoundingBoxDescent) / 2e3;

  const o = els.find((el) => el.textContent === "o")!;
  const letters = els.filter((el) => el !== o).map((el): Letter => {
    const ch = el.textContent!, m = ink(ch);
    return {
      el,
      widths: WEIGHTS.map((w) => ink(ch, w).width / 1e3),
      left: -m.actualBoundingBoxLeft / 1e3,
      right: (m.width - m.actualBoundingBoxRight) / 1e3,
      up: m.actualBoundingBoxAscent / 1e3,
      down: Math.max(0, m.actualBoundingBoxDescent) / 1e3,
      near: 0,
      after: 0,
      size: 0,
      weight: 0,
    };
  });
  /** The hole sits between the k and the u. */
  const k = 4;

  const pressed = (l: Letter, pressure: number) => Math.min(1, pressure * l.near);
  const width = (l: Letter, pressure: number) => {
    const q = pressed(l, pressure), at = clamp((800 - THIN * q - 300) / 100, 0, 5), i = Math.min(4, Math.floor(at));
    return (l.widths[i] + (l.widths[i + 1] - l.widths[i]) * (at - i)) * (1 - SQUEEZE * q) + l.after * (l.after > 0 ? 1 - 0.5 * q : 1);
  };
  const total = (row: Letter[], pressure: number) => row.reduce((sum, l) => sum + width(l, pressure), 0);
  const put = (l: Letter, left: number, line: number, q: number) => {
    const weight = Math.round(800 - THIN * q);
    if (weight !== l.weight) l.el.style.fontWeight = String((l.weight = weight));
    l.el.style.transform = `translate(${left}px,${line - baseline * l.size}px) scale(${1 - SQUEEZE * q},${1 + STRETCH * q})`;
  };

  let first: Letter[] = [], second: Letter[] = [], room = 0, em = 0, em2 = 0, line = 0, line2 = 0;

  return {
    /** The o's own width: a hole smaller than this moves nothing. */
    o: (ink("o").actualBoundingBoxRight + ink("o").actualBoundingBoxLeft) / 1e3,
    /** The size of the first row, in px. */
    get em() {
      return em;
    },
    /** Fits the rows to `W` px, edge to edge, around a hole of `rest` em. */
    measure(W: number, oneRow: boolean, rest: number) {
      first = oneRow ? letters : letters.slice(0, 7);
      second = oneRow ? [] : letters.slice(7);
      letters.forEach((l, i) => {
        const next = letters[i + 1], pair = l.el.textContent! + (next?.el.textContent ?? "");
        l.near = FALLOFF ** (i <= k ? k - i : i - k - 1);
        // at the hole and at the ends of a row it's the ink that lines up, not the box around it
        const last = i === k || !next || (!oneRow && i === 6);
        l.after = last ? -l.right : TRACK + ink(pair).width / 1e3 - l.widths[5] - next.widths[5] + (i === 6 || i === 8 ? SPACE : 0);
      });
      room = total(first, 0) - first[0].left - first[k + 1].left + 2 * GAP + rest;
      em = W / room;
      line = ascender * em;
      em2 = second.length ? W / (total(second, 0) - second[0].left) : em;
      line2 = line + LEADING * em + ascender * em2;
      for (const l of letters) l.el.style.fontSize = `${(l.size = second.includes(l) ? em2 : em)}px`;
      for (const l of letters) l.el.style.transformOrigin = `0 ${baseline * l.size}px`;
      o.style.fontSize = `${em}px`;
    },
    /** Moves every letter to where it goes around a hole `D` em wide. Returns the hole's middle and the bottom of the text, in px from the link's corner. */
    place(D: number) {
      const free = room + first[0].left + first[k + 1].left - D - 2 * GAP;
      // the pressure at which the line fits its width again
      let lo = 0, hi = FLAT_OUT;
      if (total(first, 0) <= free) hi = 0;
      else if (total(first, hi) <= free)
        for (let n = 0; n < 22; n++) {
          const mid = (lo + hi) / 2;
          if (total(first, mid) > free) lo = mid;
          else hi = mid;
        }
      const slack = free - total(first, hi), loose = Math.max(0, slack) / 2;
      let left = -first[0].left + Math.min(0, slack) / 2, holeX = 0;
      first.forEach((l, i) => {
        put(l, left * em, line, pressed(l, hi));
        left += width(l, hi);
        if (i !== k) return;
        holeX = (left + GAP + loose + D / 2) * em;
        left += D + 2 * (GAP + loose) - first[k + 1].left;
      });
      const holeY = line - (xHeight / 2) * em, r = (D / 2) * em;
      o.style.transform = `translate(${holeX}px,${line - baseline * em}px) translateX(-50%)`;

      // the second row hangs from the hole's lower edge
      let bottom = Math.max(...first.map((l) => line + l.down * em)), x2 = second.length ? -second[0].left * em2 : 0;
      for (const l of second) {
        const w = width(l, 0) * em2, across = clamp(holeX, x2, x2 + w) - holeX;
        const edge = Math.abs(across) < r ? holeY + Math.sqrt(r * r - across * across) + 0.06 * em : -Infinity;
        const y = Math.max(line2, edge + l.up * em2);
        put(l, x2, y, 0);
        bottom = Math.max(bottom, y + l.down * em2);
        x2 += w;
      }
      return { x: holeX, y: holeY, bottom };
    },
  };
}

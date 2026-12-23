// Outlines of the big billboard numbers, cut from Anybody (OFL) at one weight and width.
// The poster art and the 3D letters use the same outlines, so the extrusion rises exactly
// out of its own printed number.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fail } from "../chrome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// Next ships fontkit for next/font: borrowing its copy saves a dependency
const fontkit = createRequire(import.meta.url)("next/dist/compiled/@next/font/dist/fontkit/index.js").default;
const files = ["anybody-latin.woff2", "anybody-latin-ext.woff2"].map((f) => readFileSync(path.join(HERE, f)));

/**
 * One instance of a variable font. fontkit handles variable WOFF2 files only halfway:
 * getVariation() rebuilds them as a plain TTF and breaks, and the outlines never get their
 * axes applied. So: rebuild from the file's own bytes with the WOFF2 class, borrow the glyph
 * table the default instance decoded, and run fontkit's own axis maths over each outline.
 */
function cut(bytes, settings) {
  const font = fontkit(bytes);
  const Stream = font.stream.constructor;
  const coords = font.fvar.axis.map((a) => Math.min(a.maxValue, Math.max(a.minValue, settings[a.axisTag.trim()] ?? a.defaultValue)));
  font._transformGlyfTable();
  const instance = new font.constructor(new Stream(bytes), coords);
  instance._transformedGlyphs = font._transformedGlyphs.map((glyph, id) => {
    if (!glyph.points?.length) return glyph;
    const points = glyph.points.map((p) => p.copy());
    // the four "phantom" points (side bearings) the axis maths expects at the end
    const phantoms = Array.from({ length: 4 }, () => Object.assign(points[0].copy(), { x: 0, y: 0, endContour: true }));
    instance._variationProcessor.transformPoints(id, [...points, ...phantoms]);
    return { ...glyph, points };
  });
  return instance;
}

/** Commands in em units, y up, origin at the baseline's left edge. `tracking` is in em. */
export function outline(text, { wdth, wght = 900, tracking = 0 }) {
  const cuts = files.map((bytes) => cut(bytes, { wdth, wght }));
  const cmds = [];
  let x = 0;
  const n = (v) => Math.round(v * 1e4) / 1e4;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const font = cuts.find((f) => f.hasGlyphForCodePoint(cp)) ?? fail(`"${text}" can't be a big number: its typeface, Anybody, has no "${ch}".`);
    const glyph = font.glyphForCodePoint(cp);
    const s = 1 / font.unitsPerEm;
    for (const { command, args } of glyph.path.commands) {
      const a = args.map((v, i) => n(v * s + (i % 2 === 0 ? x : 0)));
      if (command === "moveTo") cmds.push(["M", ...a]);
      else if (command === "lineTo") cmds.push(["L", ...a]);
      else if (command === "quadraticCurveTo") cmds.push(["Q", ...a]);
      else if (command === "bezierCurveTo") cmds.push(["C", ...a]);
      else if (command === "closePath") cmds.push(["Z"]);
    }
    x += glyph.advanceWidth * s + tracking;
  }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [, ...a] of cmds) for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); }
  // start flush at x = 0, so optical left edges line up with the title above
  for (const c of cmds) for (let i = 1; i < c.length; i += 2) c[i] = n(c[i] - x0);
  return { cmds, width: n(x1 - x0), top: n(y1), bottom: n(y0) };
}

/** The same outline as SVG path data at `size` px, y down, baseline at y = 0. */
export const toPath = ({ cmds }, size) => cmds.map(([c, ...a]) => c + a.map((v, i) => Math.round((i % 2 ? -v : v) * size * 10) / 10).join(" ")).join("");

/**
 * Poster type that fills its column exactly. Font sizes are set in CSS as
 * `min(column width / text width in em, height cap)`, so they track the stage at every
 * size without measuring the DOM. This table is the text-width half: Geist Medium advance
 * widths in em, measured from the font. A glyph that isn't listed counts as 0.6em.
 */
const ADVANCE: Record<string, number> = {
  "0": 0.673, "1": 0.406, "2": 0.63, "3": 0.625, "4": 0.629, "5": 0.641, "6": 0.604, "7": 0.531, "8": 0.624, "9": 0.606,
  A: 0.689, B: 0.688, C: 0.713, D: 0.701, E: 0.609, F: 0.595, G: 0.713, H: 0.716, I: 0.28, J: 0.607, K: 0.656, L: 0.583, M: 0.89,
  N: 0.745, O: 0.751, P: 0.657, Q: 0.745, R: 0.68, S: 0.654, T: 0.568, U: 0.694, V: 0.688, W: 0.968, X: 0.633, Y: 0.594, Z: 0.561,
  a: 0.565, b: 0.608, c: 0.563, d: 0.608, e: 0.576, f: 0.412, g: 0.607, h: 0.591, i: 0.256, j: 0.284, k: 0.609, l: 0.282, m: 0.885,
  n: 0.591, o: 0.588, p: 0.608, q: 0.608, r: 0.394, s: 0.537, t: 0.41, u: 0.586, v: 0.56, w: 0.829, x: 0.607, y: 0.553, z: 0.552,
  " ": 0.243, "₹": 0.69, "–": 0.592, "-": 0.418, "+": 0.562, ".": 0.213, ",": 0.213, "'": 0.186, "&": 0.649,
};

/** Width of `text` in em at a given letter-spacing (in em, applied after every glyph). */
export function emWidth(text: string, tracking: number) {
  const glyphs = [...text];
  return glyphs.reduce((w, g) => w + (ADVANCE[g] ?? 0.6), 0) + tracking * glyphs.length;
}

/**
 * A name on one line, or on two when one line would make it too small: the split that
 * keeps the longest line shortest ("Frags n Flavs" → "Frags" / "n Flavs").
 */
export function nameLines(name: string, tracking: number, maxOneLine = 4.4): string[] {
  const words = name.split(" ");
  if (words.length < 2 || emWidth(name, tracking) <= maxOneLine) return [name];
  let best = [name];
  let bestWidth = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const width = Math.max(...lines.map((l) => emWidth(l, tracking)));
    if (width < bestWidth) {
      best = lines;
      bestWidth = width;
    }
  }
  return best;
}

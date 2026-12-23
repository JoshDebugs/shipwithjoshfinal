// The three posters on the Work section's billboard, as printable pages. Flat inks, one print
// pattern each. Words: lib/data/projects.ts. Inks: components/home/work/billboard/faces.ts.
import { FACES } from "../../components/home/work/billboard/faces.ts";
import { projects } from "../../lib/data/projects.ts";
import { escapeHtml, fail } from "../chrome.mjs";
import { outline, toPath } from "./letters.mjs";

/** How far each big number is stretched or squeezed to fill its space, like a poster setter would. */
const CUT = {
  lazybull: { land: 70, port: 72 },
  "frags-n-flavs": { land: 112, port: 98 },
  starscale: { land: 54, port: 54 },
};

export const POSTERS = FACES.map((face) => {
  const project = projects.find((p) => p.id === face.id) ?? fail(`Not in lib/data/projects.ts: ${face.id}`);
  return { ...face, name: project.name, ...project.poster };
});

/**
 * Board shapes: the wide one, and a taller one for phones. Units are poster pixels.
 *
 * Raised, a number sits up to 50 px right of its print and 20 below, so it needs that much
 * more room than it seems to: to the border on the tall board, and to the caption on both.
 */
export const SHAPES = {
  land: { w: 2400, h: 1350, m: 96, title: { size: 172, wdth: 116 }, small: 50, number: { w: 1600, maxH: 520, base: 1050 }, caption: 1266, top: 92 },
  port: { w: 1200, h: 1500, m: 68, title: { size: 138, wdth: 92 }, small: 54, number: { w: 1014, maxH: 330, base: 836 }, caption: 1030, top: 74 },
};

/** Faces with a printed border keep their type further in. */
const insetOf = (face, shape) => (face.id === "lazybull" ? 0 : shape === "land" ? 34 : 50);

/** The number's outline and exactly where it sits on the face; the 3D letters read this too. */
export function numberSetting(face, shape) {
  const s = SHAPES[shape];
  const o = outline(face.number, { wdth: CUT[face.id][shape], tracking: 0.012 });
  const inset = insetOf(face, shape);
  const size = Math.min((s.number.w - inset * 2) / o.width, s.number.maxH / o.top);
  return { ...o, size, x: s.m + inset - 2, y: s.number.base };
}

const star = (cx, cy, r) => "M" + Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? r * 0.42 : r; return `${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }).join("L") + "Z";

const PATTERN = {
  // chart paper
  lazybull: ({ w, h }) => {
    const line = (every, width, o) => `<g stroke="#04391F" stroke-opacity="${o}" stroke-width="${width}">${Array.from({ length: Math.ceil(w / every) }, (_, i) => `<path d="M${i * every} 0V${h}"/>`).join("")}${Array.from({ length: Math.ceil(h / every) }, (_, i) => `<path d="M0 ${i * every}H${w}"/>`).join("")}</g>`;
    return line(60, 2, 0.16) + line(300, 4, 0.34);
  },
  // gift wrap round a card
  "frags-n-flavs": ({ w, h }, f) => {
    const t = 54, s = 44;
    return `<defs><pattern id="wrap" width="${s * 2}" height="${s * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s * 2}" height="${s * 2}" fill="#0E1740"/><rect width="${s}" height="${s * 2}" fill="${f.title}"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#wrap)"/><rect x="${t}" y="${t}" width="${w - t * 2}" height="${h - t * 2}" fill="${f.bg}" stroke="#0E1740" stroke-width="12"/>`;
  },
  // hotel stationery: a lattice of stars inside a notched double rule
  starscale: ({ w, h }, f) => {
    const g = 150, i = 38, n = 46, clear = 90;
    let d = "";
    for (let r = 0; r * g < h + g; r++) for (let c = 0; c * g < w + g; c++) {
      const x = c * g + (r % 2 ? g / 2 : 0), y = r * g + 40;
      // whole stars only, none under the rules
      if (x > clear && x < w - clear && y > clear && y < h - clear) d += star(x, y, 21);
    }
    const rule = (k) => `M${k + n} ${k}H${w - k - n}V${k + n}H${w - k}V${h - k - n}H${w - k - n}V${h - k}H${k + n}V${h - k - n}H${k}V${k + n}H${k + n}Z`;
    return `<path d="${d}" fill="#DCCDAC"/><path d="${rule(i)}" fill="none" stroke="${f.ink}" stroke-width="7"/><path d="${rule(i + 18)}" fill="none" stroke="${f.ink}" stroke-width="2.5"/>`;
  },
};

export function posterPage(face, shape, fonts) {
  if (!CUT[face.id] || !PATTERN[face.id]) fail(`No art for "${face.id}" yet: add it to CUT and PATTERN in scripts/billboard/posters.mjs.`);
  const s = SHAPES[shape], n = numberSetting(face, shape), k = POSTERS.indexOf(face);
  const inset = insetOf(face, shape);
  const x = s.m + inset;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
html,body{margin:0;width:${s.w}px;height:${s.h}px;overflow:hidden;background:${face.bg};color:${face.ink}}svg{position:absolute;inset:0}
.t{position:absolute;white-space:nowrap;line-height:1}
.title{left:${x - 4}px;top:${s.top + inset * 0.7}px;font:800 ${s.title.size}px/1 Anybody;font-variation-settings:"wdth" ${s.title.wdth};color:${face.title};letter-spacing:-.01em}
.title b{font-size:1.14em;font-weight:760;line-height:0}
.line{left:${x}px;top:${s.top + inset * 0.7 + s.title.size * 1.16}px;font:600 ${s.small}px/1 Geist;letter-spacing:-.012em}
.cap{left:${x}px;top:${s.caption - s.small - inset * 0.55}px;font:600 ${s.small}px/1.18 Geist;letter-spacing:-.012em;${shape === "port" ? "white-space:normal;width:800px;" : ""}}
.n{right:${x}px;${shape === "port" ? `top:${s.caption - s.small - inset * 0.55}px` : `top:${s.top + inset * 0.7 + 14}px`};font:600 ${s.small * 0.92}px/${shape === "port" ? 1.28 : 1} Geist}
</style></head><body><svg width="${s.w}" height="${s.h}" viewBox="0 0 ${s.w} ${s.h}">${PATTERN[face.id](s, face)}<path transform="translate(${n.x} ${n.y})" d="${toPath(n, n.size)}" fill="${face.block}"/></svg>
<div class="t title">${escapeHtml(face.name).replace(/[A-Z]/g, "<b>$&</b>")}</div><div class="t line">${escapeHtml(face.line)}</div><div class="t cap">${escapeHtml(face.caption)}</div><div class="t n">${k + 1} / ${POSTERS.length}</div></body></html>`;
}

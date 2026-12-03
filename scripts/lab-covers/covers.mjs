// Cover art for the Lab cards: one flat colour, one shape idea, and the project name
// (render.mjs sets the name from lib/data/ai-projects.ts). No glows, gradients or fake UI.
//
// Each cover is drawn on an 800×500 canvas and rendered at 3x. Keep a 44px margin on every
// side. The name sits bottom-left, so keep the art in the top and right. When a project joins
// the Lab, add an entry here under its id, then run `npm run covers -- <id>`.

export const INK = "#0E0E0E";
export const PAPER = "#F4F0E6";

/** @type {Record<string, { bg: string, fg: string, art: (bg: string) => string }>} */
export const COVERS = {
  // 21 seats; the 6 nobody uses are left empty (about the 29% of spend it flagged).
  "startup-brain": {
    bg: "#C5FF3D",
    fg: INK,
    art: () => {
      const d = 54, gap = 18, cols = 7, x0 = 756 - (cols * d + (cols - 1) * gap), y0 = 44;
      const empty = new Set(["0-2", "0-6", "1-1", "1-4", "2-3", "2-5"]);
      let s = "";
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = x0 + c * (d + gap) + d / 2, cy = y0 + r * (d + gap) + d / 2;
          s += empty.has(`${r}-${c}`)
            ? `<circle cx="${cx}" cy="${cy}" r="${d / 2 - 3}" fill="none" stroke="${INK}" stroke-width="6"/>`
            : `<circle cx="${cx}" cy="${cy}" r="${d / 2}" fill="${INK}"/>`;
        }
      }
      return s;
    },
  },

  // A conversation as two voices taking turns.
  "voice-copilot": {
    bg: "#36C5E0",
    fg: INK,
    art: () => {
      const H = [96, 168, 250, 140, 72, 200, 330, 186, 112, 236, 150, 88, 44];
      const them = (i) => i >= 5 && i <= 8;
      const w = 28, gap = 14, x0 = 756 - (H.length * w + (H.length - 1) * gap), cy = 158;
      return H.map((h, i) => `<rect x="${x0 + i * (w + gap)}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${them(i) ? PAPER : INK}"/>`).join("");
    },
  },

  // The multiplier climbs, then falls off a cliff.
  crashlab: {
    bg: "#FF5534",
    fg: INK,
    art: () => {
      const X0 = 232, X1 = 680, Y0 = 318, Yt = 48, k = 3.4;
      let d = `M${X0} ${Y0}`;
      for (let i = 0; i <= 64; i++) {
        const t = i / 64;
        d += `L${(X0 + (X1 - X0) * t).toFixed(1)} ${(Y0 - ((Math.exp(k * t) - 1) / (Math.exp(k) - 1)) * (Y0 - Yt)).toFixed(1)}`;
      }
      d += `L${X1} ${Y0}Z`;
      return `<path d="${d}" fill="${INK}"/><line x1="${X0}" y1="${Y0}" x2="756" y2="${Y0}" stroke="${INK}" stroke-width="4"/><circle cx="${X1}" cy="${Yt}" r="11" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>`;
    },
  },

  // One star, four pillars around it.
  northstar: {
    bg: "#2433D9",
    fg: PAPER,
    art: () => {
      const cx = 590, cy = 162, R = 182, R2 = 140, c = 20;
      const star = `M${cx} ${cy - R}Q${cx + c} ${cy - c} ${cx + R2} ${cy}Q${cx + c} ${cy + c} ${cx} ${cy + R}Q${cx - c} ${cy + c} ${cx - R2} ${cy}Q${cx - c} ${cy - c} ${cx} ${cy - R}Z`;
      const dots = [[400, 92, 7], [748, 54, 9], [764, 296, 6], [430, 312, 8]];
      return `<path d="${star}" fill="${PAPER}"/>` + dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPER}"/>`).join("");
    },
  },

  // Portrait arches from light to deep skin tones, one framed as the match.
  trueframe: {
    bg: "#F1E9DC",
    fg: INK,
    art: () => {
      const tones = ["#F6D8C3", "#E8BC98", "#CB9069", "#A56C48", "#7A4A30", "#4E2E1F"];
      const w = 72, h = 164, step = 100, x0 = 756 - (w + 5 * step), y0 = 50, pick = 3;
      const arch = (x, o) => `M${x - o} ${y0 + h + o}V${y0 + w / 2}A${w / 2 + o} ${w / 2 + o} 0 0 1 ${x + w + o} ${y0 + w / 2}V${y0 + h + o}Z`;
      return tones.map((t, i) => `<path d="${arch(x0 + i * step, 0)}" fill="${t}"/>`).join("") +
        `<path d="${arch(x0 + pick * step, 11)}" fill="none" stroke="${INK}" stroke-width="5"/>`;
    },
  },

  // One day, sunrise to night, in Memo's bold cartoon line.
  memo: {
    bg: "#FFB2C6",
    fg: INK,
    art: () => {
      const C = [516, 304], R = 232;
      const suns = [[160, "#FFE680"], [125, "#FFC53D"], [90, "#FFF4D6"], [55, "#FF8A3D"], [20, "#3A2A6E"]];
      const at = (deg) => [C[0] + R * Math.cos((deg * Math.PI) / 180), C[1] - R * Math.sin((deg * Math.PI) / 180)];
      const [ax, ay] = at(180), [bx, by] = at(0);
      return `<line x1="0" y1="${C[1]}" x2="800" y2="${C[1]}" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M${ax} ${ay}A${R} ${R} 0 0 1 ${bx} ${by}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` +
        suns.map(([deg, col]) => { const [x, y] = at(deg); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="39" fill="${col}" stroke="${INK}" stroke-width="4"/>`; }).join("");
    },
  },

  // A search tree; the path it takes is drawn heavy.
  algoforge: {
    bg: "#F7D84B",
    fg: INK,
    art: (bg) => {
      const N = { A: [520, 62], B: [400, 148], C: [640, 148], D: [340, 234], E: [460, 234], F: [700, 234], G: [430, 318], H: [490, 318], I: [668, 318] };
      const path = ["A", "B", "E", "H"];
      const E = [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["E", "G"], ["E", "H"], ["F", "I"]];
      const hot = (p, q) => path.includes(p) && path.includes(q);
      return E.map(([p, q]) => `<line x1="${N[p][0]}" y1="${N[p][1]}" x2="${N[q][0]}" y2="${N[q][1]}" stroke="${INK}" stroke-width="${hot(p, q) ? 8 : 3}" stroke-linecap="round"/>`).join("") +
        Object.entries(N).map(([k, [x, y]]) => path.includes(k)
          ? `<circle cx="${x}" cy="${y}" r="21" fill="${INK}"/>`
          : `<circle cx="${x}" cy="${y}" r="17" fill="${bg}" stroke="${INK}" stroke-width="5"/>`).join("");
    },
  },

  // The moon is up and the city is lit with things to do.
  "after-hours": {
    bg: "#17122F",
    fg: PAPER,
    art: (bg) => {
      const PINK = "#FF4FA3";
      const dots = [[292, 206, 7], [356, 132, 5], [412, 262, 9], [474, 186, 6], [532, 300, 8, PINK], [372, 330, 5], [262, 318, 6], [462, 98, 4]];
      return `<circle cx="636" cy="118" r="152" fill="${PINK}"/><circle cx="700" cy="78" r="140" fill="${bg}"/>` +
        dots.map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || PAPER}"/>`).join("");
    },
  },
};

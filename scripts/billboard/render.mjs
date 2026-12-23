// Print the Work section's billboard into public/assets/work/billboard/.
//
//   npm run billboard                 the posters, and the outlines of their big numbers that
//                                     the scene raises in 3D (letters.json)
//   npm run billboard -- stills       the still boards, for reduced motion and no WebGL. Shot
//                                     from the running site, so start `npm run dev` first
//   npm run billboard -- stills http://localhost:3001    when it runs somewhere else
//
// The words come from lib/data/projects.ts and the inks from
// components/home/work/billboard/faces.ts. After changing either, run both, in that order.
//
// Not drawn here: fnf-mark.webp, the logo on the gift box, cut by hand from the brand's own.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { GEIST, ROOT, fail, fontFace, shortPath, sleep, withPage } from "../chrome.mjs";
import { POSTERS, SHAPES, numberSetting, posterPage } from "./posters.mjs";

const OUT = path.join(ROOT, "public/assets/work/billboard");
const LETTERS = path.join(ROOT, "components/home/work/billboard/letters.json");

const [what = "posters", site = "http://localhost:3000"] = process.argv.slice(2);
if (what === "posters") await posters();
else if (what === "stills") await stills(site);
else fail(`Don't know "${what}". Run it with nothing after it for the posters, or with "stills".`);

async function posters() {
  const fonts = fontFace("Anybody", path.join(ROOT, "scripts/billboard/anybody-latin.woff2"), "font-stretch:50% 150%;") + fontFace("Geist", GEIST);
  await withPage(async (page) => {
    for (const shape of Object.keys(SHAPES)) {
      await page.size(SHAPES[shape].w, SHAPES[shape].h);
      for (const poster of POSTERS) {
        const file = path.join(OUT, `${poster.id}-${shape}.webp`);
        await page.html(posterPage(poster, shape, fonts));
        // type has to stop as far from the right edge as it starts from the left
        const long = await page.run(`[...document.querySelectorAll(".t")].find((t) => t.offsetLeft + t.offsetWidth > innerWidth - document.querySelector(".line").offsetLeft + 1)?.textContent`);
        if (long) fail(`"${long}" is too long for the ${shape === "port" ? "phone" : "wide"} poster of ${poster.name}. Shorten it in lib/data/projects.ts.`);
        await page.shoot(file, ["-q", "90", "-sharp_yuv"]);
        console.log(`✓ ${shortPath(file)}`);
      }
    }
  });

  // sizes and positions as shares of the poster's width, outlines in em
  const round = (v) => Math.round(v * 1e5) / 1e5;
  const letters = Object.fromEntries(POSTERS.map((poster) => [poster.id, Object.fromEntries(Object.entries(SHAPES).map(([shape, { w }]) => {
    const n = numberSetting(poster, shape);
    return [shape, { size: round(n.size / w), x: round(n.x / w), y: round(n.y / w), d: n.cmds.map(([c, ...a]) => c + a.join(" ")).join("") }];
  }))]));
  writeFileSync(LETTERS, JSON.stringify(letters));
  console.log(`✓ ${shortPath(LETTERS)}`);
}

async function stills(url) {
  const views = {
    land: { size: [1470, 830, 1.5], clip: { x: 110, y: 92, width: 1250, height: 680 } },
    port: { size: [390, 760, 2.5, true], clip: { x: 10, y: 78, width: 370, height: 510 } },
  };
  await withPage(async (page) => {
    await page.before(`sessionStorage.setItem("intro-seen", "1")`);
    for (const [shape, { size, clip }] of Object.entries(views)) {
      await page.size(...size);
      await page.goto(url);
      // scroll to where startup k holds the board: the same place a jump lands
      const show = (k) => page.run(`(() => {
        const box = document.getElementById("scroll-container"), track = document.querySelector("[data-work-track]");
        const length = track.offsetHeight - box.clientHeight;
        box.scrollTop += track.getBoundingClientRect().top - box.getBoundingClientRect().top + (length * ${k + 0.68}) / ${POSTERS.length};
      })()`);
      await page.waitFor(`document.querySelector("[data-work-track]")`, `No billboard on ${url}. Is it the home page?`);
      await show(0);
      await page.waitFor(`document.querySelector("[data-work-canvas] canvas")?.width > 300 && document.querySelector("[data-work-canvas]").style.opacity === "1"`, "The billboard didn't load");
      // only the 3D, on nothing
      await page.run(`document.head.insertAdjacentHTML("beforeend", "<style>html,body{background:none!important}body *{visibility:hidden!important}[data-work-canvas],[data-work-canvas] *{visibility:visible!important}</style>")`);
      for (const [k, poster] of POSTERS.entries()) {
        const file = path.join(OUT, `still-${poster.id}-${shape}.webp`);
        await show(k);
        // the camera, the prop and, on StarScale, the bell's first ring settle
        await sleep(2600);
        await page.shoot(file, ["-q", "86", "-sharp_yuv", "-alpha_q", "80"], { clip, transparent: true });
        console.log(`✓ ${shortPath(file)}`);
      }
    }
  }, { gpu: true });
}

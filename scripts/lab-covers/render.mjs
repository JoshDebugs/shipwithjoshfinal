// Render the Lab covers (2400×1500, lossless WebP) into public/assets/lab/<id>-cover.webp.
// 3x keeps them sharp as the big hero on each project page; the cards get scaled copies.
//
//   npm run covers                    every project in lib/data/ai-projects.ts
//   npm run covers -- memo crashlab   only these ids
//   npm run covers -- --out /tmp/x    write somewhere else, e.g. to compare first
import path from "node:path";
import { labProjects } from "../../lib/data/ai-projects.ts";
import { GEIST, ROOT, escapeHtml, fail, fontFace, shortPath, withPage } from "../chrome.mjs";
import { COVERS } from "./covers.mjs";

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const outDir = outAt >= 0 ? path.resolve(args[outAt + 1] ?? fail("--out needs a folder")) : path.join(ROOT, "public/assets/lab");
const ids = args.filter((a, i) => !a.startsWith("--") && (outAt < 0 || i !== outAt + 1));

const unknown = ids.filter((id) => !labProjects.some((p) => p.id === id));
if (unknown.length) fail(`Not in lib/data/ai-projects.ts: ${unknown.join(", ")}`);

const geist = fontFace("Geist", GEIST);
const markup = (cover, name) => `<!doctype html><html><head><meta charset="utf-8"><style>
${geist}
html,body{margin:0;width:800px;height:500px;overflow:hidden;background:${cover.bg}}
svg{position:absolute;inset:0;width:800px;height:500px}
.name{position:absolute;left:41px;bottom:36px;font:600 72px/.9 "Geist",sans-serif;letter-spacing:-.045em;white-space:nowrap;color:${cover.fg}}
</style></head><body><svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">${cover.art(cover.bg)}</svg><div class="name">${escapeHtml(name)}.</div></body></html>`;

await withPage(async (page) => {
  await page.size(800, 500, 3);
  for (const project of labProjects.filter((p) => ids.length === 0 || ids.includes(p.id))) {
    const cover = COVERS[project.id];
    if (!cover) {
      console.warn(`skip ${project.id}: no art yet in scripts/lab-covers/covers.mjs`);
      continue;
    }
    const webp = path.join(outDir, `${project.id}-cover.webp`);
    await page.html(markup(cover, project.name));
    await page.shoot(webp, ["-lossless", "-z", "9"]);

    const src = `/assets/lab/${project.id}-cover.webp`;
    const hint = project.image === src ? "" : `  (set image: "${src}" in lib/data/ai-projects.ts)`;
    console.log(`✓ ${shortPath(webp)}${hint}`);
  }
});

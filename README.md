# shipwithjosh.com

Personal site of Joshmann Singh: work, case studies, a monthly now page, a study roadmap, and **/life**, a scroll-driven film through twelve worlds.

## Stack

- [Next.js 15](https://nextjs.org) (App Router), React 19, TypeScript
- Tailwind CSS v4
- framer-motion, Lenis (smooth scroll), GSAP (shared ticker)
- three.js with React Three Fiber (the Work billboard and the /life worlds), and on its own for the hole in "checkout my life"
- React Flow with dagre (the roadmap mind map)

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # production build
npm start          # serve the production build
npm run typecheck  # tsc --noEmit
npm run covers     # redraw the Lab card covers (needs Google Chrome and cwebp)
npm run billboard  # reprint the Work billboard's posters (same needs)
```

## Routes

| Route | What it is |
| --- | --- |
| `/` | Home: hero, work, principles, stack, lab, contact |
| `/work/[slug]` | Case studies |
| `/lab/[id]` | Lab project pages: what it is, the problem, who it's for, how it works, the code |
| `/now` | What I'm doing now, updated monthly |
| `/roadmap` | Study roadmap as an interactive mind map |
| `/life` | The life film: a hero, then twelve worlds joined by portal dives |
| `/life/lab`, `/life/lab/<world>` | Development only: preview a single world |

## Project structure

```
app/                    routes (App Router), root layout, page transition, API
components/
  layout/               app shell: frame, top nav, intro, cursor, swipe navigation
  home/                 home page sections
    work/               the Work billboard: its 3D scene, its choreography, the scroll that turns it
    life-link/          "checkout my life", the way into /life: the hole in its o, the 3D things in it, the fall
  case-study/           case-study body
  lab/                  Lab project page body
  roadmap/              roadmap mind map
  ui/                   shared primitives (ScrollReveal, Magnetic)
  life/                 /life
    multiverse/         the film: stage, portals, runtime, HUD, dev labs
    worlds/             one folder per world (meta, World, Static, scene code)
lib/
  data/                 site content: projects, lab builds, roadmap, profile facts
  hooks/                shared hooks (prefers-reduced-motion)
  motion.ts             shared animation presets
  intro.ts              intro overlay state (reveal signal for entrances)
  site.ts               canonical site URL (metadata, sitemap, robots)
  webgl.ts              whether this browser can draw our 3D, and on a graphics chip
public/assets/          images (Lab covers in lab/, the billboard's posters in work/billboard/)
scripts/chrome.mjs      headless Chrome, shared by the two image renderers below
scripts/lab-covers/     Lab card cover art and its renderer
scripts/billboard/      billboard posters, 3D letters and still pictures, and their renderer
docs/                   design notes (/life, the Work section, the link into /life, the PM plan)
```

## Editing content

- Projects and case studies: `lib/data/projects.ts`.
- The billboard: each project's `poster` (one line, one number, one caption) in the same file, and its colours in `components/home/work/billboard/faces.ts`. Both are printed into pictures, so after changing them run `npm run billboard`, then, with the site running, `npm run billboard -- stills`. It's shown at poster size, so keep it true and in step with the case study.
- Lab builds: `lib/data/ai-projects.ts` for the cards, `lib/data/lab-details.ts` for each project page. Each cover is drawn in `scripts/lab-covers/covers.mjs`: add one under the project's id, then run `npm run covers -- <id>`.
- Roadmap: `lib/data/roadmap.ts` (progress in `roadmap-status.json`, saved from the roadmap page in development)
- Now page: `app/now/page.tsx`

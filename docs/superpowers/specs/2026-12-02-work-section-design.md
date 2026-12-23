# Work section redesign: "Takeover"

Status: **replaced on 22 Dec 2026** by the [billboard](2026-12-22-work-billboard-design.md). Kept for the record; its code was last in commit `2591548`. Two facts below are out of date: what The Hollywood's guests could book, and that its site is live. The case study has the current ones.
Date: 2 Dec 2026. Replaces the current `components/home/Work.tsx` + `components/home/ProjectRow.tsx`.

## 1. Goal

The home page's Work section reads as a generic project list ("mid") and repeats claims the evidence does not support. Rebuild it so that a visitor leaves believing one thing:

> **These are real companies.** Each one met the real world: buyers at a stall, a hotel as a client, testers on a live product.

Every number on screen must be true and traceable to `lib/data/projects.ts` or `docs/pm-plan.md`. A recruiter who clicks through to a case study must never find a contradiction.

## 2. Decisions (from the brainstorm)

| Question | Decision |
|---|---|
| Central idea | "These are real companies" (over speed, product thinking, range) |
| StarScale | One-client studio, told straight. Client named as The Hollywood. Section keeps the title "Three startups." |
| Media | Use what exists now: live-site captures, the July LazyBull captures, the real best-seller box photo, the hotel site with guests blurred. Every image slot can take a real photo later. |
| Direction | A, "Takeover": each startup takes over the whole stage in its own brand colours, one at a time, driven by scroll |
| Thesis block | Removed. Later section numbers shift down by one. |

## 3. What's on screen

### 3.1 Header (unchanged position and entrance)

- Eyebrow: `// 01 ── selected work`
- H2: `Three startups.` (accent full stop, existing letter-spacing entrance)
- Lead: **"Two I co-founded, one I ran solo."** then "All three met the real world: buyers at a stall, a hotel as a client, testers on a live product."

### 3.2 The three chapters

Order: LazyBull, Frags n Flavs, StarScale. Each chapter is an `<article>` with: index (`01 / 03`), chapter jump names, name (h3), one-liner, status line, big number with caption, three facts, role line, `Read the case study →` (to `/work/[id]`), live-site link, product image(s).

**LazyBull** (`/work/lazybull`), layout: media right
- Theme: field `#00F884` (their brand green), ink `#050505`
- One-liner: Quant trading, without the PhD.
- Status: Live, still building
- Big number: **2 days**. Caption: From idea to a working v1, 3 to 5 May 2026.
- Facts: **141** commits in three weeks of July · **9** early testers whose feedback set our priorities · **3** co-founders: a CTO, a CEO and me
- Role: My role: co-founder, CMO/CFO. Product UX, positioning, research.
- Link: lazybull.us
- Image: the options workbench ("Drag across strikes. Build a strategy."), July capture `trade-spread.png`, cropped to remove the dev badge and the chat bubble.

**Frags n Flavs** (`/work/frags-n-flavs`), layout: media left
- Theme: field `#18235C` (box navy), display ink `#EDC35C` (gold), body ink `#F3E8D2` (cream)
- One-liner: Premium instant gifting.
- Status: Sold in real life. Last sale April 2026, then wound down.
- Big number: **₹50k**. Caption: in sales: two stalls in Gurgaon, the website and one corporate order.
- Revenue bar: Stalls ₹17k (34%) · Website ₹25k (50%) · Corporate ₹8k (16%)
- Facts: **51** boxes sold · **6 weeks** from idea to launch · **₹200–300** margin per box
- Role: My role: co-founder, CTO/CMO. Brand, box design, storefront and socials.
- Link: fragsnflavs.com
- Images: the live storefront hero (captured 2 Dec 2026) plus the real best-seller box photo (`fragsnflavs1.png`) as an inset print with a cream border. The storefront's generated product renders and testimonial cards are never used.

**StarScale** (`/work/starscale`), layout: media right
- Theme: field `#ECE0C8` (sand), ink `#1E150E` (espresso), accent `#A0722A`
- One-liner: My one-person web studio.
- Status: Client: The Hollywood, a rooftop restaurant with boutique rooms in Punjab.
- Big number: **10 days**. Caption: To ship The Hollywood's booking and database system, solo. (Its booking covers the restaurant, the rooftop bar and private events, not rooms, so the caption names the client rather than saying "hotel booking".)
- Facts: **1 client**, delivered on budget · **300+** visitors, as reported by the client · **Still live** at thehollywood.in
- Role: My role: founder. Design, build, booking and database.
- Link: thehollywood.in
- Image: the live site's hero (captured 2 Dec 2026) with the background photo blurred so guests (including children) cannot be identified. The logo, wordmark, navigation, headline and booking bar stay sharp.

### 3.3 Removed from the section

- The marquee band and its strings (several were false: "bootstrapped & profitable", "two paying", "no decks, just demos").
- "Click any row for the receipt." (receipts belong to /life).
- The thesis block, including "02 paying", "00 investors", "No incubator", "Just products that earn", "ps. all of this in under 12 months."

### 3.4 Elsewhere, so the site never contradicts itself

- `lib/data/projects.ts`, StarScale: tagline, status label, metrics, bullets, role, images, website and the whole case study rewritten as the one-client story (section 8). The gym and ice-cream-truck sub-projects are removed.
- `app/layout.tsx` description: drop "two paying". New: "Builder out of Chandigarh. Three startups: two co-founded, one solo. One still building."
- Section eyebrows after Work: Principles `// 02 ── the operating system`, Stack `03 ── the stack`, Lab `// 04 ── the lab`, Contact `// 05 ── say hi`. Stack keeps its existing style without `//`, as the owner chose.

### 3.5 Out of scope (follow-up)

- /life startups world still shows ₹70K, 3 clients, ₹42K, FOR SALE (`components/life/worlds/startups/rows.ts`, `PriceGun.tsx`, `SwingTag.tsx`).
- /now mentions "potential buyers" and "acquisition conversations" (`app/now/page.tsx`).
- Hero and OG image keep "03 startups shipped" (the owner's framing).

## 4. Visual design

- Flat poster language: solid brand fields, hard edges, no glows, gradients, drop shadows, faux browser or device chrome, corner brackets or mono micro-labels inside chapters. The only mono text is the section eyebrow.
- Type: Geist. Names and big numbers `font-medium` (500), tracking about -0.055em; one-liners, captions, facts labels, role and buttons in Geist semibold/bold. No serif or italic faces.
- Screenshots sit edge-cropped, bleeding off the stage edge, without frames. The box photo is the one "print" with a 5–6px cream border (a solid border, not a shadow).
- The stage bleeds to the app frame (no dark gutter) so each takeover fills the rounded frame.
- Chapter index: top-left `0k / 03`; top-right the three names (active at full ink, others 40%) at ≥1100px wide; a three-segment progress bar instead below 1100px, so it never collides with the floating nav pill.
- Desktop (≥1100px): two columns as in the approved mockups (type column about 45%, media column bleeding off the far edge; Frags n Flavs mirrored).
- Tablet (768–1099px) and phone (<768px): one column inside the stage: name, one-liner, status; media band bleeding right; big number, caption, facts; buttons. Sizes scale with the stage via container units, so the 344px Galaxy Fold cover screen still fits.
- Contrast: black on `#00F884` about 14:1, gold on navy about 8.8:1, espresso on sand about 13.6:1.

## 5. Motion

### 5.1 Scroll model

- The section contains a header block and a tall track. Inside the track, a `position: sticky` stage of height H (the scroll container's client height, measured, not `100vh`).
- Track height = H + N × S × H, with N = 3 and S = 1.0 on desktop, 0.85 on phones.
- Progress `u = clamp(scrolled / (N × S × H), 0, 1) × N`, so `u` runs 0 → 3. Chapter k owns `u ∈ [k, k + 1]`.
- One clock: progress is written from the existing Lenis instance (`useLenis` callback) into a framer-motion `MotionValue`, plus a measure on mount and on resize (Lenis is idle during the intro and does not fire on resize). Every animated property derives from that value via `useTransform`. React state changes only when the active chapter changes.

### 5.2 Wipes (scroll-tied, reversible), over `u ∈ [k, k + 0.3]`

- **Candles → LazyBull** (from the dark stage): 14 vertical bars (8 on phones) rise from the bottom. Each bar starts after a fixed pseudo-random delay (0 to 0.45 of the wipe), so mid-wipe the skyline looks like uneven candles; at the end they merge into a solid field.
- **Lid → Frags n Flavs**: a full navy panel descends from the top with a 3px gold edge along its bottom; the edge disappears when the lid lands.
- **Calendar → StarScale**: a 7-column grid of square cells fills row by row, left to right, each cell scaling up from its centre to slightly over 1 so the gaps close. About 35 cells on desktop, up to about 112 on phones.
- Wipe layers are `aria-hidden` and animate only `transform`.

### 5.3 Chapter intro (time-based, triggered when `u ≥ k + 0.27`, reversed when `u < k + 0.22`, so text never lands on a half-wiped field)

| Element | Animation |
|---|---|
| Name | lines rise from a mask, y 105% → 0, 0.9s, expo-out |
| One-liner, status | fade up 14px, 0.6s, delays 0.15s / 0.2s |
| Product shot | hard-edged cut: `clip-path` inset from the inner edge, 0.9s expo-out, delay 0.1s; box photo from the bottom, delay 0.3s |
| Big number | odometer: each digit column rolls to its digit, 1.1s expo-out, 0.05s per digit; symbols and units fade in |
| Caption | fade up, delay 0.35s |
| Revenue bar | segments grow from the left, 0.08s stagger, delay 0.45s |
| Facts | fade up, 0.06s stagger, delay 0.5s |
| Role, buttons | fade up, delay 0.65s |
| Reverse | 0.25s fade so the content is gone before its wipe retracts |

- While a chapter holds, its product shot drifts upward by about 6% of H across the chapter (depth against the static type).
- Easing: expo-out `[0.16, 1, 0.3, 1]` for triggered motion; scroll-tied wipes follow scroll with light easing per element.

### 5.4 Navigation

- Jump names and the progress bar are buttons; clicking scrolls (via `lenis.scrollTo`) to the point where that chapter is fully in (`u = k + 0.32`), about 1s.
- Focus: when keyboard focus enters a chapter that is not active, scroll to it so the focused link is visible.
- The `/#work` back link from case studies lands on the section header, as today.

## 6. Modes and fallbacks

| Mode | When | Behaviour |
|---|---|---|
| Pinned | default (server render and client) | sticky stage, wipes, intros, odometer |
| Stacked | `prefers-reduced-motion: reduce`, stage height < 520px (phone landscape), or no JavaScript (`<noscript>` style) | three full-colour panels in normal flow, all content visible, final numbers, no wipes or pinning; only a short opacity fade |

- Reduced motion is read with a hydration-safe `useSyncExternalStore` hook (server snapshot "no preference"), the same approach as `Multiverse.tsx`.
- If an image fails, the chapter still reads: brand field, text and links stay; the `alt` text describes the product.
- Long names wrap as designed ("Frags / n Flavs" on desktop).

## 7. Accessibility

- Real text everywhere. The odometer renders the final value as visually hidden text (`₹50k`) and the rolling digits `aria-hidden`.
- Chapters are `<article aria-labelledby>`; the index marks the active chapter with `aria-current="step"`.
- Wipe layers and decorative shapes are `aria-hidden`.
- Images carry descriptive alt text ("LazyBull's options workbench: an options chain with a strategy builder").
- All interactive elements carry `data-cursor="hover"` (site convention) and a visible `:focus-visible` outline.

## 8. Data and files

### 8.1 Types (`lib/data/projects.ts`)

```ts
export type Showcase = {
  layout: "media-right" | "media-left";
  wipe: "candles" | "lid" | "calendar";
  theme: { bg: string; ink: string; display?: string; accent?: string };
  status: string;
  big: { value: string; caption: string };
  split?: { label: string; value: string; share: number }[];
  facts: { value: string; label: string }[];
  role: string;
  site?: { label: string; href: string };
  shots: { src: string; alt: string; width: number; height: number; kind: "screen" | "photo" }[];
};
// Project gains: showcase?: Showcase
```

### 8.2 StarScale case study (rewritten, only verified facts)

- Tagline: My one-person web studio. The Hollywood's booking system in about 10 days.
- Status label: shipped · one client. Year: 2025.
- Metrics: ~10 days to ship · 1 client, on budget · 300+ visitors (client-reported).
- Problem: The Hollywood, a rooftop restaurant with boutique rooms and an events space in Punjab, needed guests to book online and one system to keep every booking on track.
- What I built: a booking flow (date, booking type: restaurant, rooftop bar or private event, and guest count) behind a Google sign-in; the database that stores and tracks the bookings; and the whole site around it: overview, accommodations, dining, experiences, offers, location and contacts.
- Results: about 10 days from start to launch; delivered on budget; 300+ visitors reported by the client; still live at thehollywood.in.
- What went wrong: revisions. I kept polishing past what the client needed, chasing perfect.
- Learning: agree on the number of revision rounds before the build starts.
- Never claimed: more than one client, any revenue figure (fee unknown), the domain's ~60k all-time traffic, referrals, the gym or the ice-cream truck.

### 8.3 Files

| File | Change |
|---|---|
| `components/home/Work.tsx` | rewritten: header + `<Takeover>` |
| `components/home/work/Takeover.tsx` | new: measuring, mode, stage, index, chapters |
| `components/home/work/Chapter.tsx` | new: one chapter, used by both modes |
| `components/home/work/wipes/{Candles,Lid,Calendar}.tsx` | new: decorative wipe layers |
| `components/home/work/Odometer.tsx` | new: rolling number with real text |
| `components/home/work/useStageProgress.ts` | new: Lenis → MotionValue progress |
| `lib/hooks/usePrefersReducedMotion.ts` | new: shared hydration-safe hook |
| `components/home/ProjectRow.tsx`, `components/ui/Marquee.tsx` | deleted once unused; unused marquee keyframes removed from `app/globals.css` |
| `lib/data/projects.ts` | `Showcase` type and data; StarScale rewrite |
| `public/assets/work/*.webp` | new images (section 9) |
| `scripts/work-shots/capture.mjs` | new: re-captures the storefront and the hotel site (with the blur) |
| `app/layout.tsx` | description fix |
| `components/home/{Principles,Stack,Lab,Contact}.tsx` | eyebrow numbers shift down by one |
| `README.md` | structure and editing notes |

No new dependencies (framer-motion and lenis are already installed; GSAP is not needed).

## 9. Assets

| File | Source | Notes |
|---|---|---|
| `lazybull-workbench.webp` | `lazybull.trade/.playwright-mcp/trade-spread.png` (July 2026) | crop out the dev badge and chat bubble |
| `fnf-storefront.webp` | fragsnflavs.com, captured 2 Dec 2026 at 2× | hero only |
| `fnf-box.webp` | `public/assets/fragsnflavs1.png` | the real best-seller box |
| `hollywood-site.webp` | thehollywood.in, captured 2 Dec 2026 at 2× | background photo blurred (22px) before capture |

All WebP, sized to their largest display width at 2×, with explicit width and height.

## 10. Verification

- Type-check (`tsc --noEmit`) and lint. Never run `next build` or a second dev server in the repo (it wipes the owner's `.next`).
- Headless Chromium against the owner's dev server on :3001 (intro skipped via `sessionStorage`): screenshots at the header, each wipe midpoint, each chapter settled, and the exit; viewports 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 360×780, 344×882, and 844×390 (phone landscape → stacked).
- Reduced-motion emulation renders the stacked mode with every fact visible.
- Jump names land on the right chapter; Tab through every link; the `/#work` back link; zero console errors; the old marquee and receipt strings are gone from the DOM.
- Superdesign critic panel on screenshots and code; fix the ranked must-fixes; re-check.

## 11. Changes made while building (2 Dec 2026)

- The two-column poster layout starts at 960px (stage width), not 1100px, so iPad landscape gets it; the three jump names still need 1100px (below that, three short bars), so they never meet the nav pill.
- The nav's "open to roles" tagline fades out while a chapter holds the screen (`data-nav-tagline` in `TopNav.tsx`, a rule in `globals.css`, the flag set by `Takeover.tsx`).
- The chapter index takes the ink of whichever brand fills the top band, switching at a point per wipe (candles 0.28, lid 0.05, calendar 0.16 of the chapter), so it never sits dark-on-dark mid-wipe.
- Below 480px the button reads "Case study" so it shares a row with the site link; its `aria-label` keeps the full "Read the X case study".
- `Showcase` gained `line` (the one-liner), rather than slicing the tagline.
- The box photo's alt text doesn't claim it shows the best seller (the photo's contents can't be confirmed as that box).
- Short phones (stage under 700px tall) get slightly smaller type so the buttons clear the phone nav pill.
- The no-JavaScript fallback also drops the stage's size containment; without that, height-based type collapsed to zero.

After the critic panel (9 specialists and a chief critic; overall 5.5/10 on a deliberately harsh scale):
- Images really bleed now. The reveal used to end at `inset(0)`, which cropped every shot to its column. StarScale's shot is `frame: "whole"`, so the client's name and the booking bar are always in frame.
- Desktop reading order is name → product → number → button: `"head media" / "proof media" / "proof foot"`, mirrored for Frags n Flavs.
- Copy that could mislead was tightened:
  - LazyBull's v1 is credited to the team of three.
  - Frags n Flavs reads "Sold to real buyers from March to April 2026, then wound down", "the website I built" and "~6 weeks".
  - StarScale's caption says "About how long it took…", matching the case study's "~10 days".
- Nav: the stage nav fades out during each wipe and returns in the new brand's ink. Its controls get stronger contrast, an underline for the current chapter, ink-coloured focus rings and 44px tap targets. It now comes first in the tab order.
- Keyboard: focusing a hidden chapter's link jumps there instantly, and the focused button shows at once.
- Accessible names: the button's accessible name starts with its visible label. The heading reads "Frags n Flavs", not "Fragsn Flavs".
- Wipes: candles are separate bars that fuse; the lid has a fast-attack ease; the calendar books a few cells at a time and overshoots to close its seams. Content shows at 0.29 and hides at 0.27, so it never sits on a half-covered field, and half-drawn wipes no longer pass clicks through.
- Fallbacks: reduced-motion panels lost their empty half-screen. Phones under 600px tall stack. The tablet layout starts at 740px, so it clears the nav pill on a 768px iPad.
- Deep links `/#lazybull`, `/#frags-n-flavs` and `/#starscale` land on their chapter, and each case study's back link uses its own.
- Site fixes outside the section:
  - TopNav's section observer never cleared, so the lime "home" chip and the "open to roles" tagline showed on every section; they now show on the hero only, as the code intended.
  - The hidden phone nav is `inert`.
  - The tagline's ping animation respects reduced motion.

## 12. Resolved questions

- **O1.** Did StarScale build the whole Hollywood site, or mainly its booking and database systems? **The whole site** (owner, 2 Dec 2026). The role line stays "Design, build, booking and database", and the case study lists the site's pages (overview, accommodations, dining, experiences, offers, location, contacts) as built work.

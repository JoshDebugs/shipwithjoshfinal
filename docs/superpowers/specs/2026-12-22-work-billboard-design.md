# Work section: the billboard

Status: built. Approved as a prototype on 22 Dec 2026, on the home page since the same day.
Replaces the [Takeover](2026-12-02-work-section-design.md).

## 1. Why

The Takeover read as messy, and its pictures never sat in the right place. Flat, cleaner mockups were turned down too. The brief that worked: take after the hackathon slides on /life, use 3D, and make the change from one startup to the next worth watching.

What those slides do, and this section copies:

- One idea per screen: one name, one line, one number.
- The number is an object, not text: thick letters with a hard block shadow.
- Full, flat brand colour, with a dark room around it.
- One 3D prop that says what the thing is.

Everything else (facts, roles, revenue split, screenshots, links to live sites) moved to the case studies, one click away.

## 2. What's on screen

A roadside billboard at night. It is a tri-vision board: twenty three-sided slats (ten on tall screens) that turn together, so one board carries exactly three posters.

| | Line | Number | Caption | Colours | Prop |
|---|---|---|---|---|---|
| LazyBull | Quant trading, without the PhD. | 2 days | to build a working v1 | black and paper on their green | a bull asleep on a candlestick chart |
| Frags n Flavs | Premium instant gifting. | ₹50k | in sales, March to April 2026 | gold and vermilion on box navy | their black and gold gift box |
| StarScale | My one-person web studio. | ~10 days | to ship The Hollywood's site and booking system | espresso and brass on sand | a hotel reception bell |

Under the board, one button: "Read the LazyBull case study".

Rules for the words:

- They come from `poster` in `lib/data/projects.ts` and must match the case study.
- No live-site claim for The Hollywood: its domain now shows a parking page.
- People appear by role only. The testers' self-reported results are never published.

## 3. The scroll

Progress `u` runs from 0 to 3 while the stage is held, 1.1 screens of scroll per startup. Startup k owns `k` to `k + 1`; below 0 the stage is still arriving. The whole story is a pure function of `u` (`timeline.ts`), so scrolling back plays it in reverse and nothing can get stuck. Only the idle touches run on their own clock: the bull's breathing, the lid's sway, the bell's ring.

| u | What happens |
|---|---|
| -0.9 to 0.1 | the camera rises to the board; between -0.46 and -0.18 the lamps flicker on, one after another |
| k to k + 0.36 | the slats turn, right to left, each clacking just past flat; the camera swings aside to show their depth |
| k + 0.33 to k + 0.48 | the number rises out of its own print |
| k + 0.30 to k + 0.61 | the prop arrives: the box lands and opens, the bell lands and rings |
| to k + 0.86 | hold, with a slow push in |
| k + 0.86 to k + 1 | the number sinks back into the print and the prop leaves |

LazyBull is already on the board when the stage arrives, so nothing turns for it: its number rises from 0.02, and its bull comes up on the candles from 0.1. StarScale is last, so its number and bell stay.

Direct links (`/#lazybull`, `/#frags-n-flavs`, `/#starscale`) and the case studies' back links land at `k + 0.68`, where everything has settled. That happens on arrival and when the address changes, never again while the visitor reads on. Opening a case study puts the startup's address in the bar first, so the browser's Back returns to the same board. Resizing the window or turning a phone keeps the place, for as long as any of the stage is on screen. Hovering or tapping a prop makes it react.

## 4. How it's built

| File | Job |
|---|---|
| `components/home/Work.tsx` | the heading, then the billboard |
| `components/home/work/Billboard.tsx` | the held stage, the words and links, when to load the 3D, the still version |
| `components/home/work/useStageProgress.ts` | turns the page's scroll into `u` |
| `components/home/work/billboard/timeline.ts` | the choreography, as numbers |
| `components/home/work/billboard/faces.ts` | the three posters' order and inks |
| `components/home/work/billboard/Scene.tsx` | canvas, camera, lights, warm-up |
| `components/home/work/billboard/Pace.tsx` | draws fewer pixels when a graphics chip can't keep up |
| `components/home/work/billboard/Board.tsx` | slats, letters, frame, lamps |
| `components/home/work/billboard/props/` | the bull, the box, the bell |
| `components/home/work/billboard/letters.json` | outlines of the big numbers, written by the script |
| `lib/webgl.ts` | whether the browser can draw 3D, and on a graphics chip |
| `scripts/billboard/` | prints the posters, the letters and the still pictures |

- **The print and the 3D can't drift apart.** The poster pictures, the raised letters and the scene read the same words and inks. A poster prints its number in the shadow colour, and the letters rise out of that print.
- **Flat, not plastic.** Props use toon shading with four hard tones; the posters are lit but have no shine. The letters are sheared rather than lit, so their sides always read as a printed block shadow.
- **Type.** Names and numbers are set in Anybody (OFL, used only by the script, so the home page never downloads it). Everything else is Geist.
- **Framing** is worked out in pixels from what must stay clear: the nav pill above, the button below (beside the board on a phone held sideways).

## 5. Loading and speed

- The 3D code and posters load a screen and a half before the board is needed, and only after the intro and the hero's entrance have played, or once the visitor scrolls. Someone who arrives by a startup's address doesn't wait for the hero.
- **Warm-up.** Drawing it all for the first time took 120 to 240 ms in one frame, right as the board scrolled in. `WarmUp` in `Scene.tsx` now does that work early and in pieces: decode and upload each poster, compile the shaders in the background, then draw one material at a time with a break after each slow one.
- It draws only while it's on screen.
- **Pixels.** Flat colour gains nothing past 1.75 pixels per point, so it stops there, and no frame has more than five million pixels: at full sharpness a 27" 5K screen would ask for eleven.
- **Slow graphics chips.** After two seconds in a row with more than four late frames in ten, `Pace.tsx` drops to three quarters of the sharpness, then to about half. If the first step doesn't help, the pixels weren't the problem (a phone saving its battery draws 30 frames a second whatever we do), so it goes back and leaves it at that. After five smooth seconds it tries each sharper step once more, in case it was only a busy moment.
- Leaving the page frees everything the graphics chip held. Shared materials have to be let go by hand (`releaseInks`), or each visit would keep the last canvas in memory.

## 6. Without 3D

The same three boards as still pictures, one under the other, with the same words and links, when:

- the visitor asks for reduced motion,
- the browser has no WebGL2, or draws it without a graphics chip (about six frames a second),
- JavaScript is off,
- the 3D code or a poster fails to load,
- the graphics chip drops the canvas more than twice (up to then it is rebuilt).

If that happens while the board is on screen, the page stays with the startup it was showing.

Without JavaScript, every entrance on the site used to stay invisible, these boards included. One `<noscript>` style in `app/layout.tsx` now shows them all.

The board is a picture either way, so screen readers get real headings, sentences and links. The three links lie on top of each other and only one shows. Tabbing to a startup's link turns the board to it, and when the board turns the focus goes along, so Enter always opens the startup on the board. "Back to work" brings the focus along too; coming back from another browser tab doesn't move the page.

## 7. Changing it

- **Words or colours:** edit `poster` in `projects.ts` or `faces.ts`, then `npm run billboard`, then (with the site running) `npm run billboard -- stills`. Commit the new pictures and `letters.json` with the change. The script stops if a line is too long for its poster. Raised, a number needs about 50 poster pixels more on its right than its print does; `SHAPES` in `posters.mjs` leaves that room.
- **A startup's prop:** one file each in `props/`; `propCue` in `timeline.ts` says when it arrives and leaves. `Scene.tsx` ties each prop to its startup. StarScale stays last: its bell has no way off the ledge.
- **A fourth startup** doesn't fit: a slat has three sides. Swap one out (its poster's art goes in `CUT` and `PATTERN` in `posters.mjs`, its prop in `Scene.tsx`), or give the section a second board.

## 8. Checked

On a production build, 23 Dec 2026:

- Behaviour: the still boards for reduced motion, no WebGL, software drawing, no JavaScript and a poster that won't load; a lost canvas rebuilt; a clean console; direct links, "back to work", and the browser's Back; keyboard focus, and coming back from another tab; turning a phone or resizing while a board arrives, holds and leaves; phone swipes that drift sideways.
- Looked at from 344 x 882 to 1920 x 1080, upright and sideways, and at 400% zoom.
- First scroll through the section at 1470 x 830, double sharpness: 60 frames a second with no slow frame. Graphics memory stays flat over repeated visits.
- `Pace.tsx` on a normal machine, one capped at 30 frames, a slow processor, a weak chip, and a busy moment that passes.
- Safari's engine (WebKit on macOS), before the last fixes: it works, but its frame rate couldn't be measured (the Mac was in Low Power Mode, which caps it at 30).

Not checked: Firefox, and a real phone. Known: on a phone held sideways the posters' small print is only about 8 px tall.

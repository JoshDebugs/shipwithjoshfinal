# "checkout my life": the way from the footer into /life

Status: built. The idea (the o as a hole) was picked from three live demos on 23 Dec 2026, with one change: real 3D things in the o instead of pictures.

## 1. Why

/life is the part of the site people remember, and at the bottom of the home page nothing pointed to it. The brief: a very cool link, in big fonts, that says "checkout my life".

The first demo of the o showed stills from /life in it. They looked soft, and they would have got softer as the o grew to fill the screen. 3D things are drawn at whatever size they're seen, so they stay sharp all the way in.

## 2. What's on screen

One line of Geist, extra bold and white, from margin to margin, between the contact cards and the small print. On phones and tablets held upright it's two lines, each as wide as the screen; a phone held sideways gets one, or the line would be taller than its screen. Nothing else: no label, no arrow, no button.

Its o is a round hole in the page. Things from /life come up out of it, one every two seconds, standing out over the rim and the letters next to it. Each one is from a world of the film, in the order the film tells them, starting with the eye because it looks the most like an o:

| Thing | World | Its small move |
|---|---|---|
| eye | social | looks at the pointer, blinks once |
| gavel | mun | knocks twice |
| house with a sprout | moving | the sprout comes up last |
| voxel island | minecraft | floats |
| receipt | startups | sways |
| dumbbell | fitness | a slow rep |
| laptop | hackathons | opens |
| pile of books | jee | lands book by book |
| microphone | anchoring | turns |
| roller skate | sports | its wheels spin |
| cube | rubiks | turns a layer |

They're flat inks in hard tones, in /life's own six colours, so they look printed like everything over there.

## 3. How it behaves

- **At rest** the hole takes a breath every five seconds: it swells and the letters give way.
- **A pointer or keyboard focus** opens it wide. The letters thin and squeeze to make room, the nearest most, so the line keeps its width. Things rise, turn towards the pointer and change twice as fast.
- **A click** falls in. The hole outgrows the screen and pushes the page away, while the page slides until the hole is in the middle: that's where the thing drops into the dark ahead of you, and where /life's title rises out of it. A second to the dark, about 1.2 to the title.
- **If /life isn't ready** the other things rain past until it is. After 12 seconds it's loaded like any other link.
- **Back** gives the home page back with the line ready to go again.

## 4. Where it can't run

The server sends a plain link in the same place and size, so nothing jumps when the o opens and it works without JavaScript, without a graphics chip and if the 3D fails to load. With reduced motion there's one still thing in the o, nothing moves, and a click just opens /life. Cmd, ctrl, shift and middle clicks are left to the browser. If the graphics chip lets go halfway, or a fall ends in a normal page load, the line goes back to being the plain link.

## 5. How it's built

| File | What it does |
|---|---|
| `components/home/LifeLink.tsx` | The link. Loads the rest a screen before it's needed. |
| `components/home/life-link/letters.ts` | Sets the line around a hole of any size, from the font's own measurements, by transform only. |
| `components/home/life-link/scene.ts` | The hole in 3D: its walls, the light, the things coming and going, the fall, the rain. |
| `components/home/life-link/things.ts` | The eleven things. A new one is an entry in the list; the scene centres and sizes it. |
| `components/home/life-link/kit.ts` | Inks and shapes for them. |
| `components/home/life-link/hole.ts` | Its behaviour: springs, pointer, the fall and the handover to /life. |

Two decisions worth knowing:

- **Plain three.js, not React Three Fiber.** The canvas has to outlive the page it's on: at the click it moves to `<body>` and covers the screen while /life takes over underneath.
- **/life waits for it.** `holdReveal()` in `lib/intro.ts` puts the page back "under the intro", so the title's entrance plays when the dark lifts and not behind it.

It sleeps while it's off screen.

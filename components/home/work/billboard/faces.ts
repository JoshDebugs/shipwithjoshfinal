/**
 * The billboard's three faces, in the order they turn up, and the inks each is printed in.
 * The poster art (scripts/billboard) and the 3D scene both read this, so they can't drift
 * apart: a poster prints its big number in `block`, and the scene raises letters out of that
 * print, `front` on the face and `block` down the sides, like a hard printed shadow.
 *
 * The ids are project ids. This order is the board's, and the links under it follow it, but
 * StarScale stays last: its bell has no way off the ledge. After a change here run
 * `npm run billboard`, then, with the site running, `npm run billboard -- stills`.
 */
export const FACES = [
  { id: "lazybull", bg: "#00F884", ink: "#0B0B0B", title: "#0B0B0B", front: "#F4F0E6", block: "#0B0B0B" },
  { id: "frags-n-flavs", bg: "#18235C", ink: "#F4F0E6", title: "#F1C661", front: "#F1C661", block: "#E8542B" },
  { id: "starscale", bg: "#ECE0C8", ink: "#1E150E", title: "#1E150E", front: "#1E150E", block: "#D9A441" },
] as const;

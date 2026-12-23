import * as THREE from "three";
import { C, type Kit } from "./kit";

/** Something from /life that lives in the o. Built at any size and place: the hole centres and scales it. */
export type Thing = {
  id: string;
  /** The wall behind it. */
  wall: string;
  /** Its size across, in hole radii. Most are a bit wider than the hole, so they stand out of it. */
  size?: number;
  build: (k: Kit) => { object: THREE.Object3D; play?: Play };
};
/** Its own small move. `t`: seconds since it came up. `look`: where the pointer is, -1 to 1 each way. `fall`: how far into the fall, 0 to 1. */
export type Play = (t: number, look: { x: number; y: number }, fall: number) => void;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => ((t = clamp(t)), t * t * (3 - 2 * t));

const cube: Thing = {
  id: "cube",
  wall: C.sun,
  size: 2.25,
  build: ({ ink, group, box, merge, keep }) => {
    const S = 0.56, faces: [THREE.Vector3, string][] = [
      [new THREE.Vector3(0, 0, 1), C.pink], [new THREE.Vector3(0, 0, -1), C.teal], [new THREE.Vector3(1, 0, 0), C.cobalt],
      [new THREE.Vector3(-1, 0, 0), C.teal], [new THREE.Vector3(0, 1, 0), C.paper], [new THREE.Vector3(0, -1, 0), C.cobalt],
    ];
    const swap: Record<string, string> = { "1,0,1": C.paper, "-1,1,1": C.cobalt, "0,-1,1": C.teal, "1,1,0": C.pink, "1,-1,-1": C.pink, "-1,1,-1": C.pink, "0,1,1": C.teal, "1,0,0": C.paper };
    const body = box(S * 0.985, S * 0.985, S * 0.985, 0.06), sticker = box(S * 0.8, S * 0.8, 0.05, 0.024);
    const layers = [-1, 0, 1].map((y) => {
      const bodies: THREE.BufferGeometry[] = [], stickers = new Map<string, THREE.BufferGeometry[]>();
      for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
        bodies.push(body.clone().translate(x * S, y * S, z * S));
        for (const [n, c] of faces) {
          if (n.x * x + n.y * y + n.z * z < 1) continue;
          const g = sticker.clone();
          g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n));
          g.translate(x * S + (n.x * S) / 2, y * S + (n.y * S) / 2, z * S + (n.z * S) / 2);
          const color = swap[`${x},${y},${z}`] && (x + y + z + n.x * 2) % 2 ? swap[`${x},${y},${z}`] : c;
          stickers.set(color, [...(stickers.get(color) ?? []), g]);
        }
      }
      const layer = group(new THREE.Mesh(keep(merge(bodies)), ink(C.ink)));
      stickers.forEach((list, color) => layer.add(new THREE.Mesh(keep(merge(list)), ink(color))));
      layer.traverse((o) => (o.castShadow = o.receiveShadow = true));
      return layer;
    });
    const all = group(...layers);
    all.rotation.set(0.5, -0.62, 0);
    return { object: group(all), play: (t) => void (layers[2].rotation.y = (Math.PI / 2) * smooth((t - 0.55) / 0.45)) };
  },
};

const mic: Thing = {
  id: "mic",
  wall: C.pink,
  build: ({ part, group, rod, lathe }) => {
    const head = group(part(new THREE.SphereGeometry(0.62, 40, 28), C.paper));
    for (const y of [-0.3, 0, 0.3]) head.add(part(new THREE.TorusGeometry(Math.sqrt(0.62 ** 2 - y * y) + 0.004, 0.028, 8, 48), C.ink, [0, y, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 4; i++) head.add(part(new THREE.TorusGeometry(0.624, 0.028, 8, 48), C.ink, [0, 0, 0], [0, (i * Math.PI) / 4, 0]));
    head.position.y = 0.82;
    const body = group(
      head,
      part(rod(0.5, 0.44, 0.2), C.sun, [0, 0.28, 0]),
      part(lathe([[0, -1.55], [0.2, -1.55], [0.235, -1.5], [0.4, 0.18], [0, 0.18]]), C.cobalt),
      part(rod(0.243, 0.236, 0.14), C.sun, [0, -1.38, 0]),
    );
    body.position.set(0.02, 0.18, 0);
    const all = group(body);
    all.rotation.set(0.32, 0, -0.52);
    return { object: group(all), play: (t) => void (body.rotation.y = t * 0.9) };
  },
};

const eye: Thing = {
  id: "eye",
  wall: C.teal,
  size: 1.86,
  build: ({ part, group }) => {
    const R = 0.98;
    const cap = (r: number, color: string, z: number) => part(new THREE.SphereGeometry(R + z, 112, 14, 0, Math.PI * 2, 0, Math.asin(r / R)), color, [0, 0, 0], [Math.PI / 2, 0, 0]);
    const ball = group(part(new THREE.SphereGeometry(R, 96, 64), C.paper), cap(0.56, C.cobalt, 0.003), cap(0.3, C.ink, 0.006));
    const glint = group(cap(0.105, C.paper, 0.009));
    glint.rotation.set(-0.21, 0.18, 0);
    ball.add(glint);
    const lid = (s: 1 | -1) => part(new THREE.SphereGeometry(R + 0.014, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2), C.pink, [0, 0, 0], [s > 0 ? 0 : Math.PI, 0, 0]);
    const up = group(lid(1)), down = group(lid(-1));
    return {
      object: group(ball, up, down),
      play: (t, look, fall) => {
        ball.rotation.set(-look.y * 0.2, look.x * 0.28, 0);
        // it opens on arrival and blinks once, but not on the way down
        const shut = 1 - smooth(t / 0.3) + Math.max(0, 1 - Math.abs(t - 1.3) / 0.11) * (1 - clamp(fall * 8));
        up.rotation.x = -0.86 + clamp(shut) * 0.86;
        down.rotation.x = 0.66 - clamp(shut) * 0.66;
      },
    };
  },
};

const skate: Thing = {
  id: "skate",
  wall: C.paper,
  build: ({ part, group, cut, rod, slab, box }) => {
    const boot = new THREE.Shape();
    boot.moveTo(-0.72, 0.96);
    boot.lineTo(-0.08, 0.96);
    boot.bezierCurveTo(-0.03, 0.6, -0.04, 0.36, 0.16, 0.24);
    boot.bezierCurveTo(0.46, 0.06, 0.92, 0.08, 0.94, -0.18);
    boot.lineTo(0.94, -0.28);
    boot.lineTo(-0.76, -0.28);
    boot.bezierCurveTo(-0.78, 0.1, -0.66, 0.5, -0.72, 0.96);
    const wheels = [[-0.5, 0.36], [0.62, 0.36], [-0.5, -0.36], [0.62, -0.36]].map(([x, z]) =>
      group(part(slab(0.29, 0.26, 0.07), C.pink, [0, 0, 0], [Math.PI / 2, 0, 0]), part(rod(0.13, 0.13, 0.3), C.paper, [0, 0, 0], [Math.PI / 2, 0, 0]), part(box(0.05, 0.2, 0.32, 0.02), C.ink)),
    );
    [[-0.5, 0.36], [0.62, 0.36], [-0.5, -0.36], [0.62, -0.36]].forEach(([x, z], i) => wheels[i].position.set(x, -0.74, z));
    const laces = [[0.115, 0.84], [0.125, 0.69], [0.15, 0.54], [0.22, 0.41], [0.35, 0.32]].map(([x, y]) => part(rod(0.036, 0.036, 0.46, 16), C.paper, [x, y, 0], [Math.PI / 2, 0, 0]));
    const all = group(
      part(cut(boot, 0.78, 0.15), C.cobalt),
      part(box(1, 0.22, 0.84, 0.09), C.sun, [-0.4, 1.08, 0]), part(box(0.72, 0.05, 0.52, 0.02), C.ink, [-0.4, 1.18, 0]),
      ...laces,
      part(box(1.94, 0.13, 0.78, 0.05), C.ink, [0.08, -0.4, 0]),
      part(rod(0.07, 0.07, 0.94), C.ink, [-0.5, -0.74, 0], [Math.PI / 2, 0, 0]),
      part(rod(0.07, 0.07, 0.94), C.ink, [0.62, -0.74, 0], [Math.PI / 2, 0, 0]),
      part(box(0.2, 0.3, 0.3, 0.05), C.ink, [-0.5, -0.56, 0]),
      part(box(0.2, 0.3, 0.3, 0.05), C.ink, [0.62, -0.56, 0]),
      part(rod(0.15, 0.12, 0.2), C.sun, [1.06, -0.56, 0], [0, 0, 0.35]),
      ...wheels,
    );
    all.rotation.set(0.16, -0.42, 0.14);
    return { object: group(all), play: (t) => wheels.forEach((w) => (w.rotation.z = -t * 5)) };
  },
};

const gavel: Thing = {
  id: "gavel",
  wall: C.pink,
  build: ({ part, group, lathe, slab }) => {
    const across: [number, number, number] = [0, 0, Math.PI / 2];
    const drum = (r: number, w: number, x: number, color: string) => part(slab(r, w, 0.035), color, [x, 0, 0], across);
    const head = group(
      drum(0.35, 1.3, 0, C.sun),
      drum(0.45, 0.24, -0.6, C.sun), drum(0.45, 0.24, 0.6, C.sun),
      drum(0.39, 0.08, -0.4, C.paper), drum(0.39, 0.08, 0.4, C.paper),
    );
    const handle = part(lathe([[0, -1.72], [0.13, -1.72], [0.16, -1.62], [0.1, -1.2], [0.085, -0.4], [0.1, 0], [0, 0]]), C.cobalt);
    const arm = group(head, handle);
    // it swings from the end of its handle
    arm.position.set(0, 1.7, 0);
    const swing = group(arm);
    swing.position.set(0.98, -0.66, 0);
    const block = group(part(slab(0.7, 0.2), C.teal, [-0.52, -0.98, 0]), part(slab(0.56, 0.06, 0.02), C.paper, [-0.52, -0.87, 0]));
    const all = group(swing, block);
    all.rotation.set(0.42, -0.36, 0);
    return {
      object: group(all),
      play: (t) => {
        // two knocks, then it waits
        const k = (t + 0.1) % 2.4, hit = (at: number) => Math.max(0, 1 - Math.abs(k - at) / 0.16);
        swing.rotation.z = 0.62 + 0.5 * smooth(Math.max(hit(0.55), hit(0.95)));
      },
    };
  },
};

const house: Thing = {
  id: "house",
  wall: C.sun,
  build: ({ part, group, cut, box, rod }) => {
    const front = new THREE.Shape([[-0.72, -0.95], [0.72, -0.95], [0.72, 0.02], [0, 0.66], [-0.72, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
    const roof = new THREE.Shape([[0, 0.804], [-0.908, -0.002], [-0.854, -0.062], [0, 0.697], [0.854, -0.062], [0.908, -0.002]].map(([x, y]) => new THREE.Vector2(x, y)));
    const leaf = new THREE.Shape();
    leaf.moveTo(0, 0);
    leaf.bezierCurveTo(0.12, 0.26, 0.42, 0.3, 0.62, 0.14);
    leaf.bezierCurveTo(0.46, -0.1, 0.16, -0.14, 0, 0);
    const right = part(cut(leaf, 0.09, 0.03), C.teal, [0, 0, 0], [0, 0, 0.35]), left = part(cut(leaf, 0.09, 0.03), C.teal, [0, 0, 0], [0, Math.PI, 0.35]);
    const sprout = group(part(rod(0.045, 0.055, 0.5), C.teal, [0, 0.2, 0]), group(right), group(left));
    sprout.children[1].position.y = sprout.children[2].position.y = 0.42;
    sprout.position.y = 0.7;
    const all = group(
      part(cut(front, 1.2, 0.02), C.paper),
      part(cut(roof, 1.42, 0.03), C.pink),
      part(box(0.36, 0.62, 0.08, 0.03), C.cobalt, [-0.26, -0.64, 0.61]),
      part(new THREE.SphereGeometry(0.035, 12, 8), C.sun, [-0.15, -0.64, 0.67]),
      part(box(0.36, 0.34, 0.06, 0.02), C.ink, [0.32, -0.42, 0.6]),
      part(box(0.28, 0.26, 0.07, 0.02), C.sun, [0.32, -0.42, 0.61]),
      part(box(0.04, 0.28, 0.09, 0.01), C.ink, [0.32, -0.42, 0.61]), part(box(0.3, 0.04, 0.09, 0.01), C.ink, [0.32, -0.42, 0.61]),
      part(box(0.07, 0.3, 0.34, 0.02), C.ink, [0.73, -0.42, 0]), part(box(0.08, 0.22, 0.26, 0.02), C.sun, [0.735, -0.42, 0]),
      sprout,
    );
    all.position.y = -0.16;
    const turned = group(all);
    turned.rotation.set(0.3, -0.58, 0);
    return {
      object: group(turned),
      play: (t) => {
        // repotted: the sprout comes up last, and sways
        const up = smooth((t - 0.25) / 0.5);
        sprout.scale.setScalar(0.001 + up);
        sprout.rotation.z = Math.sin(t * 2.4) * 0.09;
      },
    };
  },
};

const island: Thing = {
  id: "island",
  wall: C.cobalt,
  build: ({ ink, group, merge, keep }) => {
    const S = 0.27, blocks = new Map<string, THREE.BufferGeometry[]>();
    const put = (color: string, x: number, y: number, z: number, s = 1) => blocks.set(color, [...(blocks.get(color) ?? []), new THREE.BoxGeometry(S * s, S * s, S * s).translate(x * S, y * S, z * S)]);
    // three storeys of land, each smaller and a bit off centre
    const land: [number, number, number, string][] = [[0, 0, 3.35, C.teal], [-1, 0, 3.35, C.soil], [-2, 0.3, 2.5, C.soil], [-3, 0.2, 1.7, C.bark], [-4, 0.4, 0.75, C.bark]];
    for (const [y, off, reach, color] of land)
      for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
        const d = Math.hypot(x - off, z + off * 0.6), rough = y < -1 ? (Math.abs(x * 7 + z * 13 + y * 5) % 3) * 0.12 : 0;
        if (d + rough < reach) put(color, x, y, z);
      }
    for (let y = 1; y <= 3; y++) put(C.bark, -1, y, -1);
    for (let x = -3; x <= 1; x++) for (let z = -3; z <= 1; z++) {
      const cx = Math.abs(x + 1), cz = Math.abs(z + 1);
      if (cx + cz < 4) put(C.pink, x, 4, z);
      if (cx < 2 && cz < 2) put(C.pink, x, 5, z);
      if (cx + cz < 2) put(C.pink, x, 6, z);
    }
    put(C.sun, 2, 1, 1);
    const all = group();
    blocks.forEach((list, color) => {
      const m = new THREE.Mesh(keep(merge(list)), ink(color));
      m.castShadow = m.receiveShadow = true;
      all.add(m);
    });
    all.position.y = -0.24;
    const turned = group(all);
    turned.rotation.set(0.42, -0.62, 0);
    return { object: group(turned), play: (t) => void (turned.position.y = Math.sin(t * 2.2) * 0.05) };
  },
};

const receipt: Thing = {
  id: "receipt",
  wall: C.teal,
  build: ({ ink, group, keep, box, part }) => {
    // the strip hangs in an easy S; everything on it is placed along the same curve
    const H = 2.3, W = 1.16, at = (v: number) => {
      const y = H / 2 - v * H, z = 0.24 * Math.sin(v * 5.2 - 0.5) + (v > 0.86 ? (v - 0.86) * 1.6 : 0);
      return { y, z };
    };
    const n = 60, teeth = 8, pos: number[] = [], idx: number[] = [], thick = 0.03;
    for (const back of [0, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= teeth * 2; j++) {
      const v = i / n, { y, z } = at(v), tooth = i === n ? (j % 2 ? 0.07 : 0) : 0;
      pos.push((j / (teeth * 2) - 0.5) * W, y - tooth, z - back * thick);
    }
    const row = teeth * 2 + 1, half = (n + 1) * row;
    for (let i = 0; i < n; i++) for (let j = 0; j < teeth * 2; j++) {
      const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d, half + a, half + b, half + c, half + b, half + d, half + c);
    }
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const paper = new THREE.Mesh(g, ink(C.paper));
    paper.castShadow = paper.receiveShadow = true;
    const line = (v: number, x: number, w: number, h: number, color: string) => {
      const { y, z } = at(v), a = at(v - 0.01), b = at(v + 0.01);
      return part(box(w, h, 0.03, 0.008), color, [x, y, z + 0.012], [Math.atan2(b.z - a.z, a.y - b.y), 0, 0]);
    };
    const print = [
      line(0.1, 0, 0.72, 0.13, C.ink), line(0.2, -0.14, 0.56, 0.05, C.ink), line(0.29, -0.2, 0.44, 0.05, C.ink), line(0.29, 0.34, 0.2, 0.05, C.ink),
      line(0.37, -0.12, 0.6, 0.05, C.ink), line(0.37, 0.34, 0.2, 0.05, C.ink), line(0.45, -0.22, 0.4, 0.05, C.ink), line(0.45, 0.34, 0.2, 0.05, C.ink),
      line(0.61, 0, 0.84, 0.15, C.pink),
    ];
    const bars = [0.05, 0.03, 0.08, 0.03, 0.05, 0.09, 0.03, 0.05, 0.03, 0.08];
    let x = -0.38;
    for (const w of bars) (print.push(line(0.77, x + w / 2, w, 0.2, C.ink)), (x += w + 0.032));
    const all = group(paper, ...print);
    all.rotation.set(0.12, -0.42, -0.14);
    return { object: group(all), play: (t) => void (all.rotation.y = -0.42 + Math.sin(t * 1.7) * 0.12) };
  },
};

const dumbbell: Thing = {
  id: "dumbbell",
  wall: C.cobalt,
  build: ({ part, group, slab, rod }) => {
    const across: [number, number, number] = [0, 0, Math.PI / 2];
    const plate = (r: number, w: number, x: number, color: string) => part(slab(r, w, w / 2 - 0.004), color, [x, 0, 0], across);
    const all = group(
      part(rod(0.105, 0.105, 2.86), C.paper, [0, 0, 0], across),
      part(rod(0.135, 0.135, 0.98), C.ink, [0, 0, 0], across),
      ...[1, -1].flatMap((s) => [plate(0.72, 0.26, s * 0.64, C.pink), plate(0.56, 0.22, s * 0.89, C.sun), plate(0.4, 0.2, s * 1.11, C.teal), part(rod(0.17, 0.17, 0.12), C.paper, [s * 1.27, 0, 0], across)]),
    );
    const lift = group(all);
    lift.rotation.set(0.3, 0.52, 0.42);
    return {
      object: group(lift),
      play: (t) => {
        // a rep, and it rolls as it comes up
        all.rotation.x = t * 1.1;
        lift.position.y = 0.14 * Math.abs(Math.sin(t * 2.3)) - 0.06;
      },
    };
  },
};

const laptop: Thing = {
  id: "laptop",
  wall: C.pink,
  build: ({ part, group, box }) => {
    const code: [number, number, number, string][] = [[-0.5, 0.36, 0.42, C.pink], [0.05, 0.36, 0.5, C.paper], [-0.36, 0.17, 0.5, C.sun], [0.2, 0.17, 0.4, C.paper], [-0.36, -0.02, 0.34, C.paper], [0.12, -0.02, 0.44, C.teal], [-0.5, -0.21, 0.3, C.pink], [-0.5, -0.4, 0.66, C.paper]];
    const lid = group(
      part(box(2, 1.32, 0.1, 0.05), C.cobalt, [0, 0.68, 0]),
      part(box(1.82, 1.14, 0.03, 0.012), C.ink, [0, 0.69, 0.045]),
      ...code.map(([x, y, w, color]) => part(box(w, 0.09, 0.02, 0.008), color, [x + w / 2 - 0.22, 0.69 + y, 0.066])),
    );
    lid.position.set(0, 0.06, -0.6);
    const keys = [0, 1, 2, 3].map((i) => part(box(1.62, 0.1, 0.05, 0.02), C.ink, [0, 0.065, -0.36 + i * 0.15], [Math.PI / 2, 0, 0]));
    const base = group(part(box(2, 0.12, 1.34, 0.05), C.cobalt), ...keys, part(box(0.62, 0.05, 0.36, 0.02), C.sun, [0, 0.045, 0.42]));
    const all = group(base, lid);
    all.position.set(0, -0.62, 0.1);
    const turned = group(all);
    turned.rotation.set(0.36, -0.5, 0);
    return { object: group(turned), play: (t) => void (lid.rotation.x = 1.5 - 1.78 * smooth((t - 0.1) / 0.55)) };
  },
};

const books: Thing = {
  id: "books",
  wall: C.sun,
  build: ({ part, group, box }) => {
    const pile: [string, number, number, number, number][] = [[C.teal, 1.74, 1.24, 0.36, 0.1], [C.pink, 1.6, 1.16, 0.3, -0.16], [C.cobalt, 1.7, 1.2, 0.4, 0.22], [C.ink, 1.42, 1.08, 0.28, -0.05], [C.pink, 1.3, 1, 0.34, 0.3]];
    let y = -0.92;
    const all = group();
    const book = pile.map(([color, w, d, h, turn]) => {
      const b = group(
        part(box(w, 0.055, d, 0.02), color, [0, h / 2 - 0.027, 0]), part(box(w, 0.055, d, 0.02), color, [0, -h / 2 + 0.027, 0]),
        part(box(0.06, h, d, 0.025), color, [-w / 2 + 0.03, 0, 0]),
        part(box(w - 0.1, h - 0.1, d - 0.1, 0.01), C.paper, [0.01, 0, 0]),
        part(box(0.03, h * 0.5, d * 0.36, 0.01), C.paper, [-w / 2 - 0.004, 0, 0.1]),
      );
      b.position.y = y + h / 2;
      b.rotation.y = turn;
      y += h;
      all.add(b);
      return { b, rest: b.position.y };
    });
    const turned = group(all);
    turned.rotation.set(0.36, 0.7, 0);
    return {
      object: group(turned),
      // the pile lands one book at a time
      play: (t) => book.forEach(({ b, rest }, i) => (b.position.y = rest + (1 - smooth((t - i * 0.09) / 0.3)) * (0.2 + i * 0.08))),
    };
  },
};

/** In the order /life tells it, from the eye on: it's the one that looks most like an o. */
export const THINGS: Thing[] = [eye, gavel, house, island, receipt, dumbbell, laptop, books, mic, skate, cube];

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** /life's inks (components/life/multiverse/palette.ts), and two overprints of them. */
export const C = { paper: "#F1EADB", ink: "#1B1A17", pink: "#FF4F9A", sun: "#FFB81F", teal: "#00897B", cobalt: "#3F5BF2", soil: "#A8452F", bark: "#5B2A33" } as const;

/** Lights are physical in three: this makes "1" mean "the colour exactly as inked". */
export const UNIT = Math.PI;

export type V3 = [number, number, number];

/** The inks and shapes one canvas needs, let go together when it closes. */
export function makeKit() {
  // Flat tones with hard edges, no gradients: printed ink, not plastic. The first half is what faces
  // away from the light: nothing, the same as in a shadow, so the two never speckle each other.
  const ramp = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 0, 110, 190, 190, 255, 255]), 10, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const inks = new Map<string, THREE.MeshToonMaterial>(), shapes: THREE.BufferGeometry[] = [];
  const ink = (color: string) => {
    let m = inks.get(color);
    if (!m) inks.set(color, (m = new THREE.MeshToonMaterial({ color, gradientMap: ramp })));
    return m;
  };
  const keep = <G extends THREE.BufferGeometry>(g: G) => (shapes.push(g), g);
  /** A part: a shape in one ink, somewhere, turned some way. */
  const part = (g: THREE.BufferGeometry, color: string, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0]) => {
    const m = new THREE.Mesh(keep(g), ink(color));
    m.position.set(...at);
    m.rotation.set(...turn);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const group = (...parts: THREE.Object3D[]) => {
    const g = new THREE.Group();
    if (parts.length) g.add(...parts);
    return g;
  };
  const box = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  const rod = (top: number, bottom: number, h: number, n = 40) => new THREE.CylinderGeometry(top, bottom, h, n);
  /** Turned on a lathe from [radius, height] pairs. */
  const lathe = (points: [number, number][], n = 48) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), n);
  /** A round slab `w` thick, its edges softened. */
  const slab = (r: number, w: number, soft = 0.05) => {
    const edge = (y: number, from: number) => Array.from({ length: 9 }, (_, i): [number, number] => {
      const a = (from + i / 8) * (Math.PI / 2);
      return [r - soft + Math.cos(a) * soft, y + Math.sin(a) * soft];
    });
    // a second ring just inside each edge keeps the flat sides flat to the light
    const flat = r - soft - 0.002, side = w / 2 - soft - 0.002;
    return lathe([[0, -w / 2], [flat, -w / 2], ...edge(soft - w / 2, -1), [r, -side], [r, side], ...edge(w / 2 - soft, 0), [flat, w / 2], [0, w / 2]], 96);
  };
  /** A flat outline given some thickness, centred on z = 0. Curves shade smoothly, corners stay sharp. */
  const cut = (outline: THREE.Shape, depth: number, bevel = 0.03) => {
    const g = new THREE.ExtrudeGeometry(outline, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    const smooth = toCreasedNormals(g, 0.6), { position, normal } = smooth.attributes, [a, b, c] = [0, 1, 2].map(() => new THREE.Vector3());
    g.dispose();
    // the front, the back and every other big flat face go on facing one way: shared corners would run the light across them in triangles
    for (let i = 0; i < position.count; i += 3) {
      [a, b, c].forEach((v, n) => v.fromBufferAttribute(position, i + n));
      const front = a.z === b.z && b.z === c.z, facing = b.sub(a).cross(c.sub(a)), size = facing.length();
      if (!front && size < 0.06) continue;
      facing.divideScalar(size);
      for (let n = i; n < i + 3; n++) normal.setXYZ(n, facing.x, facing.y, facing.z);
    }
    return smooth;
  };
  const merge = (list: THREE.BufferGeometry[]) => {
    const g = mergeGeometries(list.map((x) => x.index ? x.toNonIndexed() : x));
    list.forEach((x) => x.dispose());
    return g;
  };
  const dispose = () => {
    shapes.forEach((g) => g.dispose());
    inks.forEach((m) => m.dispose());
    ramp.dispose();
  };
  return { ink, part, group, box, rod, lathe, slab, cut, merge, keep, dispose };
}
export type Kit = ReturnType<typeof makeKit>;

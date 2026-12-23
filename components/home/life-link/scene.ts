import * as THREE from "three";
import { C, UNIT, makeKit } from "./kit";
import { THINGS, type Play } from "./things";

/** Everything here is measured in hole radii: the page is the plane z = 0, and the hole a circle of radius 1 in it. */
const DEPTH = 1.15;
/** Where the reader's eye is over the page, a little to the side to see down the wall, and how low it gets in the fall. */
const EYE = { x: 0.45, y: 1.25, z: 6 }, EYE_LOW = 3.2;
/** What /life opens on: --color-bg. */
const DARK = "#0a0a0a";
/** Seconds: a thing leaving, the next one's wall opening behind it, the next one coming up. */
const OUT = 0.17, WALL = 0.3, IN = 0.62;
/** While /life loads things fall past: seconds between two of them, and how long each one takes. */
const DROP_EVERY = 0.4, DROP = 0.95;
/** Too small to see, but three can't scale to nothing. */
const SPECK = 1e-4;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const outBack = (t: number, over = 1.9) => 1 + (over + 1) * (t - 1) ** 3 + over * (t - 1) ** 2;

export type View = {
  /** The hole's middle in the canvas, and its radius, in CSS px. */
  x: number;
  y: number;
  r: number;
  /** Where the pointer is, -1 to 1 each way, up being up. */
  look: { x: number; y: number };
  /** How far the hole has opened to a pointer, 0 to 1: things rise towards it. */
  open: number;
  /** The way into /life, 0 to 1. By 1 there's nothing but the dark. */
  fall: number;
};

/** Scales and moves a thing so that what the eye sees of it is `size` across, in the middle of the hole. */
function fit(thing: THREE.Object3D, size: number) {
  const seen = new THREE.Box2(), at = new THREE.Vector3(), flat = new THREE.Vector2(), middle = new THREE.Vector2(), span = new THREE.Vector2();
  // moving it nearer or further changes how big it looks, so once isn't quite enough
  for (let n = 0; n < 3; n++) {
    seen.makeEmpty();
    thing.updateMatrixWorld(true);
    thing.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const points = o.geometry.attributes.position;
      for (let i = 0; i < points.count; i++) {
        at.fromBufferAttribute(points, i).applyMatrix4(o.matrixWorld);
        const near = EYE.z / (EYE.z - at.z);
        seen.expandByPoint(flat.set(EYE.x + (at.x - EYE.x) * near, EYE.y + (at.y - EYE.y) * near));
      }
    });
    seen.getCenter(middle);
    seen.getSize(span);
    const k = size / Math.max(span.x, span.y);
    thing.scale.multiplyScalar(k);
    thing.position.set((thing.position.x - middle.x) * k, (thing.position.y - middle.y) * k, 0);
  }
}

/**
 * A hole in the page, and the things from /life that come up out of it. It's plain three.js rather
 * than React Three Fiber because its canvas outlives the page it's on: it covers the screen while
 * /life takes over.
 */
export function makeScene() {
  const canvas = document.createElement("canvas");
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const kit = makeKit(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();

  // The page is never drawn, but it hides the walls everywhere except through the hole. After the
  // walls the depth starts over, so the rim never cuts into a thing: it always stands in front.
  const page = new THREE.Mesh(kit.keep(new THREE.RingGeometry(1, 90, 160)), new THREE.MeshBasicMaterial({ colorWrite: false }));
  const disc = kit.keep(new THREE.CircleGeometry(1, 160)), tube = new THREE.CylinderGeometry(1, 1, DEPTH, 160, 1, true);
  const painted = (side: THREE.Side = THREE.FrontSide) => Object.assign(kit.ink(C.paper).clone(), { depthWrite: false, side });
  const floor = new THREE.Mesh(disc, painted()), nextFloor = new THREE.Mesh(disc, painted());
  const wall = new THREE.Mesh(kit.keep(tube.rotateX(Math.PI / 2).translate(0, 0, -DEPTH / 2)), painted(THREE.BackSide));
  const dark = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: DARK, depthWrite: false }));
  const well = [page, floor, nextFloor, wall, dark];
  well.forEach((m, i) => (m.renderOrder = i - well.length));
  for (const m of [floor, nextFloor, dark]) m.position.z = -DEPTH;
  for (const m of [floor, nextFloor, wall]) m.receiveShadow = true;
  dark.onAfterRender = () => gl.clearDepth();

  const key = new THREE.DirectionalLight("#fff", UNIT * 0.58);
  key.position.set(-3.4, 5.2, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.006;
  Object.assign(key.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 1, far: 16 });
  scene.add(...well, key, new THREE.AmbientLight("#fff", UNIT * 0.44));

  const things: { wall: string; stand: THREE.Group; play?: Play }[] = [];
  let up = 0, before = -1, since = 0, clock = 0, width = 1, height = 1;
  const paint = (m: THREE.Mesh, color: string) => (m.material as THREE.MeshToonMaterial).color.set(color);
  const settle = () => {
    paint(floor, things[up].wall);
    paint(wall, things[up].wall);
    nextFloor.visible = false;
  };

  /** Draws it all as seen from above the page. The rim stays where it is on the page however the eye moves: that's an off-centre frustum through it. */
  const render = ({ x, y, r }: View, ex: number, ey: number, ez: number) => {
    const near = 0.1, s = near / ez;
    camera.position.set(ex, ey, ez);
    camera.projectionMatrix.makePerspective((-x / r - ex) * s, ((width - x) / r - ex) * s, (y / r - ey) * s, (-(height - y) / r - ey) * s, near, 60);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    gl.render(scene, camera);
  };
  /** How wide a disc on the floor has to be to fill the canvas. */
  const everything = ({ x, y, r }: View, ez: number) => (Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) / r) * (1 + DEPTH / ez) * 1.06;

  return {
    canvas,
    size(w: number, h: number, ratio: number) {
      (width = w), (height = h);
      gl.setPixelRatio(ratio);
      gl.setSize(w, h);
    },
    /**
     * Makes the things, one a frame so the page keeps scrolling, and draws each one once: that puts
     * its shapes and shaders on the graphics chip before anyone is looking, so nothing hitches later.
     */
    async build() {
      for (const { wall, size = 2.5, build } of THINGS) {
        await new Promise(requestAnimationFrame);
        const { object, play } = build(kit), fitted = kit.group(object), stand = kit.group(fitted);
        play?.(1.2, { x: 0, y: 0 }, 0);
        fit(fitted, size);
        scene.add(stand);
        if (!things.length) await gl.compileAsync(scene, camera);
        gl.render(scene, camera);
        stand.visible = false;
        things.push({ wall, stand, play });
      }
      settle();
      if (gl.getContext().isContextLost()) throw new Error("the graphics chip let go");
    },
    /** The next thing's turn. */
    next() {
      settle();
      before = up;
      up = (up + 1) % things.length;
      since = 0;
      paint(nextFloor, things[up].wall);
      nextFloor.visible = true;
    },
    /** One frame, `dt` seconds after the last. */
    draw(view: View, dt: number) {
      const { look, open, fall } = view;
      since += dt;
      clock += dt;
      if (nextFloor.visible) {
        nextFloor.scale.setScalar(SPECK + outCubic(range(since, 0.05, WALL)));
        if (since > WALL) settle();
      }
      const falling = range(fall, 0.3, 0.95) ** 2.4;
      things.forEach(({ stand, play }, i) => {
        const here = i === up, leaving = i === before && since < OUT;
        stand.visible = (here && since > 0.08) || leaving;
        if (!stand.visible) return;
        const inn = here ? range(since, 0.08, 0.08 + IN) : 1, out = leaving ? range(since, 0, OUT) ** 2 : 0, settled = outCubic(inn);
        stand.scale.setScalar(Math.max(SPECK, outBack(inn) * (1 - out) * (0.86 + open * 0.1) * (1 - range(fall, 0.8, 1) ** 2)));
        stand.position.set(0, Math.sin(clock * 1.9) * 0.025 * (1 - fall), -0.7 * (1 - settled) + 0.1 + open * 0.35 + Math.sin(Math.min(1, fall * 3) * Math.PI) * 0.3 - falling * 26);
        stand.rotation.set(-look.y * 0.4 - falling * 0.7, look.x * 0.6 + Math.sin(clock * 0.9) * 0.16 - (1 - settled) * 2.4 + out * 1.6 + fall * fall * 0.7, falling * 2);
        play?.(here ? since : 9, look, fall);
      });
      // on the way in the eye comes down right over the hole
      const over = outCubic(fall), ez = EYE.z + (EYE_LOW - EYE.z) * over;
      dark.scale.setScalar(SPECK + everything(view, ez) * range(fall, 0.42, 1) ** 2.2);
      render(view, (EYE.x + look.x) * (1 - over), (EYE.y + look.y * 0.8) * (1 - over), ez);
    },
    /** `t` seconds into waiting for /life: the other things fall past, one after another. None sets off after `until`. Returns whether any are still on their way. */
    rain(view: View, t: number, until: number) {
      const lap = things.length * DROP_EVERY;
      things.forEach(({ stand, play }, i) => {
        const turn = (i - up - 1 + things.length) % things.length, start = turn * DROP_EVERY, age = (t - start) % lap, p = age / DROP;
        stand.visible = t >= start && p < 1 && t - age <= until;
        if (!stand.visible) return;
        const side = turn % 2 ? 1 : -1;
        stand.position.set(side * 0.75 * (1 - p) ** 1.4, 2.6 * (1 - p) ** 1.4, 1 - 30 * p ** 2.2);
        stand.rotation.set(0.9 - p * 1.3, side * (0.5 - p), side * (0.6 - p * 2.2));
        stand.scale.setScalar(SPECK + 1 - range(p, 0.8, 1) ** 2);
        play?.(0.9 + age, { x: 0, y: 0 }, 1);
      });
      dark.scale.setScalar(everything(view, EYE_LOW));
      render(view, 0, 0, EYE_LOW);
      return things.some(({ stand }) => stand.visible);
    },
    dispose() {
      kit.dispose();
      for (const m of well) (m.material as THREE.Material).dispose();
      key.dispose();
      gl.dispose();
      gl.forceContextLoss();
    },
  };
}

import { useMemo, useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { Object3D } from "three";

/** All three props stand on the same spot, and three.js also hits hidden things: let the pointer through those. */
function raycast(this: Object3D) {
  return this.visible;
}

/**
 * Hover or tap a prop and it reacts. Spread `handlers` on the prop's group, and call
 * `since(t)` once a frame for the seconds passed since the last poke.
 */
export function usePoke(cooldown = 1.1) {
  const at = useRef(-99), now = useRef(0);
  const handlers = useMemo(() => {
    const poke = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
      e.stopPropagation();
      if (now.current - at.current > cooldown) at.current = now.current;
    };
    return { onPointerEnter: poke, onClick: poke, raycast };
  }, [cooldown]);
  const since = (t: number) => {
    // the scene's clock starts over each time the board comes back on screen
    if (t < now.current) at.current = -99;
    now.current = t;
    return t - at.current;
  };
  return { handlers, since };
}

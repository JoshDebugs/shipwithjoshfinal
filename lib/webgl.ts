let probed: { webgl2: boolean; chip: boolean } | null = null;

/** Asks the browser once, with a canvas it lets go of again: live contexts are limited. */
function probe() {
  if (probed) return probed;
  probed = { webgl2: false, chip: false };
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl) {
      let renderer = String(gl.getParameter(gl.RENDERER));
      // Chrome and Safari only say "WebKit WebGL" there, and the real name here
      const named = renderer === "WebKit WebGL" && gl.getExtension("WEBGL_debug_renderer_info");
      if (named) renderer = String(gl.getParameter(named.UNMASKED_RENDERER_WEBGL));
      probed = { webgl2: true, chip: !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer) };
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {} // blocked: the same as not having it
  return probed;
}

/**
 * Whether this browser can run our three.js scenes. three r163+ needs WebGL2, so a
 * WebGL1-only device counts as "no" and gets a scene's flat version. Browser only.
 */
export const hasWebGL = () => probe().webgl2;

/**
 * Whether a graphics chip does the drawing. Without one (a remote desktop, a virtual machine, a
 * blocked driver) the processor does, and a full-screen scene runs at a few frames a second.
 */
export const hasGraphicsChip = () => probe().chip;

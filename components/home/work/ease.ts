export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Share of a chapter's scroll spent on its wipe. */
export const WIPE = 0.3;
/** A chapter's content shows once its wipe has all but covered the stage, and hides again below this. */
export const SHOW_AT = 0.29;
export const HIDE_AT = 0.27;
/** Where a jump lands: the chapter fully in, its content settled. */
export const LAND_AT = 0.32;

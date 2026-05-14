export const STAGE = { W: 420, H: 820 };

export const PEN = {
  W: 44,
  H: 114,
  SPAWN_INTERVAL_MS: 900,
  SPAWN_COUNT: 1,
  GRAVITY: 0.22,
  // Upward launch velocity range (negative = up). Tuned so peak lands in the
  // upper portion of the 420x820 stage; scaled to viewport at runtime.
  LAUNCH_VY_MIN: -14.5,
  LAUNCH_VY_MAX: -16,
  MAX_DRIFT_VX: 1.2,
  ROT_SPEED: 4,
  // Extra horizontal kick applied to each half when a pen is sliced.
  SLICE_KICK_VX: 2.5,
  SLICE_KICK_VY: -2,
};

export const SLASH = {
  COLOR: "#ffffff",
  // Core (bright center) thickness at the fingertip; tapers to 0 at the tail.
  WIDTH: 6,
  // Outer halo thickness (multiple of WIDTH).
  GLOW_WIDTH_MULT: 4,
  // Gaussian blur radius for the halo, in px.
  GLOW_BLUR: 6,
  LIFETIME_MS: 300,
};

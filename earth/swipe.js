// earth/swipe.js  pure math for the before and after swipe. No DOM, no Three.js. Runs in Node.
// The divider sits at a fraction of the map width (0 = left edge, 1 = right edge). The left side shows 1932, the right side shows now.

export const SWIPE_MIN = 0.04;
export const SWIPE_MAX = 0.96;
export const SWIPE_START = 0.5;

/** Keep the divider inside the map, so both sides stay visible and the handle stays reachable. */
export function clampFrac(f) {
  if (!Number.isFinite(f)) return SWIPE_START;
  return Math.min(SWIPE_MAX, Math.max(SWIPE_MIN, f));
}

/** Pointer x (screen) to divider fraction, for a map that starts at `left` and is `width` wide (all CSS pixels). */
export function pxToFrac(x, left, width) {
  if (!(width > 0)) return SWIPE_START;
  return clampFrac((x - left) / width);
}

/** Divider fraction to its x position inside the map (CSS pixels from the left edge). */
export function fracToPx(f, width) {
  return clampFrac(f) * width;
}

/** The side a screen x falls on: 'past' (left of the divider) or 'now' (right of it). */
export function sideOf(x, left, width, f) {
  return x - left < fracToPx(f, width) ? 'past' : 'now';
}

/**
 * Divider position in drawing-buffer pixels, for a shader that compares with gl_FragCoord.x.
 * gl_FragCoord.x counts from the left edge of the canvas in device pixels.
 */
export function cutoffDevicePx(f, cssWidth, pixelRatio) {
  return fracToPx(f, cssWidth) * (pixelRatio > 0 ? pixelRatio : 1);
}

/** Next fraction for a key press on the handle. Arrow keys move 2 percent (10 with Shift), Home and End jump to the ends. */
export function keyStep(f, key, shift = false) {
  const step = shift ? 0.1 : 0.02;
  if (key === 'ArrowLeft' || key === 'ArrowDown') return clampFrac(f - step);
  if (key === 'ArrowRight' || key === 'ArrowUp') return clampFrac(f + step);
  if (key === 'Home') return SWIPE_MIN;
  if (key === 'End') return SWIPE_MAX;
  return f;
}

/** Share of the map width each side shows, as a whole-number percent pair for screen readers. */
export function sideShares(f) {
  const left = Math.round(clampFrac(f) * 100);
  return { past: left, now: 100 - left };
}

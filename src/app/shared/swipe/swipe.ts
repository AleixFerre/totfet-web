/** Movement before a press counts as a slide or as a scroll, in px. */
const SLOP = 8;
/** Share of the width to slide, up to a limit so that wide cards stay easy. */
const DISTANCE_RATIO = 0.4;
const MAX_DISTANCE = 160;
/** A flick is enough on its own from this speed (px/ms) and distance (px). */
const FLICK_SPEED = 0.5;
const FLICK_DISTANCE = 30;

export type Axis = 'horizontal' | 'vertical';

/** Undefined while the pointer has hardly moved. */
export function getAxis(dx: number, dy: number): Axis | undefined {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP) return undefined;
  return Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
}

/**
 * Whether letting go now completes the swipe. Flicking back towards the start
 * cancels it, however far it had got.
 */
export function isSwipe(dx: number, speed: number, width: number): boolean {
  if (Math.abs(speed) >= FLICK_SPEED) {
    return (
      Math.sign(speed) === Math.sign(dx) && Math.abs(dx) >= FLICK_DISTANCE
    );
  }
  return Math.abs(dx) >= Math.min(width * DISTANCE_RATIO, MAX_DISTANCE);
}

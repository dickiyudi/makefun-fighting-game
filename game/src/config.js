// Ember Clash v3 — shared constants and the seeded random source.
// One place for every number the combat, arena and shots all agree on.
// Change a value here and every system that uses it moves together.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const ROUND_TIME = 60;
export const GRAVITY = 2400;
export const WALK_SPEED = 320;
export const JUMP_VELOCITY = 980;
export const ARENA_LEFT = 56;
export const ARENA_RIGHT = 1224;
export const HIT_STOP_SECONDS = 0.07;
export const COMBO_WINDOW = 1.2;
export const ROUNDS_TO_WIN = 2;

/** Mulberry32: a tiny deterministic PRNG so a seed always replays the same embers. */
export function mulberry32(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

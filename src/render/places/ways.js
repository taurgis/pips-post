/**
 * @file The paths a village can have, as numbers: for every `x`, from which `z` to which. Only the drawing on
 * the ground differs; Pip walks straight to a letter box, and `tests/render/places.test.js` checks that he
 * stays on the path while he does.
 */

/** @typedef {(x: number) => [number, number]} Way the back and the front edge of the path at `x` */

const along = (mid, half) => (/** @type {number} */ x) => /** @type {[number, number]} */ ([mid(x) - half, mid(x) + half]);
const { abs, cos, max, min, sin, sqrt } = Math;

/** An oval square, with a road that leaves it to each side and comes towards you. */
export const SQUARE = { wide: 3.7, z: 1.55, deep: 1.45 };
const square = (x) => {
  const out = abs(x) - SQUARE.wide;
  const road = min(3, 1.75 + max(0, out) * 0.3);
  const half = out < 0 ? SQUARE.deep * sqrt(1 - (x / SQUARE.wide) ** 2) : 0;
  return /** @type {[number, number]} */ ([min(road - 0.42, SQUARE.z - half), max(road + 0.42, SQUARE.z + half)]);
};

/** @type {Record<string, Way>} */
export const WAYS = {
  straight: along(() => 1.75, 0.8),
  square,
  // Round a bay: the ends curve away from you.
  bay: along((x) => 1.95 - 0.12 * min(x * x, 12), 0.85),
  // Round the foot of a hill: the ends come towards you.
  round: along((x) => 1.25 + 0.1 * min(x * x, 14), 0.95),
  // Slanting away.
  away: along((x) => 1.65 - 0.2 * max(-5, min(5, x)), 0.85),
  // A winding path up a slope.
  up: along((x) => 1.55 - 0.5 * sin(x * 0.75), 0.85),
  waves: along((x) => 1.65 + 0.35 * cos(x * 1.25), 0.85),
  // Sharp corners, one way and the other.
  zigzag: along((x) => 1.25 + 0.65 * abs((((x / 2.5 + 1) % 2) + 2) % 2 - 1), 0.92),
};

/** A way that goes no nearer than `most`: in the Town and the City something else begins there. @param {Way} way @returns {Way} */
export const kept = (way, most) => (x) => {
  const [back, face] = way(x);
  return [back, min(face, most)];
};

/** Whether a thing that stands at `x`, `z` and reaches `r` round it is clear of the path and its edge. @param {Way} way */
export const beside = (way, x, z, r) => {
  const [back, face] = way(x);
  return z + r < back - 0.15 || z - r > face + 0.15;
};

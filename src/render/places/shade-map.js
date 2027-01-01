/**
 * @file Where something stands on the ground of a street, read from its shapes: a low point with a high one
 * above it. Kept as a small grid of how dark the ground is there.
 */

import { step } from './tone.js';

/** The grid: how fine, and what it covers. */
const CELL = 0.12;
const [X0, X1] = [-13.2, 13.2];
const [Z0, Z1] = [-8, 8.4];
const WIDE = Math.ceil((X1 - X0) / CELL) + 1;
const DEEP = Math.ceil((Z1 - Z0) / CELL) + 1;
/** One foot for each so large a piece of ground is enough. */
const SPOT = 0.25;
/** The shade of a foot: how far it reaches, how dark it is, and how far it lies to the right. */
const SOFT = { reach: 0.62, much: 1, lean: 0.12 };
/** On pale paving the same reaches past a lamp or a post as a grey smear: there it hugs what stands. */
const PAVED = { reach: 0.3, much: 0.7, lean: 0.04 };

/** @param {import('three').BufferGeometry} ground @returns {[number, number][]} */
function feetOf(ground) {
  const at = ground.attributes.position;
  const up = ground.attributes.normal;
  const key = (x, z) => `${Math.round(x / SPOT)},${Math.round(z / SPOT)}`;
  const high = new Set();
  for (let i = 0; i < at.count; i += 1) {
    if (at.getY(i) <= 0.3 || at.getZ(i) <= -6.4) continue;
    for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) high.add(key(at.getX(i) + a * SPOT, at.getZ(i) + b * SPOT));
  }
  const feet = new Map();
  for (let i = 0; i < at.count; i += 1) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
    if (y < 0.24 && y > -0.2 && up.getY(i) < 0.95 && z > -6.4 && high.has(key(x, z))) feet.set(key(x, z), [x, z]);
  }
  return [...feet.values()];
}

/**
 * @param {import('three').BufferGeometry} ground all that stands still, the field too
 * @param {boolean} [paved]
 */
export function shadeMap(ground, paved) {
  const { reach, much: dark, lean } = paved ? PAVED : SOFT;
  const map = new Float32Array(WIDE * DEEP);
  for (const [fx, fz] of feetOf(ground)) {
    // The sun stands front left, so the shade lies a little to the right and back.
    const [cx, cz] = [fx + lean, fz - 0.04];
    const [i0, i1] = [Math.max(0, Math.floor((cx - reach - X0) / CELL)), Math.min(WIDE - 1, Math.ceil((cx + reach - X0) / CELL))];
    const [k0, k1] = [Math.max(0, Math.floor((cz - reach - Z0) / CELL)), Math.min(DEEP - 1, Math.ceil((cz + reach - Z0) / CELL))];
    for (let k = k0; k <= k1; k += 1) {
      for (let i = i0; i <= i1; i += 1) {
        const much = dark * (1 - step(0.05, reach, Math.hypot(X0 + i * CELL - cx, (Z0 + k * CELL - cz) * 1.2)));
        if (much > map[k * WIDE + i]) map[k * WIDE + i] = much;
      }
    }
  }
  const cell = (i, k) => (i < 0 || k < 0 || i >= WIDE || k >= DEEP ? 0 : map[k * WIDE + i]);
  return {
    /** How dark, 0 to 1, between the four points of the grid round this one. */
    at(x, z) {
      const [u, v] = [(x - X0) / CELL, (z - Z0) / CELL];
      const [i, k] = [Math.floor(u), Math.floor(v)];
      const [a, b] = [u - i, v - k];
      return (cell(i, k) * (1 - a) + cell(i + 1, k) * a) * (1 - b) + (cell(i, k + 1) * (1 - a) + cell(i + 1, k + 1) * a) * b;
    },
    /** Whether anything stands in or near this piece of ground. */
    any(x0, x1, z0, z1) {
      for (let k = Math.floor((z0 - Z0) / CELL); k <= Math.ceil((z1 - Z0) / CELL); k += 1) {
        for (let i = Math.floor((x0 - X0) / CELL); i <= Math.ceil((x1 - X0) / CELL); i += 1) if (cell(i, k) > 0.04) return true;
      }
      return false;
    },
  };
}

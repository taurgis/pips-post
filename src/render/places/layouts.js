/**
 * @file Where the three houses of a village stand: not always in a straight row. The letter boxes stay on
 * the ground, so Pip's way stays flat: a house that stands higher has its box at the foot of its bank.
 */

import { cyl, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';

/**
 * @typedef {Object} Spot one house
 * @property {number} y how high its bank is
 * @property {number} z further back (below 0) or nearer to the path
 * @property {number} turn which way it faces, in radians
 */

const at = (y = 0, z = 0, turn = 0) => ({ y, z, turn });

/** From left to right. @type {Record<string, Spot[]>} */
export const LAYOUTS = {
  row: [at(), at(), at()],
  // Round a little square: the middle one further back, the others turned towards each other.
  square: [at(0, 0.25, 0.34), at(0, -0.35), at(0, 0.25, -0.34)],
  // A bend that comes forward.
  bay: [at(0, -0.3, -0.3), at(0, 0.25), at(0, -0.3, 0.3)],
  // A street that runs away from you.
  away: [at(0, 0.25, 0.24), at(0, -0.05, 0.24), at(0, -0.35, 0.24)],
  // Up a slope, or down it.
  up: [at(0, 0.2, 0.12), at(0.35, -0.05), at(0.68, -0.3, -0.12)],
  down: [at(0.68, -0.3, 0.12), at(0.35, -0.05), at(0, 0.2, -0.12)],
  // The middle one on a hill.
  knoll: [at(0, 0.2, 0.26), at(0.65, -0.3), at(0, 0.2, -0.26)],
  // Every house on a hump of its own.
  humps: [at(0.45, -0.15, 0.2), at(0, 0.2, -0.05), at(0.62, -0.25, -0.22)],
};

/** A bank of earth with steps up to the door. @returns {(y: number) => import('three').BufferGeometry[]} */
export const banked = (side, top) => (y) => [
  block([0, y / 2 - 0.02, -0.02], [2.24, y, 1.5], 0.16, side),
  slab({ c: [0, y - 0.02, 0], size: [2.28, 0.09, 1.56] }, soft(top)),
  ...[0, 1, 2].map((i) => {
    const high = (y * (3 - i)) / 4;
    return slab({ c: [-0.38, high / 2, 0.79 + i * 0.13], size: [0.6, high, 0.14] }, soft(top));
  }),
];

/** Tall stilts and a plank floor, for the huts in the trees. @param {number} y */
export const stilted = (y) => [
  ...[-0.86, 0, 0.86].flatMap((x) => [-0.45, 0.5].map((z) => cyl({ c: [x, y / 2, z], r: 0.075, len: y, sides: 6 }, soft('#7b4f37')))),
  block([0, y - 0.03, 0.02], [2.04, 0.09, 1.34], 0.02, '#a9794f'),
  // Thin pieces are plain slabs: nobody sees a rounded edge on them, and it costs nine times as much.
  ...[-0.56, -0.2].map((x) => slab({ c: [x, y / 2, 0.82], size: [0.045, y + 0.04, 0.045] }, soft('#a9794f'))),
  ...Array.from({ length: Math.round(y / 0.13) }, (_, i) => slab({ c: [-0.38, 0.1 + i * 0.13, 0.82], size: [0.36, 0.04, 0.03] }, soft('#a9794f'))),
];

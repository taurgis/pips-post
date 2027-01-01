/** @file The Village: small houses with a chimney, a lawn, the path and round trees. */

import { blob, cyl, merge, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';
import { banked } from './layouts.js';
import { faraway } from './village-far.js';
import { land } from './villages/parts.js';

const LEAVES = [12, 8];
const walls = ['#ffd9a0', '#bfe3f2', '#ffc3b5', '#d9efb4', '#f3d0ee', '#fff0c2'];
const roofs = ['#e4573d', '#4f8fb8', '#d9743a', '#3f9a8c', '#8c6bb8', '#e4573d'];

/** House number `kind`, 0 to 5. Its front is at z = 0.6; the number plate goes above the door. @param {number} kind */
const house = (kind) => merge([
  block([0, 0.75, 0], [1.7, 1.5, 1.2], 0.1, walls[kind]),
  block([0, 1.55, 0], [2, 0.2, 1.5], 0.08, roofs[kind]),
  block([0, 1.76, 0], [1.6, 0.26, 1.15], 0.1, roofs[kind]),
  block([0, 1.98, 0], [1.1, 0.24, 0.8], 0.1, roofs[kind]),
  block([0.5, 2.05, -0.1], [0.24, 0.6, 0.24], 0.05, '#b9774a'),
  block([-0.4, 0.42, 0.6], [0.48, 0.82, 0.1], 0.05, '#7a4a35'),
  block([0.38, 0.6, 0.6], [0.46, 0.4, 0.08], 0.04, '#fff7cf'),
  block([0.38, 0.36, 0.64], [0.56, 0.12, 0.16], 0.04, '#8fce62'),
]);

/** Where the trees stand: x, z and size. */
const TREES = [
  [-5.6, -2.8, 1], [-2.6, -3.4, 0.95], [0.3, -3.6, 1.05], [3.2, -3.4, 0.95], [5.9, -2.7, 1],
  [-7.4, -2.6, 0.9], [7.5, -2.6, 0.9], [-9, -3.4, 1.1], [9, -3.4, 1.1], [-5, 4.4, 0.7], [5, 4.4, 0.7],
];
const GREENS = ['#5fb552', '#74c65c', '#69bd57'];

const tree = ([x, z, s], i) => [
  cyl({ c: [x, 0.3 * s, z], r: 0.12 * s, len: 0.6 * s, sides: 7 }, soft('#8a5a3c')),
  blob({ c: [x, 1.05 * s, z], r: [0.72 * s, 0.68 * s, 0.72 * s], seg: LEAVES }, soft(GREENS[i % 3])),
  blob({ c: [x + 0.32 * s, 1.5 * s, z], r: [0.42 * s, 0.4 * s, 0.42 * s], seg: LEAVES }, soft(GREENS[(i + 1) % 3])),
];

/** Where the hills and the far houses stand. The lawn runs on a little behind them. */
const END = -7;
/** Little bunches of flowers on the lawn before the path: x and z. */
const FLOWERS = [[-3.1, 4], [-1.9, 5.4], [-0.4, 4.3], [0.9, 6], [1.9, 4.6], [3.2, 5.5], [-6.4, 4.4], [7.4, 4.2]];
const PETALS = ['#fff7e6', '#ffd34d', '#f49ab4'];

/** Three daisies, seen from above: three crossed petals and a heart each. */
const flowers = ([x, z], i) => [[0, 0], [0.34, 0.16], [-0.18, 0.32]].flatMap(([dx, dz]) => [
  ...[0, 1.05, 2.1].map((turn) => slab({ c: [x + dx, 0.05, z + dz], size: [0.26, 0.02, 0.085], rot: [0, turn, 0] }, soft(PETALS[i % 3]))),
  slab({ c: [x + dx, 0.07, z + dz], size: [0.085, 0.02, 0.085], rot: [0, 0.8, 0] }, soft('#e8862a')),
]);

/** Grass, the path, the flowers, the trees and what is far off: one drawing, and it never moves. */
const ground = (way) => merge([
  ...land('#a9d08e', '#d9b98a', '#fbe9c8', way),
  ...TREES.flatMap(tree),
  ...FLOWERS.flatMap(flowers),
  ...faraway(END),
]);

/**
 * @typedef {Object} Place what one area of the street looks like
 * @property {string[]} walls one colour for each kind of house
 * @property {string[]} roofs the colour of each kind's roof
 * @property {(kind: number) => import('three').BufferGeometry} house one house
 * @property {(way?: import('./ways.js').Way) => import('three').BufferGeometry} ground all that stands still; a
 *   village draws its path the way it is asked to
 * @property {string} sky the colour behind everything
 * @property {number} high how high the camera must see, without a bank
 * @property {number} wide how far to each side, with three houses in a row
 * @property {(y: number) => import('three').BufferGeometry[]} [base] what a house stands on when it is higher
 * @property {boolean} [shore] a sea meets the sand at the back: dressing the ground adds foam (`shore.js`)
 * @property {boolean} [paved] the ground is paving (the Town and the City): what stands on it throws a small shade
 */

/** @type {Place} */
export const village = { walls, roofs, house, ground, sky: '#bfe9f8', high: 2.3, wide: 3.45, base: banked('#d9b98a', '#a9d08e') };

/** @file The tree huts: huts on stilts with thatch and a ladder, in a jungle of big leaves and vines. */

import { merge } from 'pips-engine/look/geo.js';
import { stilted } from '../layouts.js';
import { WAYS } from '../ways.js';
import { FAR, blob, block, cyl, flat, front, hill, land, palm, soft, villageOf } from './parts.js';

const walls = ['#d9a862', '#c98f55', '#e2b877', '#b98253', '#d29a6a', '#c9a35a'];
const roofs = ['#8f7a32', '#7a6a2f', '#a58a3a', '#6f6a35', '#9a7430', '#857a3f'];
const WOOD = '#7b4f37';

const house = (kind) => merge([
  // Stilts, with the floor above the ground.
  ...[-0.76, 0, 0.76].map((x) => cyl({ c: [x, 0.19, 0.4], r: 0.08, len: 0.38, sides: 6 }, soft(WOOD))),
  block([0, 0.4, 0.02], [1.94, 0.1, 1.3], 0.02, WOOD),
  block([0, 0.96, -0.05], [1.56, 1.04, 1.04], 0.12, walls[kind]),
  ...[-0.56, -0.02, 0.56].map((x) => flat([x, 0.96, 0.475], [0.025, 1.0, 0.01], WOOD)),
  // A tall hat of thatch with a ragged edge.
  cyl({ c: [0, 1.86, 0], r: 1.12, top: 0.04, len: 0.92, sides: 12 }, soft(roofs[kind])).scale(1, 1, 0.66),
  ...Array.from({ length: 13 }, (_, i) => flat([-0.96 + i * 0.16, 1.4 - (i % 2) * 0.05, 0.6 - Math.abs(i - 6) * 0.035], [0.11, 0.2, 0.04], roofs[kind], [0, 0, (i % 2 ? 0.18 : -0.18)])),
  blob({ c: [0, 2.28, 0], r: [0.1, 0.08, 0.1], seg: [6, 4] }, soft(WOOD)),
  block([-0.4, 0.83, 0.47], [0.44, 0.76, 0.08], 0.1, WOOD),
  cyl({ c: [0.34, 0.98, 0.49], r: 0.2, len: 0.06, axis: 'z', sides: 12 }, soft(WOOD)),
  cyl({ c: [0.34, 0.98, 0.51], r: 0.14, len: 0.06, axis: 'z', sides: 12 }, soft('#5a3a2a')),
  // The ladder.
  ...[-0.56, -0.24].map((x) => flat([x, 0.22, 0.7], [0.045, 0.48, 0.045], '#a9794f')),
  ...[0.1, 0.24, 0.38].map((y) => flat([-0.4, y, 0.71], [0.34, 0.04, 0.03], '#a9794f')),
]);

/** A bunch of big leaves. */
const leaves = ([x, z, s]) => [-1.2, -0.6, 0, 0.6, 1.2].map((turn, i) => blob({
  c: [x + Math.sin(turn) * 0.4 * s, Math.cos(turn) * 0.42 * s, z + (i % 2) * 0.1],
  r: [0.14 * s, 0.5 * s, 0.07 * s], seg: [6, 5], rot: [0, 0, -turn],
}, soft(i % 2 ? '#3f9a52' : '#57b45c')));

const bananas = (x, z) => [0, 1, 2].map((i) => blob({ c: [x + i * 0.11, 0.09, z + i * 0.03], r: [0.07, 0.07, 0.24], seg: [7, 5], rot: [0, -0.4 + i * 0.4, 0] }, soft('#ffd23a')));

/** A vine that hangs from above, with leaves. */
const vine = (x, long) => [
  front([[3.6 - long, 0.025], [4.6, 0.025]], x, FAR + 0.6, '#3f7a3f'),
  ...Array.from({ length: Math.round(long / 0.35) }, (_, i) => front([[3.6 - long + i * 0.35, 0], [3.68 - long + i * 0.35, 0.12], [3.8 - long + i * 0.35, 0]], x + (i % 2 ? 0.1 : -0.1), FAR + 0.61, '#57a84f')),
];

const ground = (way = WAYS.straight) => merge([
  ...land('#6fae58', '#7a5a3f', '#a9805a', way),
  ...[[-9, 4.6, 2.6], [-2.4, 3.6, 2.2], [3.8, 4.2, 2.8], [10, 4.4, 2.4]].map(([x, wide, high]) => hill(x, FAR - 0.6, wide, high, '#3f7f5f')),
  ...[[-5.8, 3, 1.5], [0.8, 3.2, 1.3], [7, 3.2, 1.6]].map(([x, wide, high]) => hill(x, FAR - 0.2, wide, high, '#4f9a5c')),
  ...vine(-3.6, 1.6), ...vine(-1.2, 0.9), ...vine(1.5, 1.2), ...vine(3.9, 1.8), ...vine(-6.6, 1.1), ...vine(7, 1.3),
  ...[[-3.4, -2.3, 1.2], [3.5, -2.5, 1.3], [0.2, -3.2, 1], [-6, -3, 1.4], [6.4, -2.8, 1.2], [-2.6, 4.6, 0.9], [2.7, 4.3, 1], [5.6, 5.2, 0.8], [-5, 3.8, 1]].flatMap(leaves),
  ...[[-8, -2.6, 1.3], [8.6, -3, 1.3]].flatMap(palm),
  ...bananas(1.1, 5.2), ...bananas(-0.9, 4.3),
  // Planks: the path is a walk of boards.
  ...Array.from({ length: 41 }, (_, i) => {
    const x = -8 + i * 0.4;
    const [back, face] = way(x);
    return flat([x, 0.018, (back + face) / 2], [0.03, 0.006, face - back], '#8a5f40');
  }),
  // Stepping stones.
  ...[[-1.5, 5.8], [-0.5, 5.2], [0.3, 4.4]].map(([x, z]) => cyl({ c: [x, 0.03, z], r: 0.26, len: 0.06, sides: 9 }, soft('#b8b09a'))),
]);

export const treehuts = villageOf({ walls, roofs, house, ground, sky: '#c6ecd9', base: stilted });

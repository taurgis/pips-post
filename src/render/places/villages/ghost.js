/** @file The ghost village, at dusk: crooked houses with pointed roofs, a big moon, pumpkins and friendly ghosts. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, front, hill, land, prism, soft, villageOf } from './parts.js';

const walls = ['#c3bce3', '#aecdd0', '#d6bcd6', '#bfccae', '#d3c7b4', '#b2bbe0'];
const roofs = ['#5a4a80', '#3f6580', '#74486c', '#4f6b52', '#7a5a4a', '#434f86'];
const GLOW = '#ffd65a';
const INK = '#2f2a4a';
const WOOD = '#4d4266';

const house = (kind) => {
  const roof = roofs[kind];
  const lean = kind % 2 ? -1 : 1;
  return merge([
    prism([[-0.82, 0], [0.82, 0], [0.82 + 0.07 * lean, 1.5], [-0.82 + 0.07 * lean, 1.5]], -0.6, 0.6, walls[kind]),
    // A roof like a witch's hat: a round brim, a tall cone and its tip bent over.
    cyl({ c: [0, 1.46, 0], r: 1.14, len: 0.08, sides: 18 }, soft(roof)).scale(1, 1, 0.62),
    cyl({ c: [0, 1.79, 0], r: 0.84, top: 0.27, len: 0.6, sides: 14 }, soft(roof)).scale(1, 1, 0.66),
    cyl({ c: [0.14 * lean, 2.2, 0], r: 0.25, top: 0, len: 0.5, sides: 8, rot: [0, 0, -0.8 * lean] }, soft(roof)),
    block([-0.7 * lean, 1.74, -0.1], [0.19, 0.5, 0.19], 0.03, roof),
    // A door with a round top.
    block([-0.4, 0.36, 0.6], [0.46, 0.7, 0.1], 0.04, WOOD),
    cyl({ c: [-0.4, 0.71, 0.6], r: 0.23, len: 0.09, axis: 'z', sides: 14 }, soft(WOOD)),
    blob({ c: [-0.27, 0.42, 0.67], r: [0.035, 0.035, 0.03], seg: [6, 4] }, soft(GLOW)),
    // A round window that glows.
    cyl({ c: [0.34, 0.66, 0.6], r: 0.27, len: 0.08, axis: 'z', sides: 16 }, soft(roof)),
    cyl({ c: [0.34, 0.66, 0.62], r: 0.2, len: 0.08, axis: 'z', sides: 16 }, soft(GLOW)),
    flat([0.34, 0.66, 0.665], [0.4, 0.035, 0.01], roof),
    flat([0.34, 0.66, 0.665], [0.035, 0.4, 0.01], roof),
  ]);
};

/** A bare tree with curled branches. */
const tree = ([x, z, s]) => [
  cyl({ c: [x, 0.55 * s, z], r: 0.14 * s, top: 0.07 * s, len: 1.1 * s, sides: 6 }, soft(WOOD)),
  ...[[-0.3, 1.1, 0.9], [0.3, 1.25, -0.8], [-0.14, 1.45, 0.35]].map(([dx, y, turn]) => cyl(
    { c: [x + dx * s, y * s, z], r: 0.055 * s, top: 0.02 * s, len: 0.7 * s, sides: 5, rot: [0, 0, turn] }, soft(WOOD),
  )),
];

const pumpkin = ([x, z, s]) => [
  blob({ c: [x, 0.24 * s, z], r: [0.34 * s, 0.26 * s, 0.28 * s], seg: [10, 7] }, soft('#f08a2e')),
  cyl({ c: [x, 0.54 * s, z], r: 0.045 * s, len: 0.14 * s, sides: 5 }, soft('#5f8a4a')),
  ...[-0.11, 0.11].map((at) => flat([x + at * s, 0.32 * s, z + 0.28 * s], [0.06 * s, 0.07 * s, 0.02], INK)),
  flat([x, 0.17 * s, z + 0.29 * s], [0.18 * s, 0.045 * s, 0.02], INK),
  ...[-0.1, 0.1].map((at) => flat([x + at * s, 0.19 * s, z + 0.29 * s], [0.04 * s, 0.05 * s, 0.02], INK)),
];

/** A little ghost who smiles. */
const ghost = ([x, z, s]) => [
  blob({ c: [x, 0.62 * s, z], r: [0.27 * s, 0.3 * s, 0.22 * s], seg: [10, 8] }, soft('#fdfcff')),
  cyl({ c: [x, 0.36 * s, z], r: 0.33 * s, top: 0.26 * s, len: 0.5 * s, sides: 10 }, soft('#fdfcff')),
  ...[-0.24, 0, 0.24].map((at) => blob({ c: [x + at * s, 0.11 * s, z + 0.1 * s], r: [0.12 * s, 0.09 * s, 0.14 * s], seg: [6, 4] }, soft('#fdfcff'))),
  ...[-0.09, 0.09].map((at) => blob({ c: [x + at * s, 0.66 * s, z + 0.22 * s], r: [0.04 * s, 0.055 * s, 0.03], seg: [6, 4] }, soft(INK))),
  flat([x, 0.53 * s, z + 0.245 * s], [0.11 * s, 0.035 * s, 0.015], INK),
];

const bat = (x, y, z) => [
  disc(x, y, z, 0.09, INK),
  ...[-1, 1].map((side) => front([[y - 0.02, 0.14], [y + 0.1, 0.02]], x + side * 0.2, z, INK)),
];

const ground = (way) => merge([
  ...land('#9d95c4', '#8a80b0', '#d5cde6', way),
  // The moon and bats, then dark hills.
  disc(2.3, 2.3, FAR - 0.9, 0.95, '#fff2bd'),
  disc(2.6, 2.55, FAR - 0.85, 0.16, '#f2dfa0'),
  disc(2.05, 2.05, FAR - 0.85, 0.11, '#f2dfa0'),
  ...bat(-1.4, 2.2, FAR - 0.4), ...bat(-0.5, 1.9, FAR - 0.4), ...bat(4.4, 2.1, FAR - 0.4), ...bat(-6, 2.3, FAR - 0.4),
  ...[[-9, 5, 1.9], [-2.6, 4.2, 1.7], [4, 5.2, 1.5], [10.5, 5, 2]].map(([x, wide, high]) => hill(x, FAR - 0.5, wide, high, '#4c4584')),
  ...[[-6, 4.4, 1], [1, 4.6, 0.85], [7.4, 4.2, 1.15]].map(([x, wide, high]) => hill(x, FAR - 0.2, wide, high, '#635c99')),
  ...[[-3.3, -2.4, 1.1], [0.4, -3.4, 0.95], [3.4, -2.8, 1.15], [-6.4, -2.6, 1], [6.6, -2.4, 1], [-9, -3.4, 1.1], [9, -3.4, 1.1], [5.2, 4.4, 0.8]].flatMap(tree),
  ...[[-1.6, -2.2, 1], [1.7, -2.4, 0.8], [-2.5, 4.2, 0.9], [-1.9, 4.7, 0.65], [2.6, 5.2, 0.85], [-5.4, 4.4, 0.9], [7.4, 4.4, 1]].flatMap(pumpkin),
  ...[[0.9, 4.6, 0.9], [-3.6, 5.6, 0.75], [5.4, -2.2, 1]].flatMap(ghost),
]);

export const ghostVillage = villageOf({ walls, roofs, house, ground, sky: '#8d92cc', base: banked('#4c4584', '#635c99') });

/** @file The pirates: houses that are the back of a ship, with a mast and a sail, barrels and a chest. */

import { merge, ring } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { WAYS } from '../ways.js';
import { FAR, blob, block, cyl, disc, flat, front, land, palm, prism, soft, villageOf } from './parts.js';

const walls = ['#b9774f', '#c98d5a', '#a86848', '#d09a62', '#9f6a4a', '#c2845a'];
const roofs = ['#c0453a', '#3f6fae', '#3f8a5a', '#8a5aa8', '#c98a2e', '#2f8f9a'];
const WOOD = '#6f4a36';
const SAIL = '#fff6e2';

const house = (kind) => merge([
  // The hull: wider at the top than at the keel.
  prism([[-0.72, 0], [0.72, 0], [0.98, 0.7], [1.06, 1.38], [-1.06, 1.38], [-0.98, 0.7]], -0.6, 0.6, walls[kind]),
  ...[0.3, 0.62, 0.94].map((y) => flat([0, y, 0.605], [1.5 + y * 0.6, 0.03, 0.01], WOOD)),
  block([0, 1.4, 0.02], [2.24, 0.12, 1.3], 0.03, roofs[kind]),
  // The mast and its striped sail.
  cyl({ c: [0, 1.89, -0.3], r: 0.06, len: 0.94, sides: 7 }, soft(WOOD)),
  block([0, 1.86, -0.2], [1.62, 0.66, 0.06], 0.02, SAIL),
  ...[-0.54, 0, 0.54].map((x) => flat([x, 1.86, -0.16], [0.26, 0.66, 0.01], roofs[kind])),
  flat([0, 2.21, -0.19], [1.74, 0.06, 0.08], WOOD),
  prism([[0.04, 2.38], [0.44, 2.31], [0.04, 2.22]], -0.31, -0.29, '#3b3a44'),
  block([-0.36, 0.42, 0.62], [0.46, 0.8, 0.08], 0.14, WOOD),
  // Two portholes.
  ...[0.22, 0.6].flatMap((x) => [
    ring({ c: [x, 0.76, 0.62], radius: 0.13, tube: 0.04, seg: [5, 12] }, soft('#ffd23a')),
    cyl({ c: [x, 0.76, 0.6], r: 0.12, len: 0.03, axis: 'z', sides: 12 }, soft('#8fd0f0')),
  ]),
]);

const barrel = ([x, z, s]) => [
  blob({ c: [x, 0.34 * s, z], r: [0.29 * s, 0.4 * s, 0.29 * s], seg: [10, 8] }, soft('#a9744a')),
  ...[0.18, 0.5].map((y) => cyl({ c: [x, y * s, z], r: 0.29 * s, len: 0.05, sides: 10 }, soft('#55586a'))),
  cyl({ c: [x, 0.72 * s, z], r: 0.2 * s, len: 0.04, sides: 10 }, soft(WOOD)),
];

const chest = (x, z) => [
  block([x, 0.2, z], [0.8, 0.4, 0.46], 0.04, WOOD),
  cyl({ c: [x, 0.4, z - 0.2], r: 0.23, len: 0.8, axis: 'x', sides: 10 }, soft('#7a5238')),
  ...[-0.28, 0.28].map((at) => flat([x + at, 0.22, z + 0.235], [0.07, 0.42, 0.01], '#ffd23a')),
  block([x, 0.34, z + 0.25], [0.14, 0.16, 0.05], 0.02, '#ffd23a'),
  ...[[-0.6, 0.1], [-0.5, 0.35], [0.6, 0.2], [0.72, 0.4], [0.5, 0.45]].map(([dx, dz]) => cyl({ c: [x + dx, 0.03, z + dz], r: 0.1, len: 0.05, sides: 9 }, soft('#ffd23a'))),
];

const ground = (way = WAYS.straight) => merge([
  ...land('#efd596', '#6f4a36', '#c99a66', way),
  // Planks: the path is a jetty.
  ...Array.from({ length: 37 }, (_, i) => {
    const x = -9 + i * 0.5;
    const [back, face] = way(x);
    return flat([x, 0.018, (back + face) / 2], [0.025, 0.006, face - back], '#8a5f40');
  }),
  flat([0, 0.006, -5.3], [90, 0.01, 3.4], '#3f9ac4'),
  ...[[-4, -4.3], [1, -5.1], [5, -4.6], [-7, -5.8], [8, -5.9]].map(([x, z]) => flat([x, 0.014, z], [2.2, 0.008, 0.08], '#eafaff')),
  disc(-3.6, 2.8, FAR - 1, 0.5, '#ffd27a'),
  // The pirate ship.
  front([[0.1, 0.9], [0.62, 1.45]], 2.2, FAR + 0.4, '#7a4a36'),
  front([[0.62, 1.5], [0.76, 1.5]], 2.2, FAR + 0.41, '#c98d5a'),
  ...[-0.55, 0.6].flatMap((at) => [
    front([[0.7, 0.04], [2.7, 0.03]], 2.2 + at, FAR + 0.39, '#6f4a36'),
    front([[1.05, 0.52], [1.75, 0.42]], 2.2 + at, FAR + 0.42, SAIL),
    front([[1.9, 0.36], [2.45, 0.26]], 2.2 + at, FAR + 0.43, SAIL),
  ]),
  front([[2.7, 0.22], [2.92, 0.22]], 1.83, FAR + 0.4, '#3b3a44'),
  // An island.
  front([[0, 1.9], [0.3, 1.2], [0.45, 0]], -5.6, FAR + 0.6, '#e2bd7a'),
  ...palm([-5.8, FAR + 0.7, 1]),
  ...[[-6.4, -2.9, 1.2], [6.4, -3, 1.2]].flatMap(palm),
  ...[[-3.2, -2.3, 1], [-2.7, -2.5, 0.8], [3.4, -2.4, 1.1], [-2.6, 4.4, 1], [-2, 4.9, 0.75], [5.4, 4.3, 1]].flatMap(barrel),
  ...chest(1.4, 4.6),
]);

export const pirates = villageOf({ walls, roofs, house, ground, shore: true, sky: '#bfe6f5', base: banked('#6f4a36', '#c99a66') });

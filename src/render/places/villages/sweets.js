/** @file The sweets: houses like cakes with a cherry on top, candyfloss clouds, lollipops and candy canes. */

import { merge, ring } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, hill, land, soft, villageOf } from './parts.js';

const walls = ['#e8b06a', '#d99a5a', '#f0c884', '#c98a54', '#e2a870', '#edbc7a'];
const roofs = ['#f08fb4', '#8fd0c2', '#b79ae0', '#f8d9a0', '#8fc4f0', '#d98a7a'];
const ICING = '#fff6ee';

const house = (kind) => merge([
  // The paper round a cake, with folds.
  cyl({ c: [0, 0.68, 0], r: 0.78, top: 0.94, len: 1.36, sides: 18 }, soft(walls[kind])).scale(1, 1, 0.68),
  ...[-0.72, -0.48, 0.48, 0.72].map((x) => flat([x, 0.68, 0.52 - Math.abs(x) * 0.2], [0.05, 1.34, 0.02], '#b97a44')),
  // Three swirls of cream and a cherry.
  blob({ c: [0, 1.45, 0], r: [1.08, 0.3, 0.68], seg: [14, 7] }, soft(roofs[kind])),
  blob({ c: [0, 1.82, 0], r: [0.8, 0.28, 0.52], seg: [10, 6] }, soft(roofs[kind])),
  blob({ c: [0, 2.1, 0], r: [0.46, 0.22, 0.34], seg: [12, 7] }, soft(roofs[kind])),
  blob({ c: [0, 2.25, 0], r: [0.13, 0.12, 0.13], seg: [8, 6] }, soft('#e23a4a')),
  ...[[-0.86, 1.52], [0.82, 1.48], [-0.62, 1.86], [0.66, 1.84], [-0.3, 2.12], [0.34, 2.1]].map(([x, y], i) => flat([x, y, 0.56 - Math.abs(x) * 0.12], [0.14, 0.05, 0.05], ['#ffd23a', '#4fb4ff', '#5fd36a'][i % 3], [0, 0, i * 0.9])),
  block([-0.34, 0.4, 0.6], [0.46, 0.78, 0.1], 0.18, '#8a4f36'),
  blob({ c: [-0.22, 0.42, 0.68], r: [0.04, 0.04, 0.03], seg: [6, 4] }, soft('#ffd23a')),
  ring({ c: [0.34, 0.64, 0.6], radius: 0.19, tube: 0.06, seg: [5, 12] }, soft(ICING)),
  cyl({ c: [0.34, 0.64, 0.57], r: 0.18, len: 0.04, axis: 'z', sides: 16 }, soft('#bfe6f5')),
]);

const lollipop = ([x, z, s, colour]) => [
  cyl({ c: [x, 0.45 * s, z], r: 0.05 * s, len: 0.9 * s, sides: 6 }, soft(ICING)),
  cyl({ c: [x, 1.18 * s, z], r: 0.42 * s, len: 0.14 * s, axis: 'z', sides: 14 }, soft(colour)),
  ring({ c: [x, 1.18 * s, z + 0.08 * s], radius: 0.24 * s, tube: 0.045 * s, seg: [4, 10] }, soft(ICING)),
  blob({ c: [x, 1.18 * s, z + 0.08 * s], r: [0.08 * s, 0.08 * s, 0.05], seg: [6, 4] }, soft(ICING)),
];

const cane = ([x, z, s]) => [
  ...[0, 1, 2, 3, 4].map((i) => cyl({ c: [x, (0.09 + i * 0.18) * s, z], r: 0.07 * s, len: 0.18 * s, sides: 7 }, soft(i % 2 ? ICING : '#e23a4a'))),
  ring({ c: [x + 0.16 * s, 0.9 * s, z], radius: 0.16 * s, tube: 0.07 * s, arc: Math.PI, seg: [7, 8] }, soft('#e23a4a')),
];

/** A cloud of candyfloss on a stick. */
const floss = (x, y, colour) => [[-0.34, 0, 0.36], [0.3, 0.02, 0.4], [0, 0.24, 0.42]].map(([dx, dy, r], i) => disc(x + dx, y + dy, FAR - 0.9 + i * 0.01, r, colour));

const ground = (way) => merge([
  ...land('#c9ecd8', '#e59ab8', '#ffd9e6', way),
  ...floss(-3.2, 2.6, '#ffb7d0'), ...floss(1.2, 3.1, '#cdb4f5'), ...floss(4.4, 2.4, '#ffb7d0'), ...floss(-7, 3, '#cdb4f5'), ...floss(8, 3, '#ffb7d0'),
  ...[[-9, 5, 1.7], [-2.4, 4.4, 1.3], [3.8, 5, 1.8], [10, 4.6, 1.5]].map(([x, wide, high]) => hill(x, FAR - 0.5, wide, high, '#f4a8c4')),
  ...[[-5.6, 4, 0.9], [1, 4.4, 0.75], [7, 4, 1]].map(([x, wide, high]) => hill(x, FAR - 0.2, wide, high, '#c89ae0')),
  ...[[-3.4, -2.5, 1.1, '#f08fb4'], [0.2, -3.4, 0.9, '#8fc4f0'], [3.4, -2.6, 1.15, '#ffd23a'], [-6.4, -2.6, 1, '#8fd0c2'], [6.6, -2.4, 1.1, '#b79ae0'], [2.4, 4.6, 0.9, '#f08a5a'], [-5, 4.4, 0.8, '#8fc4f0']].flatMap(lollipop),
  ...[[-2.3, 4.3, 1], [-1.7, 5.1, 0.75], [4.8, 3.9, 0.9], [-8.4, -2.4, 1.3], [8.6, -3, 1.2]].flatMap(cane),
  ...[[-0.8, 4.4], [0.3, 5.6], [1.2, 4.1], [-3.6, 5.6], [3.6, 5.4], [0.9, 4.9], [-3.3, 3.8]].map(([x, z], i) => blob({ c: [x, 0.07, z], r: [0.15, 0.09, 0.11], seg: [9, 6] }, soft(['#e23a4a', '#ffd23a', '#4fb4ff', '#5fd36a'][i % 4]))),
]);

export const sweets = villageOf({ walls, roofs, house, ground, sky: '#ffe3ef', base: banked('#e59ab8', '#ffd9e6') });

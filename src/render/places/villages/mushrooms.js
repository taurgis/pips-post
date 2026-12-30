/** @file The mushrooms: houses under a great spotted cap, giant ferns, berries and snail shells. */

import { merge, ring } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, flat, front, hill, land, soft, villageOf } from './parts.js';

const walls = ['#f7ead0', '#f2e2c4', '#fbf0da', '#ecdcc0', '#f6e6d0', '#f0e4cc'];
const roofs = ['#d9483a', '#c2603a', '#a85a9a', '#d98a2e', '#b8404f', '#7a62b0'];
const WOOD = '#8a5a3c';

/** Round at the top and flat below, as a cap is. */
const dome = (v, u) => { if (u.y < 0) v.y *= 0.12; };

const house = (kind) => merge([
  cyl({ c: [0, 0.74, -0.05], r: 0.8, top: 0.68, len: 1.48, sides: 16 }, soft(walls[kind])),
  blob({ c: [0, 1.38, 0], r: [1.14, 0.98, 0.74], seg: [16, 10], shape: dome }, soft(roofs[kind])),
  ...[[-0.82, 1.66, 0.45, 0.16], [0.76, 1.8, 0.45, 0.19], [-0.34, 2.18, 0.32, 0.14], [0.26, 2.22, 0.32, 0.1], [0.98, 1.5, 0.34, 0.1]].map(([x, y, z, r]) => blob({ c: [x, y, z], r: [r, r * 0.8, r * 0.5], seg: [6, 4] }, soft('#fff6e2'))),
  block([-0.34, 0.4, 0.66], [0.44, 0.78, 0.1], 0.04, WOOD),
  cyl({ c: [-0.34, 0.78, 0.66], r: 0.22, len: 0.09, axis: 'z', sides: 14 }, soft(WOOD)),
  cyl({ c: [0.32, 0.66, 0.68], r: 0.2, len: 0.08, axis: 'z', sides: 14 }, soft(roofs[kind])),
  cyl({ c: [0.32, 0.66, 0.7], r: 0.13, len: 0.08, axis: 'z', sides: 14 }, soft('#ffe27a')),
]);

/** A fern: stalks with small leaves, taller than a house. */
const fern = ([x, z, s]) => [-0.7, 0, 0.7].flatMap((lean) => [
  cyl({ c: [x + Math.sin(lean) * 0.55 * s, Math.cos(lean) * 0.6 * s, z], r: 0.035 * s, len: 1.2 * s, sides: 5, rot: [0, 0, -lean] }, soft('#4f8a4a')),
  ...[0.45, 0.75, 1.05].map((at) => blob({ c: [x + Math.sin(lean) * at * s, Math.cos(lean) * at * s, z], r: [0.24 * s * (1.3 - at * 0.6), 0.06 * s, 0.05], seg: [5, 3], rot: [0, 0, -lean] }, soft('#6fb050'))),
]);

const toadstool = ([x, z, s]) => [
  cyl({ c: [x, 0.16 * s, z], r: 0.09 * s, len: 0.32 * s, sides: 7 }, soft('#f7ead0')),
  blob({ c: [x, 0.32 * s, z], r: [0.27 * s, 0.22 * s, 0.24 * s], seg: [8, 5], shape: dome }, soft('#d9483a')),
  blob({ c: [x + 0.08 * s, 0.48 * s, z + 0.14 * s], r: [0.05 * s, 0.04 * s, 0.03 * s], seg: [6, 4] }, soft('#fff6e2')),
];

const snail = (x, z) => [
  ring({ c: [x, 0.3, z], radius: 0.16, tube: 0.09, seg: [5, 9] }, soft('#d9a05a')),
  blob({ c: [x, 0.3, z], r: [0.12, 0.12, 0.08], seg: [8, 6] }, soft('#b97a3f')),
  blob({ c: [x + 0.12, 0.08, z], r: [0.4, 0.08, 0.1], seg: [8, 5] }, soft('#b8d27a')),
  ...[0.4, 0.5].map((at) => cyl({ c: [x + at, 0.22, z], r: 0.012, len: 0.24, sides: 4, rot: [0, 0, -0.3] }, soft('#b8d27a'))),
];

/** A giant blade of grass or a stalk far off, with a ball of seeds. */
const stalk = (x, high) => [
  front([[0, 0.07], [high, 0.02]], x, FAR, '#5f8a5a'),
  front([[high - 0.1, 0], [high + 0.06, 0.18], [high + 0.22, 0]], x, FAR + 0.01, '#e8d27a'),
];

const ground = (way) => merge([
  ...land('#7fae62', '#8a6a4a', '#c4a274', way),
  ...[[-8, 5, 1.8], [-1, 4.6, 1.4], [6, 5, 2]].map(([x, wide, high]) => hill(x, FAR - 0.5, wide, high, '#7aa888')),
  ...stalk(-4.2, 2.6), ...stalk(-3.5, 1.9), ...stalk(0.9, 2.2), ...stalk(1.6, 2.9), ...stalk(4.6, 2.4), ...stalk(-7, 2.2), ...stalk(7.6, 2.7),
  ...[[-3.5, -2.3, 1.2], [3.5, -2.6, 1.35], [0, -3.4, 1.05], [-6.4, -2.6, 1.4], [6.6, -3, 1.2]].flatMap(fern),
  ...[[-2.2, 4.3, 1.3], [-1.7, 4.8, 0.8], [2.2, 5.5, 1], [5, 4.2, 1.4], [-5.2, 4.6, 1.1], [8.2, -2.9, 2], [-8.6, -2.9, 2.2]].flatMap(toadstool),
  ...snail(1, 4.4),
  ...[[-0.4, 5.6], [-0.2, 5.75], [-0.55, 5.8], [3.4, 4], [3.6, 4.15], [-3.8, 3.8], [-3.6, 3.95]].map(([x, z]) => blob({ c: [x, 0.09, z], r: [0.09, 0.09, 0.09], seg: [5, 4] }, soft('#7a3f8a'))),
  flat([0, 0.006, -1.9], [90, 0.006, 0.5], '#6f9a55'),
]);

export const mushrooms = villageOf({ walls, roofs, house, ground, sky: '#d7efd0', base: banked('#8a6a4a', '#7fae62') });

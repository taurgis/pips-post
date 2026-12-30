/** @file The lantern feast: houses with curved roofs and red lanterns, mountains and trees in blossom. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, front, land, peak, prism, soft, villageOf } from './parts.js';

const walls = ['#f6dcc0', '#d8e6d0', '#f2d0cf', '#e6dcc8', '#d3e0ea', '#f0e0b8'];
const roofs = ['#3f6f66', '#3f4f7a', '#8a3f4a', '#5a5a68', '#2f6f7a', '#6a4a70'];
const RED = '#d8322f';
const GOLD = '#f6c33c';

/** A roof whose corners turn up. */
const curved = (low, wide, high, colour) => prism([
  [-wide - 0.12, low + 0.22], [-wide * 0.72, low], [wide * 0.72, low], [wide + 0.12, low + 0.22], [wide * 0.55, low + 0.2], [wide * 0.24, low + high], [-wide * 0.24, low + high], [-wide * 0.55, low + 0.2],
], -0.64, 0.68, colour);

const house = (kind) => merge([
  block([0, 0.68, 0], [1.6, 1.36, 1.14], 0.02, walls[kind]),
  curved(1.3, 1.02, 0.44, roofs[kind]),
  block([0, 1.82, -0.05], [0.86, 0.24, 0.9], 0.02, walls[kind]),
  curved(1.9, 0.62, 0.34, roofs[kind]),
  blob({ c: [0, 2.3, 0], r: [0.09, 0.09, 0.09], seg: [8, 6] }, soft(GOLD)),
  // A lantern under each corner.
  ...[-0.92, 0.92].flatMap((x) => [
    flat([x, 1.26, 0.66], [0.018, 0.22, 0.018], '#4a3d38'),
    blob({ c: [x, 1.04, 0.66], r: [0.14, 0.15, 0.09], seg: [10, 7] }, soft(RED)),
    flat([x, 1.19, 0.66], [0.13, 0.04, 0.09], GOLD),
    flat([x, 0.87, 0.66], [0.04, 0.13, 0.02], GOLD),
  ]),
  cyl({ c: [-0.36, 0.5, 0.59], r: 0.3, len: 0.06, axis: 'z', sides: 18 }, soft(RED)),
  block([-0.36, 0.25, 0.59], [0.6, 0.5, 0.06], 0.02, RED),
  flat([-0.36, 0.4, 0.63], [0.03, 0.8, 0.01], GOLD),
  block([0.36, 0.66, 0.59], [0.48, 0.42, 0.06], 0.02, RED),
  flat([0.36, 0.66, 0.625], [0.38, 0.32, 0.01], '#ffe9b0'),
  ...[0.26, 0.46].map((x) => flat([x, 0.66, 0.632], [0.025, 0.32, 0.006], RED)),
  flat([0.36, 0.66, 0.632], [0.38, 0.025, 0.006], RED),
]);

const blossom = ([x, z, s]) => [
  cyl({ c: [x, 0.45 * s, z], r: 0.1 * s, top: 0.06 * s, len: 0.9 * s, sides: 6, rot: [0, 0, 0.14] }, soft('#6f4a3f')),
  ...[[-0.4, 1.05, 0.34], [0.32, 1.2, 0.4], [-0.08, 1.42, 0.34], [0.55, 0.9, 0.22]].map(([dx, y, r], i) => blob({ c: [x + dx * s, y * s, z], r: [r * s, r * 0.72 * s, r * s], seg: [8, 6] }, soft(i % 2 ? '#ffc6d8' : '#f79ab8'))),
];

/** A string of lanterns across the sky. */
const string = (from, y) => Array.from({ length: 9 }, (_, i) => {
  const x = from + i * 0.62;
  const dip = y - Math.sin((i / 8) * Math.PI) * 0.4;
  return [front([[dip, 0.34], [dip + 0.025, 0.34]], x, FAR - 0.2, '#6b5a72'), disc(x, dip - 0.2, FAR - 0.19, 0.16, RED), front([[dip - 0.42, 0.03], [dip - 0.34, 0.03]], x, FAR - 0.18, GOLD)];
}).flat();

const ground = (way) => merge([
  ...land('#a8c98a', '#b0776a', '#e6cdb0', way),
  disc(3.4, 3, FAR - 1.1, 0.7, '#ffe9a8'),
  // Tall steep mountains, one behind the other.
  ...peak(-5.6, FAR - 0.9, 1.7, 3, '#8fa6b8', '#f7d3dc'),
  ...peak(-3.9, FAR - 0.7, 1.4, 2.2, '#9db8a8'),
  ...peak(0.6, FAR - 0.9, 1.6, 2.4, '#8fa6b8', '#f7d3dc'),
  ...peak(5.6, FAR - 0.8, 1.8, 3.2, '#9db8a8', '#f7d3dc'),
  ...peak(9.4, FAR - 0.9, 1.6, 2.2, '#8fa6b8'),
  ...peak(-9.6, FAR - 0.8, 2, 2.4, '#9db8a8'),
  ...string(-6.6, 2.7), ...string(-1.2, 2.45),
  ...[[-3.4, -2.4, 1.1], [0.3, -3.3, 0.9], [3.4, -2.5, 1.15], [-6.4, -2.7, 1.1], [6.4, -2.6, 1.05], [-2.4, 4.6, 0.85], [5.2, 4.4, 0.85]].flatMap(blossom),
  // A little pond with a bridge of stones.
  cyl({ c: [1.4, 0.012, 4.8], r: 0.9, len: 0.02, sides: 20 }, soft('#6cb8d8')),
  ...[[0.9, 4.7], [1.4, 4.85], [1.9, 4.7]].map(([x, z]) => cyl({ c: [x, 0.05, z], r: 0.18, len: 0.07, sides: 9 }, soft('#c9c2b4'))),
  // Petals that have fallen.
  ...[[-0.8, 4.2], [-0.4, 5.3], [-1.3, 5.7], [0.1, 3.8], [3, 3.9], [-4, 4.2], [-3.4, 5.4], [4, 5.6]].map(([x, z]) => flat([x, 0.02, z], [0.13, 0.012, 0.09], '#f79ab8', [0, x, 0])),
]);

export const lanterns = villageOf({ walls, roofs, house, ground, sky: '#f6d9c8', base: banked('#8a7a72', '#a8c98a') });

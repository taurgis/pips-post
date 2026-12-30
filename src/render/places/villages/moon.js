/** @file The moon: houses like small rockets, craters, the earth in a sky full of stars and a moon car. */

import { merge, ring } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, front, hill, land, prism, rock, soft, villageOf } from './parts.js';

const walls = ['#e9edf4', '#dfe6ee', '#f1eee6', '#e2e2ee', '#eaf1f0', '#efe7ee'];
const roofs = ['#d9483a', '#3f8fd0', '#e89a2e', '#4fa06a', '#8a62c0', '#d95a8a'];
const METAL = '#8a93a8';

const house = (kind) => merge([
  cyl({ c: [0, 0.88, -0.05], r: 0.74, len: 1.36, sides: 18 }, soft(walls[kind])),
  cyl({ c: [0, 1.9, -0.05], r: 0.74, top: 0.06, len: 0.7, sides: 18 }, soft(roofs[kind])),
  blob({ c: [0, 2.26, -0.05], r: [0.09, 0.09, 0.09], seg: [8, 6] }, soft('#ffd23a')),
  cyl({ c: [0, 1.56, -0.05], r: 0.77, len: 0.1, sides: 18 }, soft(roofs[kind])),
  cyl({ c: [0, 0.16, -0.05], r: 0.56, top: 0.72, len: 0.12, sides: 14 }, soft(METAL)),
  // Fins that stand on the ground.
  ...[-1, 1].map((side) => prism([[side * 0.68, 1.02], [side * 1.14, 0.3], [side * 1.14, 0], [side * 0.92, 0], [side * 0.68, 0.3]], -0.12, 0.12, roofs[kind])),
  block([-0.3, 0.5, 0.66], [0.42, 0.74, 0.12], 0.19, METAL),
  cyl({ c: [-0.3, 0.66, 0.73], r: 0.09, len: 0.02, axis: 'z', sides: 10 }, soft('#bfe6f5')),
  ring({ c: [0.3, 0.74, 0.68], radius: 0.18, tube: 0.055, seg: [6, 14] }, soft(METAL)),
  cyl({ c: [0.3, 0.74, 0.66], r: 0.17, len: 0.04, axis: 'z', sides: 14 }, soft('#8fe0ff')),
]);

const crater = ([x, z, r]) => [
  cyl({ c: [x, 0.012, z], r, len: 0.02, sides: 12 }, soft('#8d91a4')),
  ring({ c: [x, 0.03, z], radius: r, tube: r * 0.14, rot: [Math.PI / 2, 0, 0], seg: [4, 14] }, soft('#c4c7d4')),
];

const antenna = ([x, z, s]) => [
  cyl({ c: [x, 0.55 * s, z], r: 0.035, len: 1.1 * s, sides: 5 }, soft(METAL)),
  cyl({ c: [x, 1.15 * s, z], r: 0.3 * s, top: 0.06, len: 0.16 * s, sides: 12, rot: [1.1, 0, 0] }, soft('#e9edf4')),
  blob({ c: [x, 1.2 * s, z + 0.12], r: [0.06, 0.06, 0.06], seg: [6, 4] }, soft('#d9483a')),
];

const car = (x, z) => [
  block([x, 0.34, z], [1.1, 0.24, 0.56], 0.06, '#e8c23a'),
  block([x - 0.2, 0.56, z], [0.42, 0.26, 0.46], 0.12, '#bfe6f5'),
  cyl({ c: [x + 0.38, 0.74, z], r: 0.02, len: 0.6, sides: 4 }, soft(METAL)),
  blob({ c: [x + 0.38, 1.06, z], r: [0.07, 0.07, 0.07], seg: [6, 4] }, soft('#d9483a')),
  ...[-0.4, 0, 0.4].map((at) => cyl({ c: [x + at, 0.17, z + 0.3], r: 0.17, len: 0.14, axis: 'z', sides: 11 }, soft('#4a4d5a'))),
];

const stars = [[-7, 3.2], [-5.4, 2.4], [-4.1, 3.5], [-2.6, 2.6], [-0.6, 3.3], [0.9, 2.3], [2, 3.6], [4.6, 2.9], [5.9, 2.1], [7.3, 3.4], [-8.6, 2.2], [9, 2.4], [-1.6, 1.9], [3.9, 1.9]];

const ground = (way) => merge([
  ...land('#b3b6c6', '#83879a', '#cfd1dc', way),
  ...stars.map(([x, y], i) => front([[y - 0.07, 0], [y, 0.05 + (i % 3) * 0.015], [y + 0.07, 0]], x, FAR - 1, '#fff6c2')),
  // The earth.
  disc(-2.9, 2.7, FAR - 0.9, 0.78, '#4f9ae0'),
  disc(-3.15, 2.92, FAR - 0.88, 0.27, '#6fc26a'),
  disc(-2.62, 2.5, FAR - 0.87, 0.34, '#6fc26a'),
  disc(-2.7, 3.12, FAR - 0.86, 0.13, '#ffffff'),
  ...[[-9, 5, 1.4], [-1, 4, 0.9], [6.6, 5, 1.5]].map(([x, wide, high]) => hill(x, FAR - 0.4, wide, high, '#8d91a6')),
  // A rocket on its way.
  front([[1.5, 0.22], [2.3, 0.22], [2.75, 0]], 3, FAR - 0.6, '#f1f3f8'),
  front([[1.45, 0.42], [1.85, 0.22]], 3, FAR - 0.61, '#d9483a'),
  front([[0.95, 0], [1.45, 0.18]], 3, FAR - 0.6, '#ffb52e'),
  disc(3, 2.15, FAR - 0.59, 0.11, '#4f9ae0'),
  ...[[-2.2, 4.3, 0.55], [1.2, 5.6, 0.7], [3.3, 3.9, 0.4], [-5, 5, 0.8], [5.8, 4.8, 0.5], [-3.2, -2.4, 0.6], [3.6, -3, 0.75], [0.2, -3.6, 0.45], [-7, -2.8, 0.8], [7.4, -2.4, 0.6]].flatMap(crater),
  ...[[-3.8, -3, 1.2], [3, -2.4, 1], [6, -2.6, 1.15], [-6, -2.4, 0.9]].flatMap(antenna),
  ...car(0.9, 4.4),
  ...[[-1, 5.2, 0.7], [-3.6, 4, 0.9], [2.4, 5, 0.5]].map((at) => rock(at, '#8d91a4')),
  flat([2.2, 0.5, -2.3], [0.04, 1, 0.04], METAL),
  flat([2.45, 0.86, -2.3], [0.5, 0.3, 0.03], '#3f8fd0'),
]);

export const moon = villageOf({ walls, roofs, house, ground, sky: '#232b52', base: banked('#83879a', '#b3b6c6') });

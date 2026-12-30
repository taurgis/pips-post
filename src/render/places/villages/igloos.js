/** @file The igloos: round houses of snow blocks, peaks of ice, the northern light, a sledge and flags. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, flat, land, peak, soft, villageOf } from './parts.js';

const walls = ['#f2f9ff', '#e2f1fc', '#eef6ff', '#dcecfa', '#f6fbff', '#e6f3fb'];
const roofs = ['#3f7fae', '#b04f5c', '#3f8f7a', '#a9742f', '#6b5fa8', '#c2603a'];
const LINE = '#a9c6dd';
const WOOD = '#8a5a3c';

/** Fuller than half an egg, so that it reads as a dome. */
const round = (v, u) => {
  const wide = Math.max(0.06, 1 - u.y * u.y) ** -0.16;
  v.x *= wide;
  v.z *= wide;
};

/** A piece of a line at `x` across and `y` high, turned to lie on the dome. */
const line = (x, y, wide, high) => {
  const ring = Math.sqrt(1 - (y / 1.98) ** 2) ** 0.68;
  const at = Math.max(-0.92, Math.min(0.92, x / (1.1 * ring)));
  const z = -0.1 + 0.66 * ring * Math.sqrt(1 - at * at);
  return flat([at * 1.1 * ring, y, z + 0.004], [wide, high, 0.02], LINE, [0, Math.atan((0.6 * at) / Math.sqrt(1 - at * at)), 0]);
};

const house = (kind) => merge([
  // Half an egg: what is under the ground is not seen.
  blob({ c: [0, 0, -0.1], r: [1.1, 1.98, 0.66], seg: [16, 12], shape: round }, soft(walls[kind])),
  // The lines between the blocks, lying on the dome.
  ...[0.42, 0.84, 1.3].flatMap((y, row) => [
    ...Array.from({ length: 8 }, (_, i) => line((i - 3.5) * 0.23, y, 0.245, 0.025)),
    ...[-0.62, -0.05, 0.52].map((x) => line(x + (row % 2) * 0.24, y + 0.21, 0.025, 0.4)),
  ]),
  // The round entrance.
  cyl({ c: [-0.4, 0.42, 0.5], r: 0.38, len: 0.42, axis: 'z', sides: 16 }, soft(walls[kind])),
  block([-0.4, 0.21, 0.5], [0.76, 0.42, 0.42], 0.03, walls[kind]),
  cyl({ c: [-0.4, 0.42, 0.72], r: 0.26, len: 0.02, axis: 'z', sides: 16 }, soft(roofs[kind])),
  flat([-0.4, 0.21, 0.72], [0.52, 0.42, 0.02], roofs[kind]),
  cyl({ c: [0.34, 0.66, 0.56], r: 0.22, len: 0.08, axis: 'z', sides: 14 }, soft(roofs[kind])),
  cyl({ c: [0.34, 0.66, 0.58], r: 0.15, len: 0.08, axis: 'z', sides: 14 }, soft('#ffe27a')),
]);

const flag = ([x, z, colour]) => [
  cyl({ c: [x, 0.55, z], r: 0.03, len: 1.1, sides: 5 }, soft(WOOD)),
  flat([x + 0.2, 0.95, z], [0.36, 0.24, 0.03], colour),
];

const sledge = (x, z) => [
  ...[-0.22, 0.22].map((at) => flat([x, 0.07, z + at], [1.1, 0.05, 0.05], WOOD)),
  ...[-0.35, 0.35].flatMap((dx) => [-0.22, 0.22].map((at) => flat([x + dx, 0.17, z + at], [0.05, 0.18, 0.05], WOOD))),
  block([x, 0.3, z], [0.9, 0.08, 0.56], 0.03, '#d9483a'),
  cyl({ c: [x + 0.58, 0.2, z], r: 0.14, len: 0.5, axis: 'z', sides: 8 }, soft('#d9483a')),
  block([x - 0.1, 0.44, z], [0.4, 0.22, 0.34], 0.05, '#c9a06a'),
];

/** A ribbon of northern light across the sky. */
const light = (y, colour, shift) => Array.from({ length: 30 }, (_, i) => {
  const height = (k) => y + Math.sin(k * 0.42 + shift) * 0.24;
  const rise = height(i + 1) - height(i);
  return flat([-9 + i * 0.62, height(i) + rise / 2, FAR - 1 + i * 0.001 + shift * 0.02], [Math.hypot(0.62, rise) + 0.03, 0.24, 0.01], colour, [0, 0, Math.atan2(rise, 0.62)]);
});

const ground = (way) => merge([
  ...land('#dcecf8', '#9dbfda', '#bcd8ee', way),
  ...light(2.9, '#6fe0a8', 0), ...light(2.35, '#8fb6f0', 2),
  flat([0, 0.006, -5.6], [90, 0.01, 2.8], '#3f86ae'),
  ...peak(-4.6, FAR + 0.3, 1.5, 1.7, '#bfe0f5', '#ffffff'),
  ...peak(-3.3, FAR + 0.4, 1, 1, '#d5eefb'),
  ...peak(2, FAR + 0.3, 1.2, 1.3, '#bfe0f5', '#ffffff'),
  ...peak(6.4, FAR + 0.4, 1.7, 2, '#bfe0f5', '#ffffff'),
  // Cracks in the ice.
  ...[[-1.2, 4.4, 0.4], [-0.7, 4.7, -0.5], [-0.2, 4.55, 0.3], [2.8, 5.6, -0.4], [3.3, 5.8, 0.5], [-4.6, 3.6, -0.3]].map(([x, z, turn]) => flat([x, 0.008, z], [0.7, 0.008, 0.035], '#9dbfda', [0, turn, 0])),
  // A hole in the ice to fish through.
  cyl({ c: [1.5, 0.012, 4.6], r: 0.42, len: 0.02, sides: 14 }, soft('#3f86ae')),
  ...sledge(-2.1, 4.8),
  ...[[2.6, 4.1, '#d9483a'], [-3.6, -2.4, '#ffb52e'], [3.4, -2.7, '#3f8f7a'], [6, -2.4, '#d9483a'], [-6.4, 4.2, '#6b5fa8'], [6.4, 4.4, '#ffb52e']].flatMap(flag),
  ...[[-5, -2.8, 1], [0.4, -3.4, 0.7], [5, 4.3, 0.8], [-3.4, 5.8, 0.6]].map(([x, z, s]) => blob({ c: [x, 0, z], r: [0.7 * s, 0.45 * s, 0.5 * s], seg: [10, 7] }, soft('#ffffff'))),
]);

export const igloos = villageOf({ walls, roofs, house, ground, sky: '#2f4a7c', base: banked('#9dbfda', '#dcecf8') });

/** @file The circus: striped tents with a pennant, a big wheel, balloons and drums. */

import { merge, ring } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, cyl, disc, flat, front, hill, land, prism, soft, villageOf } from './parts.js';

const walls = ['#e2483f', '#3f7fd0', '#3f9a6a', '#8a5ab8', '#e88a2e', '#d95a8a'];
const roofs = ['#b23530', '#2f60a0', '#2f7650', '#69428f', '#b56a1e', '#aa3f68'];
const WHITE = '#fff6e2';

const house = (kind) => merge([
  // A round tent with stripes, seen from the front.
  cyl({ c: [0, 0.7, -0.1], r: 0.86, len: 1.4, sides: 20 }, soft(WHITE)).scale(1, 1, 0.74),
  ...[-0.66, -0.22, 0.22, 0.66].map((x) => flat([x, 0.7, 0.57 - x * x * 0.3], [0.2, 1.4, 0.04], walls[kind], [0, x * 0.55, 0])),
  // The pointed top in two colours, with a scalloped edge.
  cyl({ c: [0, 1.82, -0.1], r: 1.1, top: 0.03, len: 0.84, sides: 10 }, soft(walls[kind])).scale(1, 1, 0.66),
  ...[-0.5, 0.5].map((x) => prism([[x * 1.7, 1.42], [x * 1.05, 1.42], [0, 2.22]], 0.5, 0.52, WHITE)),
  ...Array.from({ length: 9 }, (_, i) => blob({ c: [-0.96 + i * 0.24, 1.39, 0.56 - Math.abs(i - 4) * 0.075], r: [0.13, 0.12, 0.06], seg: [8, 5] }, soft(i % 2 ? WHITE : roofs[kind]))),
  cyl({ c: [0, 2.29, -0.1], r: 0.018, len: 0.18, sides: 5 }, soft('#7a5a45')),
  prism([[0.02, 2.38], [0.36, 2.3], [0.02, 2.22]], -0.11, -0.09, '#ffd23a'),
  // The open flap.
  prism([[-0.68, 0], [-0.12, 0], [-0.4, 0.98]], 0.56, 0.62, '#4a3050'),
  cyl({ c: [0.34, 0.66, 0.54], r: 0.17, len: 0.1, axis: 'z', sides: 14 }, soft('#ffd23a')),
  cyl({ c: [0.34, 0.66, 0.57], r: 0.11, len: 0.08, axis: 'z', sides: 14 }, soft('#8fd0f0')),
]);

const balloons = ([x, z]) => [[-0.22, 1.25, '#e2483f'], [0.2, 1.4, '#ffd23a'], [0.02, 1.66, '#3f7fd0']].flatMap(([dx, y, colour]) => [
  blob({ c: [x + dx, y, z], r: [0.19, 0.23, 0.19], seg: [9, 7] }, soft(colour)),
  flat([x + dx / 2, y / 2, z], [0.012, y - 0.1, 0.012], '#8d91a4', [0, 0, -dx / y]),
]);

const drum = ([x, z, s, colour]) => [
  cyl({ c: [x, 0.24 * s, z], r: 0.34 * s, len: 0.48 * s, sides: 12 }, soft(colour)),
  ...[0.04, 0.48].map((y) => cyl({ c: [x, y * s, z], r: 0.36 * s, len: 0.06, sides: 12 }, soft('#ffd23a'))),
];

/** The big wheel far off, with its little cars. */
const wheel = (x, y, r) => [
  ...[-1, 1].map((side) => flat([x + side * 0.45, y / 2, FAR - 0.52], [0.1, Math.hypot(y, 0.9), 0.02], '#7a6a9a', [0, 0, side * Math.atan2(0.9, y)])),
  ring({ c: [x, y, FAR - 0.5], radius: r, tube: 0.045, seg: [4, 32] }, soft('#7a6a9a')),
  ...Array.from({ length: 5 }, (_, i) => flat([x, y, FAR - 0.49 + i * 0.002], [r * 2, 0.035, 0.01], '#9a8ab8', [0, 0, (i * Math.PI) / 5])),
  ...Array.from({ length: 10 }, (_, i) => disc(x + Math.cos((i * Math.PI) / 5) * r, y + Math.sin((i * Math.PI) / 5) * r, FAR - 0.45, 0.17, ['#e2483f', '#ffd23a', '#3f7fd0', '#3f9a6a', '#d95a8a'][i % 5])),
];

/** A string of pennants across the sky. */
const flags = (from, y) => Array.from({ length: 12 }, (_, i) => {
  const x = from + i * 0.52;
  const dip = y - Math.sin((i / 11) * Math.PI) * 0.35;
  return [front([[dip - 0.3, 0], [dip, 0.15]], x, FAR - 0.2, ['#e2483f', '#ffd23a', '#3f7fd0', '#3f9a6a'][i % 4]), front([[dip, 0.26], [dip + 0.03, 0.26]], x, FAR - 0.19, '#8d91a4')];
}).flat();

const ground = (way) => merge([
  ...land('#e8c88a', '#b0503f', '#d98a6a', way),
  ...[[-8, 5, 1.2], [8.6, 5, 1.3]].map(([x, wide, high]) => hill(x, FAR - 0.8, wide, high, '#9cb88a')),
  ...wheel(3, 1.75, 1.45),
  ...flags(-7.4, 2.7), ...flags(-1.6, 2.5),
  ...[[-3.3, -2.4], [0.3, -3.4], [3.4, -2.6], [-6.4, -2.8], [6.6, -2.5], [-2.5, 4.6], [5.4, 4.4]].flatMap(balloons),
  ...[[1.2, 4.5, 1.1, '#3f7fd0'], [2.2, 5.3, 0.8, '#e2483f'], [-5, 4, 1, '#3f9a6a']].flatMap(drum),
  // A ball with a star.
  blob({ c: [-0.6, 0.3, 4.6], r: [0.3, 0.3, 0.3], seg: [12, 9] }, soft('#e2483f')),
  blob({ c: [-0.6, 0.3, 4.88], r: [0.11, 0.11, 0.04], seg: [5, 2] }, soft(WHITE)),
  cyl({ c: [0.2, 0.012, 5.6], r: 1.5, len: 0.01, sides: 22 }, soft('#d9ae6a')),
]);

export const circus = villageOf({ walls, roofs, house, ground, sky: '#c9e4fa', base: banked('#b0503f', '#e8c88a') });

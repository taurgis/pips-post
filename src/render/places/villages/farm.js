/** @file The farm: barns with a bent roof and crossed doors, a silo, fields, a tractor, hay and sunflowers. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, front, hill, land, prism, soft, villageOf } from './parts.js';

const walls = ['#cf5a4c', '#f3e2bd', '#b9584a', '#dfa45c', '#7fa6b8', '#a97658'];
const roofs = ['#6d4a46', '#5c6c7c', '#7d5c46', '#8b4a3c', '#4d6472', '#636070'];
const TRIM = '#fff6e2';
const WOOD = '#8a5a3c';

/** A door or shutter with a cross, as on a barn. */
const braced = (x, y, wide, high, colour) => [
  block([x, y, 0.6], [wide, high, 0.1], 0.02, TRIM),
  flat([x, y, 0.66], [wide - 0.1, high - 0.1, 0.01], colour),
  ...[1, -1].map((side) => flat([x, y, 0.67], [Math.hypot(wide, high) - 0.14, 0.055, 0.01], TRIM, [0, 0, side * Math.atan2(high, wide)])),
];

const house = (kind) => merge([
  block([0, 0.72, 0], [1.72, 1.44, 1.2], 0.04, walls[kind]),
  // The bent roof of a barn, with a light edge under it.
  prism([[-1.08, 1.36], [1.08, 1.36], [0.82, 1.98], [0, 2.34], [-0.82, 1.98]], -0.68, 0.66, roofs[kind]),
  flat([0, 1.38, 0.68], [2.16, 0.08, 0.04], TRIM),
  ...braced(-0.4, 0.44, 0.56, 0.84, WOOD),
  ...braced(0.38, 0.66, 0.46, 0.42, roofs[kind]),
]);

/** A rail on posts. */
const fence = (from, to, z) => [
  ...Array.from({ length: Math.round((to - from) / 0.6) + 1 }, (_, i) => flat([from + i * 0.6, 0.2, z], [0.09, 0.42, 0.09], WOOD)),
  ...[0.18, 0.32].map((y) => flat([(from + to) / 2, y, z], [to - from, 0.06, 0.04], '#a97350')),
];

/** A round bale of hay, lying. */
const hay = ([x, z, s]) => [
  cyl({ c: [x, 0.3 * s, z], r: 0.3 * s, len: 0.56 * s, axis: 'x', sides: 12 }, soft('#eac35a')),
  ...[-0.14, 0.14].map((at) => cyl({ c: [x + at * s, 0.3 * s, z], r: 0.31 * s, len: 0.04, axis: 'x', sides: 12 }, soft('#c59a3a'))),
];

const sunflower = ([x, z]) => [
  cyl({ c: [x, 0.3, z], r: 0.035, len: 0.6, sides: 5 }, soft('#4f8a30')),
  blob({ c: [x + 0.1, 0.24, z], r: [0.14, 0.04, 0.07], seg: [6, 4] }, soft('#5f9a38')),
  cyl({ c: [x, 0.66, z], r: 0.22, len: 0.06, axis: 'z', sides: 10 }, soft('#ffc81a')),
  cyl({ c: [x, 0.66, z + 0.045], r: 0.1, len: 0.05, axis: 'z', sides: 8 }, soft('#6b3f20')),
];

const tractor = (x, z) => [
  block([x + 0.25, 0.52, z], [0.9, 0.34, 0.5], 0.08, '#d9483a'),
  block([x - 0.25, 0.72, z], [0.55, 0.36, 0.56], 0.06, '#d9483a'),
  block([x - 0.28, 1.14, z], [0.5, 0.48, 0.48], 0.05, '#bfe3f2'),
  block([x - 0.28, 1.42, z], [0.66, 0.1, 0.6], 0.04, '#d9483a'),
  flat([x + 0.55, 0.86, z], [0.07, 0.36, 0.07], '#4a4a55'),
  ...[[-0.32, 0.38], [0.55, 0.24]].flatMap(([at, r]) => [
    cyl({ c: [x + at, r, z + 0.32], r, len: 0.16, axis: 'z', sides: 14 }, soft('#3b3a44')),
    cyl({ c: [x + at, r, z + 0.41], r: r * 0.45, len: 0.04, axis: 'z', sides: 10 }, soft('#f0c94a')),
  ]),
];

/** The silo and the big barn across the fields. */
const faraway = (z) => [
  front([[0, 0.4], [2.1, 0.4]], -3, z, '#b9c3cc'),
  ...[0.5, 1, 1.5].map((y) => front([[y, 0.41], [y + 0.06, 0.41]], -3, z + 0.01, '#8d9aa8')),
  front([[2.1, 0.44], [2.36, 0.34], [2.52, 0]], -3, z + 0.01, '#7d8b9a'),
  front([[0, 0.85], [0.8, 0.85]], -1.6, z + 0.02, '#c9584a'),
  front([[0.76, 0.98], [1.14, 0.74], [1.36, 0]], -1.6, z + 0.03, '#6d4a46'),
  front([[0, 0.24], [0.5, 0.24]], -1.6, z + 0.04, TRIM),
];

const ground = (way) => merge([
  ...land('#aacb72', '#b98a58', '#e2bd85', way),
  // Fields in strips: ripe wheat, green and ploughed earth.
  ...[['#e9cd66', -5.6, 1.3], ['#8fbe5a', -4.3, 1.3], ['#c79a6a', -3.1, 0.9]].map(([colour, z, deep]) => flat([0, 0.004, z], [90, 0.008, deep], colour)),
  disc(4.2, 2.8, FAR - 0.9, 0.5, '#ffe27a'),
  ...[[-10, 5.5, 1.5], [-3, 5, 1.1], [4.5, 5.5, 1.4], [11, 5, 1.6]].map(([x, wide, high]) => hill(x, FAR - 0.5, wide, high, '#a8c98a')),
  ...faraway(FAR),
  ...fence(-9, 9, -2.1),
  ...tractor(-1.9, 4.5),
  ...[[-5.4, -3.1, 1.1], [-4.5, -2.7, 0.9], [2.6, -3.4, 1], [0.9, 5.4, 1.1], [1.6, 5.9, 0.9], [-5.6, 4.6, 1]].flatMap(hay),
  ...[[1.9, 3.8], [2.45, 4.2], [3, 3.7], [-0.2, 4.2], [6.4, 4.2], [7, 4.7], [-4.2, 3.9]].flatMap(sunflower),
]);

export const farm = villageOf({ walls, roofs, house, ground, sky: '#bfe9f8', base: banked('#b98a58', '#aacb72') });

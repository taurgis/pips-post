/** @file Two more looks of the City: a park with a pond, and the harbour. */

import { blob, cyl, merge, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';
import { cityOf, joints, kerbs, lamps, NEAR, tree } from './city.js';
import { cityline } from './skyline-city.js';
import { land } from './villages/parts.js';
import { beside, WAYS } from './ways.js';

/** @param {number[]} c @param {number[]} size @param {string} colour @param {number[]} [rot] */
const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** A tree with a round crown, before the pavement. */
const oak = ([x, z, s], i) => [
  cyl({ c: [x, 0.3 * s, z], r: 0.11 * s, len: 0.6 * s, sides: 7 }, soft('#7a5a45')),
  blob({ c: [x, 0.95 * s, z], r: [0.6 * s, 0.56 * s, 0.6 * s], seg: [11, 7] }, soft(['#5fa877', '#74c65c'][i % 2])),
];

/** A bench that looks at the pond. */
const bench = (x, z) => [
  flat([x, 0.26, z], [1.1, 0.07, 0.34], '#a9794f'),
  flat([x, 0.52, z - 0.18], [1.1, 0.22, 0.07], '#a9794f'),
  ...[-0.46, 0.46].map((at) => flat([x + at, 0.13, z], [0.08, 0.26, 0.3], '#4a5566')),
];

const duck = (x, z, turn) => [
  blob({ c: [x, 0.1, z], r: [0.2, 0.12, 0.13], seg: [9, 6] }, soft('#fff6df')),
  blob({ c: [x + 0.17 * turn, 0.26, z], r: [0.09, 0.09, 0.09], seg: [8, 5] }, soft('#fff6df')),
  flat([x + 0.28 * turn, 0.24, z], [0.09, 0.04, 0.08], '#f2a93b'),
];

/** Bunches of flowers: x and z. */
const FLOWERS = [[-6.2, 4.2], [-4.6, 6.4], [-3.2, 4], [4.8, 4.1], [6, 6], [3.4, 6.6]];
const bunch = ([x, z], i) => Array.from({ length: 5 }, (_, n) => blob({
  c: [x + Math.cos(n * 1.26) * 0.18, 0.07, z + Math.sin(n * 1.26) * 0.12], r: [0.08, 0.06, 0.08], seg: [6, 4],
}, soft(['#f49ab4', '#ffd34d', '#fff7e6'][(i + n) % 3])));

const park = cityOf({
  walls: ['#f6e3c1', '#d6e6c3', '#f2c9b8', '#cfe3ea', '#efd9e8', '#f7efc9'],
  roofs: ['#4f7d54', '#9a5a3c', '#3d6f7a', '#8d5f8a', '#5a7a3f', '#a3703f'],
  sky: '#cdeefb',
  bank: ['#c9a878', '#a9d08e'],
  ground: (way = WAYS.straight) => merge([
    ...land('#e3d6c0', '#b09470', '#f4e7ca', way),
    ...joints('#cfc0a5'),
    flat([0, 0.012, (NEAR + 8.4) / 2], [90, 0.01, 8.4 - NEAR], '#a9d08e'),
    ...kerbs().slice(0, 1),
    cyl({ c: [0.6, 0.016, 5], r: 1.5, len: 0.012, sides: 24 }, soft('#d9b98a')),
    cyl({ c: [0.6, 0.026, 5], r: 1.3, len: 0.012, sides: 24 }, soft('#7fbcdc')),
    ...duck(0.2, 4.8, 1),
    ...duck(1.1, 5.4, -1),
    ...bench(-2.6, 5.2),
    ...[[-5, 5, 1.1], [-7.4, 4.6, 1], [3.4, 4.7, 1], [5.6, 5, 1.15], [7.8, 4.4, 0.9]].flatMap(oak),
    ...FLOWERS.flatMap(bunch),
    ...lamps(way),
    ...[-8.6, -6.8, 5.4, 7.2, 9].flatMap(tree),
    ...cityline(-6.6),
  ]),
});

/** A ship that lies along the quay. */
const ship = (x, z) => [
  block([x, 0.3, z], [3.4, 0.5, 1], 0.14, '#c9483b'),
  block([x, 0.6, z], [3.5, 0.1, 1.06], 0.03, '#fff6df'),
  block([x - 0.5, 0.95, z], [1.5, 0.62, 0.7], 0.08, '#f4f8fb'),
  ...[-1, -0.6, -0.2, 0.2].map((at) => cyl({ c: [x - 0.3 + at * 0.8, 0.98, z + 0.36], r: 0.09, len: 0.02, axis: 'z', sides: 10 }, soft('#5f87a0'))),
  cyl({ c: [x - 0.5, 1.5, z], r: 0.2, len: 0.56, sides: 10 }, soft('#3d4a57')),
  cyl({ c: [x - 0.5, 1.62, z], r: 0.21, len: 0.14, sides: 10 }, soft('#f2a93b')),
];

/** A buoy. */
const buoy = (x, z) => [
  blob({ c: [x, 0.08, z], r: [0.26, 0.14, 0.26], seg: [9, 5] }, soft('#c9483b')),
  cyl({ c: [x, 0.34, z], r: 0.12, top: 0.03, len: 0.36, sides: 7 }, soft('#f2a93b')),
];

const RIPPLES = [[-5.8, 4.4, 0.9], [-3.2, 5.6, 0.8], [-0.4, 4.3, 0.6], [2, 5.4, 1], [6.4, 4.5, 0.8], [4.4, 6, 0.7], [-7.6, 5.4, 0.8]];

const harbour = cityOf({
  walls: ['#d98a6a', '#e9d9b0', '#8fb3c9', '#f2ead8', '#c97b84', '#9fc0a8'],
  roofs: ['#31536b', '#7a3f33', '#2f5f57', '#5b4a6b', '#6b3b4a', '#4a5566'],
  sky: '#f8d9b8',
  bank: ['#8f8478', '#d9cbb3'],
  ground: (way = WAYS.straight) => merge([
    ...land('#d9cbb3', '#9d8a6e', '#efe3cb', way),
    ...joints('#c2b298'),
    flat([0, 0.012, (NEAR + 30) / 2], [90, 0.01, 30 - NEAR], '#5fa3c4'),
    ...RIPPLES.map(([x, z, wide]) => flat([x, 0.022, z], [wide, 0.004, 0.07], '#c4e4f0')),
    flat([0, 0.06, NEAR], [90, 0.12, 0.14], '#8f8478'),
    ...[-7.2, -5.4, -3.6, -1.8, 1.8, 3.6, 5.4, 7.2].filter((x) => beside(way, x, NEAR - 0.18, 0.11))
      .map((x) => cyl({ c: [x, 0.16, NEAR - 0.18], r: 0.11, top: 0.08, len: 0.26, sides: 8 }, soft('#3d4a57'))),
    ...ship(-0.9, NEAR + 0.85),
    ...buoy(3.3, 4.6),
    ...buoy(-5.6, 5.4),
    ...lamps(way),
    ...[-8.6, -6.8, 5.4, 7.2, 9].flatMap(tree),
    ...cityline(-6.6),
  ]),
});

export const CITY_LOOKS = { park, harbour };

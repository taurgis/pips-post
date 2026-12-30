/** @file Two more looks of the Town: its market day, and a winter day with the canal frozen over. */

import { blob, cyl, merge, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';
import { skyline } from './skyline.js';
import { cobbles, FAR_Z, kerbs, lamps, NEAR, OVER, townOf, tub, TUBS } from './town.js';
import { land } from './villages/parts.js';
import { WAYS } from './ways.js';

/** @param {number[]} c @param {number[]} size @param {string} colour @param {number[]} [rot] */
const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** A stall: a table with fruit under a striped awning. */
const stall = (x, z, colour) => [
  block([x, 0.3, z], [1.3, 0.12, 0.6], 0.03, '#a9794f'),
  ...[-0.58, 0.58].map((at) => flat([x + at, 0.55, z - 0.24], [0.07, 1.1, 0.07], '#7b4f37')),
  ...Array.from({ length: 5 }, (_, i) => flat([x - 0.56 + i * 0.28, 1.13, z - 0.05], [0.28, 0.05, 0.7], i % 2 ? '#fff6df' : colour, [0.3, 0, 0])),
  ...Array.from({ length: 5 }, (_, i) => blob({ c: [x - 0.44 + i * 0.22, 0.43, z + 0.05 + (i % 2) * 0.1], r: [0.1, 0.1, 0.1], seg: [6, 3] }, soft(['#e2483a', '#f2a93b', '#8fce62'][i % 3]))),
];

/** A fountain: a round basin of water and a column with a bowl. */
const fountain = (x, z) => [
  cyl({ c: [x, 0.14, z], r: 0.78, len: 0.28, sides: 16 }, soft('#cfc4ac')),
  cyl({ c: [x, 0.29, z], r: 0.64, len: 0.03, sides: 16 }, soft('#7fbcdc')),
  cyl({ c: [x, 0.55, z], r: 0.1, len: 0.6, sides: 8 }, soft('#cfc4ac')),
  cyl({ c: [x, 0.86, z], r: 0.2, top: 0.34, len: 0.14, sides: 12 }, soft('#e5dcc8')),
  blob({ c: [x, 1.02, z], r: [0.14, 0.18, 0.14], seg: [8, 5] }, soft('#c4e4f0')),
];

const market = townOf({
  walls: ['#f2c46d', '#e98f6f', '#a9cfc4', '#f3dfae', '#d78f9b', '#b8c98a'],
  roofs: ['#9a3f2f', '#4f6f5a', '#8a4a3a', '#b5622f', '#6d4a78', '#5d6f8f'],
  sky: '#cfeefa',
  bank: ['#c79a74', '#ecd4b4'],
  ground: (way = WAYS.straight) => merge([
    ...land('#dcb893', '#ab805c', '#f3e0c2', way),
    ...cobbles(['#c99f7a', '#e9cfae', '#d2ab86']),
    ...stall(-4.3, 4.6, '#d9483b'),
    ...stall(-1.5, 4.9, '#3f8f6a'),
    ...stall(4.6, 4.7, '#3f6fb5'),
    ...fountain(1.6, 4.7),
    ...lamps(way),
    ...[[-6.4, 4.9], [6.6, 4.9]].flatMap(tub),
    ...TUBS.flatMap(tub),
    ...skyline(FAR_Z),
  ]),
});

/** A heap of snow. */
const heap = ([x, z, s]) => blob({ c: [x, 0.04, z], r: [0.6 * s, 0.22 * s, 0.34 * s], seg: [9, 5] }, soft('#ffffff'));

const snowman = (x, z) => [
  blob({ c: [x, 0.34, z], r: [0.38, 0.36, 0.38], seg: [10, 7] }, soft('#ffffff')),
  blob({ c: [x, 0.86, z], r: [0.26, 0.25, 0.26], seg: [10, 7] }, soft('#ffffff')),
  cyl({ c: [x, 1.18, z], r: 0.17, len: 0.16, sides: 9 }, soft('#3d4a57')),
  cyl({ c: [x, 1.1, z], r: 0.24, len: 0.03, sides: 10 }, soft('#3d4a57')),
  cyl({ c: [x, 0.86, z + 0.3], r: 0.05, top: 0, len: 0.2, sides: 6, rot: [Math.PI / 2, 0, 0] }, soft('#e8862a')),
  flat([x, 0.62, z + 0.02], [0.46, 0.1, 0.46], '#c9483b'),
];

/** A sledge left on the ice. */
const sledge = (x, z) => [
  ...[-0.18, 0.18].map((at) => flat([x, 0.07, z + at], [1, 0.05, 0.05], '#7b4f37')),
  ...[-0.3, 0.3].flatMap((at) => [-0.18, 0.18].map((side) => flat([x + at, 0.14, z + side], [0.05, 0.12, 0.05], '#7b4f37'))),
  flat([x, 0.22, z], [0.86, 0.06, 0.46], '#c9573f'),
];

/** Scratches of skates on the ice: x, z, how long and how much askew. */
const SCRATCHES = [[-5.2, 4.4, 1.3, 0.3], [-2.8, 5.1, 0.9, -0.2], [0.2, 4.3, 1.1, 0.15], [3, 5.2, 1.4, -0.3], [5.6, 4.5, 0.8, 0.25], [-7.6, 5, 1, -0.15]];

const winter = townOf({
  walls: ['#c96f5a', '#6f8fb0', '#d9a15f', '#7a9c84', '#a87ca6', '#b85f66'],
  roofs: ['#8a3f35', '#3f5f80', '#9c6a2e', '#47705a', '#6f4a7a', '#7f3a45'],
  sky: '#b7cfe6',
  top: { colour: '#eef6ff', high: 0.09, shade: '#6f97d0' },
  bank: ['#d5e0ea', '#ffffff'],
  ground: (way = WAYS.straight) => merge([
    ...land('#e9f0f6', '#9aa8b8', '#cdbb9d', way),
    flat([0, 0.012, (NEAR + OVER) / 2], [90, 0.01, OVER - NEAR], '#bfe0f0'),
    ...SCRATCHES.map(([x, z, long, askew]) => flat([x, 0.022, z], [long, 0.004, 0.04], '#ffffff', [0, askew, 0])),
    ...kerbs('#ffffff'),
    ...sledge(1.7, 4.6),
    ...[[-6.6, 6.2, 1], [-4.4, 6.2, 1.3], [-0.6, 6.3, 0.9], [2.6, 6.3, 1.2], [6.6, 6.2, 0.9]].map(heap),
    ...snowman(2.55, 4.6),
    ...lamps(way),
    ...TUBS.flatMap(tub),
    ...TUBS.map(([x, z]) => blob({ c: [x, 1.3, z], r: [0.3, 0.14, 0.3], seg: [8, 5] }, soft('#ffffff'))),
    ...skyline(FAR_Z),
  ]),
});

export const TOWN_LOOKS = { market, winter };

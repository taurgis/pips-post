/** @file The desert: flat clay houses with beam ends, dunes and table mountains, cactuses and palms. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, front, hill, land, palm, rock, soft, villageOf } from './parts.js';

const walls = ['#e0a066', '#eec07e', '#d8875c', '#f0cf94', '#cf9368', '#e8ac72'];
const roofs = ['#2f8f9a', '#a9473a', '#3f6fae', '#7a5aa0', '#3f8a5a', '#b0662a'];
const BEAM = '#7b4f37';

const house = (kind) => merge([
  block([0, 0.8, 0], [1.76, 1.6, 1.16], 0.16, walls[kind]),
  // A wall round the flat roof, with round bumps.
  ...[-0.62, 0, 0.62].map((x) => block([x, 1.74, 0.1], [0.44, 0.34, 0.9], 0.15, walls[kind])),
  ...[-0.66, -0.22, 0.22, 0.66].map((x) => cyl({ c: [x, 1.38, 0.64], r: 0.06, len: 0.2, axis: 'z', sides: 8 }, soft(BEAM))),
  // A door with a round top.
  block([-0.4, 0.38, 0.6], [0.46, 0.76, 0.09], 0.03, roofs[kind]),
  cyl({ c: [-0.4, 0.75, 0.6], r: 0.23, len: 0.08, axis: 'z', sides: 14 }, soft(roofs[kind])),
  block([0.36, 0.62, 0.6], [0.4, 0.44, 0.08], 0.14, BEAM),
  flat([0.36, 0.62, 0.645], [0.26, 0.3, 0.01], '#3d4a66'),
  // A striped awning over the window.
  ...[0, 1, 2, 3, 4].map((i) => flat([0.12 + i * 0.12, 0.93, 0.66], [0.12, 0.05, 0.18], i % 2 ? '#fff6e2' : roofs[kind], [0.5, 0, 0])),
]);

const cactus = ([x, z, s]) => [
  blob({ c: [x, 0.6 * s, z], r: [0.18 * s, 0.72 * s, 0.18 * s], seg: [8, 9] }, soft('#4f9a5a')),
  ...[[-1, 0.62], [1, 0.8]].flatMap(([side, y]) => [
    cyl({ c: [x + side * 0.24 * s, y * s, z], r: 0.09 * s, len: 0.26 * s, axis: 'x', sides: 7 }, soft('#4f9a5a')),
    blob({ c: [x + side * 0.38 * s, (y + 0.2) * s, z], r: [0.1 * s, 0.28 * s, 0.1 * s], seg: [7, 6] }, soft('#5aa864')),
  ]),
  blob({ c: [x, 1.34 * s, z], r: [0.07 * s, 0.05 * s, 0.07 * s], seg: [6, 4] }, soft('#ff7a9a')),
];

/** A mountain with a flat top. */
const table = (x, wide, high, colour) => [
  front([[0, wide * 1.35], [high * 0.5, wide], [high, wide * 0.86]], x, FAR - 0.6, colour),
  front([[high * 0.62, wide * 0.96], [high * 0.7, wide * 0.94]], x, FAR - 0.59, '#f0c08a'),
];

const ground = (way) => merge([
  ...land('#efca86', '#c08c58', '#dbb078', way),
  disc(2.2, 2.7, FAR - 1, 0.62, '#fff0a8'),
  ...table(-4.6, 1.2, 2.2, '#c9745a'), ...table(-2.8, 0.55, 1.4, '#b9684f'), ...table(5.6, 1.4, 2.4, '#c9745a'), ...table(10.6, 1, 1.6, '#b9684f'), ...table(-10, 1.3, 1.9, '#b9684f'),
  ...[[-7, 5, 0.7], [0.6, 5.5, 0.95], [8, 5, 0.75]].map(([x, wide, high]) => hill(x, FAR - 0.1, wide, high, '#e3b06c')),
  ...[[-3.4, -2.6, 1], [0.6, -3.2, 0.8], [3.3, -2.5, 1.15], [-7, -2.8, 1.2], [8.4, -3, 1], [-2.3, 4.5, 0.85], [2.9, 5.4, 0.7], [6.4, 4.2, 0.8]].flatMap(cactus),
  ...[[-5.6, -2.9, 1.2], [5.6, -3, 1.25]].flatMap(palm),
  ...[[1.4, 4.3, 0.9], [-4.6, 4.2, 1.1], [0.2, 5.7, 0.7]].map((at) => rock(at, '#c9925e')),
  // A pot.
  blob({ c: [-0.9, 0.25, 4.7], r: [0.26, 0.27, 0.26], seg: [10, 8] }, soft('#b95f3f')),
  cyl({ c: [-0.9, 0.55, 4.7], r: 0.1, top: 0.16, len: 0.14, sides: 10 }, soft('#b95f3f')),
  flat([-0.9, 0.3, 4.96], [0.4, 0.05, 0.02], '#2f8f9a'),
]);

export const desert = villageOf({ walls, roofs, house, ground, sky: '#f8ddb0', base: banked('#c08c58', '#efca86') });

/** @file The Christmas village: thick snow on steep roofs, lights and wreaths, pines, a snowman and presents. */

import { ring, merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, flat, front, hill, land, prism, soft, villageOf } from './parts.js';

const walls = ['#d9695a', '#5f9d7a', '#e9b155', '#6f91c6', '#bb6f8c', '#c98a5a'];
const roofs = ['#8a3c3a', '#356650', '#9a6a2a', '#3f5a8c', '#7d3f5c', '#7f5034'];
const SNOW = '#f7faff';
const PINE = '#3f7f5c';
const GLOW = '#ffe27a';
const LIGHTS = ['#ff5a4a', '#ffd23a', '#4fb4ff', '#5fd36a'];

const house = (kind) => merge([
  block([0, 0.72, 0], [1.72, 1.44, 1.2], 0.08, walls[kind]),
  // A steep roof, and the snow on it a size larger than the roof itself.
  prism([[-0.98, 1.36], [0.98, 1.36], [0, 2.24]], -0.64, 0.64, roofs[kind]),
  ...[-1, 1].map((side) => block([side * 0.52, 1.87, 0], [1.4, 0.2, 1.4], 0.09, SNOW)).map((snow, i) => {
    const side = i ? 1 : -1;
    snow.translate(-side * 0.52, -1.87, 0);
    snow.rotateZ(-side * 0.73);
    snow.translate(side * 0.52, 1.87, 0);
    return snow;
  }),
  blob({ c: [0, 2.24, 0], r: [0.16, 0.12, 0.68], seg: [8, 6] }, soft(SNOW)),
  // Lights under the roof.
  ...Array.from({ length: 9 }, (_, i) => blob({ c: [-0.84 + i * 0.21, 1.36 - (i % 2) * 0.05, 0.69], r: [0.055, 0.07, 0.055], seg: [5, 3] }, soft(LIGHTS[i % 4]))),
  flat([-0.4, 0.42, 0.6], [0.48, 0.82, 0.1], roofs[kind]),
  ring({ c: [-0.4, 0.6, 0.68], radius: 0.12, tube: 0.045, seg: [5, 12] }, soft(PINE)),
  blob({ c: [-0.4, 0.49, 0.72], r: [0.05, 0.04, 0.03], seg: [6, 4] }, soft('#ff5a4a')),
  flat([0.38, 0.62, 0.6], [0.5, 0.46, 0.08], SNOW),
  flat([0.38, 0.62, 0.645], [0.4, 0.36, 0.01], GLOW),
  flat([0.38, 0.62, 0.655], [0.035, 0.36, 0.01], SNOW),
  blob({ c: [0.38, 0.38, 0.62], r: [0.33, 0.07, 0.1], seg: [8, 5] }, soft(SNOW)),
]);

/** A pine in three tiers with snow on each, and a star. */
const pine = ([x, z, s]) => [
  cyl({ c: [x, 0.12 * s, z], r: 0.11 * s, len: 0.24 * s, sides: 6 }, soft('#7a5a45')),
  ...[[0.55, 0.62], [0.98, 0.5], [1.38, 0.37]].flatMap(([y, r]) => [
    cyl({ c: [x, y * s, z], r: r * s, top: 0, len: 0.66 * s, sides: 9 }, soft(PINE)),
    cyl({ c: [x, (y + 0.17) * s, z], r: r * 0.52 * s, top: 0, len: 0.34 * s, sides: 9 }, soft(SNOW)),
  ]),
  blob({ c: [x, 1.78 * s, z], r: [0.11 * s, 0.11 * s, 0.05], seg: [4, 2] }, soft(GLOW)),
];

const snowman = (x, z) => [
  blob({ c: [x, 0.32, z], r: [0.36, 0.34, 0.34], seg: [12, 9] }, soft(SNOW)),
  blob({ c: [x, 0.82, z], r: [0.25, 0.24, 0.24], seg: [12, 9] }, soft(SNOW)),
  blob({ c: [x, 1.18, z], r: [0.18, 0.18, 0.18], seg: [10, 8] }, soft(SNOW)),
  cyl({ c: [x, 1.2, z + 0.26], r: 0.045, top: 0, len: 0.2, axis: 'z', sides: 6 }, soft('#f08a2e')),
  ...[-0.07, 0.07].map((at) => blob({ c: [x + at, 1.26, z + 0.16], r: [0.025, 0.025, 0.02], seg: [6, 4] }, soft('#2f2a3a'))),
  cyl({ c: [x, 1.33, z], r: 0.21, len: 0.05, sides: 10 }, soft('#2f2a3a')),
  cyl({ c: [x, 1.47, z], r: 0.14, len: 0.25, sides: 10 }, soft('#2f2a3a')),
  flat([x, 1.03, z + 0.2], [0.34, 0.09, 0.08], '#d9483a'),
];

const present = ([x, z, s, colour]) => [
  block([x, 0.18 * s, z], [0.4 * s, 0.36 * s, 0.4 * s], 0.03, colour),
  flat([x, 0.18 * s, z], [0.09 * s, 0.375 * s, 0.415 * s], '#fff2b0'),
  flat([x, 0.37 * s, z], [0.415 * s, 0.02, 0.09 * s], '#fff2b0'),
  blob({ c: [x, 0.4 * s, z], r: [0.11 * s, 0.05 * s, 0.07 * s], seg: [6, 4] }, soft('#fff2b0')),
];

/** A far cottage under snow, with one lit window. */
const cottage = (x, z, wall) => [
  front([[0, 0.34], [0.5, 0.34]], x, z, wall),
  front([[0.46, 0.46], [0.92, 0]], x, z + 0.01, SNOW),
  front([[0.14, 0.1], [0.36, 0.1]], x + 0.1, z + 0.02, GLOW),
];

const star = (x, y, z, r) => [front([[y - r, 0], [y, r * 0.55], [y + r, 0]], x, z, '#fff6c2'), front([[y - r * 0.22, r * 0.3], [y, r], [y + r * 0.22, r * 0.3]], x, z + 0.01, '#fff6c2')];

const ground = (way) => merge([
  ...land('#e9f0fb', '#c3cfe6', '#d5deef', way),
  ...[[-6.2, 2.9, 0.1], [-4.4, 2.2, 0.07], [-1.7, 2.75, 0.09], [0.6, 2.3, 0.06], [3.9, 2.55, 0.08], [5.8, 3, 0.11], [8, 2.3, 0.07], [-9, 2.4, 0.08], [2, 3.2, 0.07]].flatMap(([x, y, r]) => star(x, y, FAR - 0.9, r)),
  ...star(2.6, 2.55, FAR - 0.9, 0.34),
  ...[[-10, 5, 1.8], [-3.6, 4.6, 2], [3.4, 5, 1.7], [10.2, 5, 2.1]].map(([x, wide, high]) => hill(x, FAR - 0.5, wide, high, '#aebfe0')),
  ...[[-6.4, 4.2, 0.9], [0.4, 4.6, 0.7], [7, 4.4, 1]].map(([x, wide, high]) => hill(x, FAR - 0.2, wide, high, '#d3def2')),
  ...cottage(-2.9, FAR + 0.2, '#c9806b'), ...cottage(1.5, FAR + 0.22, '#6f91c6'), ...cottage(2.5, FAR + 0.24, '#e9b155'), ...cottage(7.4, FAR + 0.2, '#5f9d7a'), ...cottage(-7.2, FAR + 0.2, '#bb6f8c'),
  ...[[-3.2, -2.6, 1.05], [0.2, -3.5, 0.95], [3.2, -2.9, 1.1], [5.9, -2.4, 1], [-6, -2.5, 1], [-8.6, -3.3, 1.1], [8.8, -3.4, 1.1], [-5.2, 4.4, 0.75], [5.2, 4.4, 0.75]].flatMap(pine),
  ...snowman(-2, 4.3),
  ...snowman(6.8, -2.6),
  ...[[1.3, 4.4, 1, '#d9483a'], [1.9, 4.9, 0.75, '#4f8fd0'], [2.35, 4.3, 0.85, '#5f9d5a'], [-3.3, 5.4, 0.8, '#b06fc0'], [-1.6, -2.5, 0.9, '#d9483a'], [7.2, 4.6, 0.9, '#4f8fd0']].flatMap(present),
]);

export const christmas = villageOf({ walls, roofs, house, ground, sky: '#4a5d9c', base: banked('#c3cfe6', '#e9f0fb') });

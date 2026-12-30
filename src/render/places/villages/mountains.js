/** @file The mountains: wooden chalets with wide roofs and balconies, snowy peaks, a cable car and firs. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, block, disc, fir, flat, front, hill, land, peak, prism, rock, soft, blob, villageOf } from './parts.js';

const walls = ['#c98d5a', '#e0b27a', '#b9774f', '#d69a66', '#a86f4c', '#cf9a70'];
const roofs = ['#6f4636', '#5a5f6e', '#7a3f38', '#4f5f4a', '#66483c', '#535a78'];
const BEAM = '#7b4f37';
const WHITE = '#fff6e2';

const house = (kind) => merge([
  block([0, 0.74, 0], [1.7, 1.48, 1.16], 0.03, walls[kind]),
  ...[0.3, 0.62].map((y) => flat([0, y, 0.585], [1.7, 0.035, 0.01], BEAM)),
  // A roof far wider than the house, and hardly steep.
  prism([[-1.16, 1.34], [-1.08, 1.5], [0, 2.1], [1.08, 1.5], [1.16, 1.34], [0, 1.94]], -0.66, 0.74, roofs[kind]),
  prism([[-0.85, 1.46], [0.85, 1.46], [0, 1.95]], -0.58, 0.6, walls[kind]),
  // The balcony with its rail.
  flat([0, 0.98, 0.68], [1.86, 0.07, 0.14], BEAM),
  flat([0, 1.14, 0.73], [1.86, 0.05, 0.03], BEAM),
  ...Array.from({ length: 9 }, (_, i) => flat([-0.88 + i * 0.22, 1.06, 0.73], [0.05, 0.15, 0.02], BEAM)),
  block([-0.4, 0.43, 0.6], [0.48, 0.84, 0.09], 0.04, BEAM),
  block([0.36, 0.6, 0.6], [0.46, 0.42, 0.08], 0.03, WHITE),
  flat([0.36, 0.6, 0.645], [0.34, 0.3, 0.01], '#6f9ab5'),
  ...[0.05, 0.67].map((x) => flat([x, 0.6, 0.64], [0.14, 0.42, 0.03], roofs[kind])),
]);

const ground = (way) => merge([
  ...land('#93c46f', '#a58a6a', '#d9c3a0', way),
  ...peak(-5.2, FAR - 0.8, 3.4, 3.1, '#8e9fc0', '#ffffff'),
  ...peak(0.2, FAR - 0.9, 3.8, 2.7, '#9fb0cc', '#ffffff'),
  ...peak(5, FAR - 0.8, 3.2, 3.3, '#8e9fc0', '#ffffff'),
  ...peak(10.5, FAR - 0.9, 3.6, 2.6, '#9fb0cc', '#ffffff'),
  ...peak(-11, FAR - 0.9, 3.8, 2.8, '#9fb0cc', '#ffffff'),
  ...[[-7, 4.5, 0.9], [2.6, 5, 0.8], [8.6, 4.4, 1]].map(([x, wide, high]) => hill(x, FAR - 0.2, wide, high, '#7fae6e')),
  // The cable and its car.
  flat([0.2, 2.2, FAR - 0.3], [13, 0.035, 0.02], '#55586a', [0, 0, 0.09]),
  flat([-1.9, 1.86, FAR - 0.28], [0.04, 0.34, 0.02], '#55586a'),
  front([[1.3, 0.3], [1.72, 0.3]], -1.9, FAR - 0.26, '#d9483a'),
  front([[1.46, 0.22], [1.64, 0.22]], -1.9, FAR - 0.25, '#eaf6ff'),
  disc(3.4, 3.5, FAR - 1, 0.36, '#ffe27a'),
  // A stream.
  flat([-2.3, 0.006, 4.6], [0.5, 0.01, 4.2], '#6cc3e0', [0, 0.5, 0]),
  ...[[-3, -2.8, 1], [0.3, -3.7, 0.9], [3.1, -3, 1.15], [3.9, -2.4, 0.8], [-6.2, -2.4, 1.1], [6.4, -3.2, 1], [-8.8, -3.4, 1.2], [9, -2.8, 1], [5.4, 4.4, 0.8], [-5.6, 4.2, 0.9]].flatMap(fir),
  ...[[1.9, 4.3, 1], [2.5, 4.7, 0.6], [-0.6, 5.8, 0.8], [-4, 4.8, 0.9]].map((at) => rock(at, '#a8a8b0')),
  ...[[0.9, 4.1], [1.2, 5.4], [-1.2, 4.2]].map(([x, z]) => blob({ c: [x, 0.05, z], r: [0.07, 0.05, 0.07], seg: [6, 4] }, soft('#fff2b0'))),
]);

export const mountains = villageOf({ walls, roofs, house, ground, sky: '#a8d8f5', base: banked('#a58a6a', '#93c46f') });

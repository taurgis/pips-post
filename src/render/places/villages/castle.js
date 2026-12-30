/** @file The castle: stone towers with battlements and flags, a castle on a hill, a rainbow and roses. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { WAYS } from '../ways.js';
import { FAR, blob, block, cyl, flat, front, hill, land, prism, soft, villageOf } from './parts.js';

const walls = ['#cfc9bd', '#d9cfc0', '#c3c6cc', '#d6c9b0', '#c9bfc4', '#d2d0c6'];
const roofs = ['#c0453a', '#3f6fae', '#3f8a5a', '#8a5aa8', '#c98a2e', '#2f8f9a'];
const DARK = '#6b5a52';

const house = (kind) => merge([
  block([0, 0.86, -0.05], [1.56, 1.72, 1.1], 0.02, walls[kind]),
  // Battlements.
  block([0, 1.78, -0.05], [1.74, 0.16, 1.24], 0.02, walls[kind]),
  ...[-0.66, -0.22, 0.22, 0.66].map((x) => flat([x, 1.98, 0.42], [0.26, 0.26, 0.26], walls[kind])),
  // A round tower on each side, with a pointed cap.
  ...[-0.85, 0.85].flatMap((x) => [
    cyl({ c: [x, 0.95, 0.3], r: 0.23, len: 1.9, sides: 10 }, soft(walls[kind])),
    cyl({ c: [x, 2.1, 0.3], r: 0.31, top: 0, len: 0.46, sides: 10 }, soft(roofs[kind])),
  ]),
  ...[[-0.6, 0.98], [0.66, 0.2], [0.1, 1.34], [-0.68, 1.5]].map(([x, y]) => flat([x, y, 0.505], [0.2, 0.1, 0.01], '#a9a298')),
  block([-0.34, 0.4, 0.5], [0.48, 0.78, 0.09], 0.02, DARK),
  cyl({ c: [-0.34, 0.78, 0.5], r: 0.24, len: 0.08, axis: 'z', sides: 14 }, soft(DARK)),
  ...[-0.46, -0.34, -0.22].map((x) => flat([x, 0.46, 0.555], [0.025, 0.86, 0.01], '#4a3d38')),
  block([0.34, 0.66, 0.5], [0.28, 0.46, 0.08], 0.12, roofs[kind]),
  flat([0.34, 0.66, 0.545], [0.16, 0.32, 0.01], '#ffe27a'),
  // A banner between the battlements.
  prism([[-0.02, 2.34], [0.34, 2.24], [-0.02, 2.14]], 0.4, 0.42, roofs[kind]),
  cyl({ c: [-0.03, 2.1, 0.41], r: 0.016, len: 0.52, sides: 5 }, soft(DARK)),
]);

const rose = ([x, z]) => [
  blob({ c: [x, 0.17, z], r: [0.3, 0.2, 0.24], seg: [8, 6] }, soft('#4f8a4a')),
  ...[[-0.13, 0.3], [0.12, 0.34], [0.02, 0.22]].map(([dx, y]) => blob({ c: [x + dx, y, z + 0.18], r: [0.08, 0.08, 0.06], seg: [6, 5] }, soft('#e2445a'))),
];

/** The great castle far off. */
const keep = (x, z) => [
  front([[0, 1], [1.2, 1]], x, z, '#c3bccf'),
  ...[-0.8, -0.4, 0, 0.4, 0.8].map((at) => front([[1.2, 0.11], [1.4, 0.11]], x + at, z + 0.01, '#c3bccf')),
  ...[[-1.15, 1.8], [1.15, 1.8], [0, 2.2]].flatMap(([at, high]) => [
    front([[0, 0.28], [high, 0.28]], x + at, z + 0.02, '#d2ccdc'),
    front([[high, 0.4], [high + 0.6, 0]], x + at, z + 0.03, '#c0453a'),
    front([[high - 0.45, 0.07], [high - 0.2, 0.07]], x + at, z + 0.04, '#6b5a72'),
  ]),
  front([[0, 0.28], [0.45, 0.28], [0.62, 0]], x, z + 0.05, '#6b5a72'),
];

const rainbow = () => ['#f07a6a', '#f8b85a', '#f8e27a', '#8fd08a', '#7ab8f0'].flatMap((colour, i) => Array.from({ length: 18 }, (_, k) => {
  const turn = 0.1 + (k / 17) * (Math.PI - 0.2);
  const r = 2.9 - i * 0.15;
  return flat([-1.3 - Math.cos(turn) * r, Math.sin(turn) * r - 0.1, FAR - 1.2 + i * 0.004], [0.56, 0.15, 0.01], colour, [0, 0, Math.PI / 2 - turn]);
}));

const ground = (way = WAYS.straight) => merge([
  ...land('#8fc26a', '#9a9288', '#c9c2b4', way),
  // Cobbles on the path.
  ...Array.from({ length: 30 }, (_, i) => {
    const x = -8.7 + i * 0.6;
    const [back, face] = way(x);
    return flat([x, 0.018, (back + face) / 2 + ((i * 7) % 5 - 2) * 0.24], [0.3, 0.006, 0.18], '#b0a89a');
  }),
  ...rainbow(),
  ...[[-8, 5, 1.6], [3.4, 3.6, 1.4], [9, 5, 1.8]].map(([x, wide, high]) => hill(x, FAR - 0.5, wide, high, '#84b88a')),
  hill(-1.2, FAR - 0.3, 5, 0.9, '#7fb06a'),
  ...keep(2.6, FAR + 0.1),
  ...[[-3.4, -2.3], [-0.4, -3.2], [3.3, -2.4], [-6.2, -2.6], [6.4, -2.8], [-2.4, 4.3], [-1.6, 5.3], [2.6, 4.2], [5.2, 5], [-5, 3.9]].flatMap(rose),
  // A well.
  cyl({ c: [1.1, 0.24, 4.9], r: 0.4, len: 0.48, sides: 12 }, soft('#b8b0a4')),
  cyl({ c: [1.1, 0.49, 4.9], r: 0.3, len: 0.02, sides: 12 }, soft('#3f6fae')),
  ...[-0.34, 0.34].map((at) => flat([1.1 + at, 0.75, 4.9], [0.07, 0.6, 0.07], DARK)),
  prism([[0.6, 1.02], [1.6, 1.02], [1.1, 1.34]], 4.62, 5.18, '#c0453a'),
]);

export const castle = villageOf({ walls, roofs, house, ground, sky: '#bfe3fa', base: banked('#9a9288', '#8fc26a') });

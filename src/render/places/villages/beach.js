/** @file The beach: striped huts with a flag, the sea with a lighthouse and a boat, parasols and shells. */

import { merge } from 'pips-engine/look/geo.js';
import { banked } from '../layouts.js';
import { FAR, blob, block, cyl, disc, flat, front, land, prism, rock, soft, villageOf } from './parts.js';

const walls = ['#e8685c', '#4f9fd0', '#f0b440', '#55b08c', '#c77bb4', '#ef8a4c'];
const roofs = ['#a5463f', '#2f6f99', '#b07f22', '#37806a', '#8c4f7f', '#b0572a'];
const WHITE = '#fffaf0';

const house = (kind) => merge([
  block([0, 0.78, 0], [1.6, 1.56, 1.16], 0.03, WHITE),
  // Upright stripes, which no other village has.
  ...[-0.66, -0.22, 0.22, 0.66].map((x) => flat([x, 0.78, 0.59], [0.22, 1.54, 0.01], walls[kind])),
  prism([[-0.98, 1.54], [0.98, 1.54], [0, 2.02]], -0.62, 0.68, roofs[kind]),
  cyl({ c: [0, 2.18, 0.6], r: 0.02, len: 0.4, sides: 5 }, soft('#7a5a45')),
  prism([[0.02, 2.38], [0.42, 2.28], [0.02, 2.18]], 0.59, 0.61, walls[kind]),
  block([-0.4, 0.45, 0.62], [0.5, 0.86, 0.08], 0.04, roofs[kind]),
  cyl({ c: [-0.4, 0.66, 0.67], r: 0.1, len: 0.02, axis: 'z', sides: 12 }, soft('#bfe6f5')),
  block([0.36, 0.66, 0.62], [0.44, 0.4, 0.08], 0.04, roofs[kind]),
  flat([0.36, 0.66, 0.67], [0.34, 0.3, 0.01], '#bfe6f5'),
]);

const parasol = ([x, z, colour]) => [
  cyl({ c: [x, 0.42, z], r: 0.03, len: 0.84, sides: 5 }, soft('#d8d0c0')),
  cyl({ c: [x, 0.95, z], r: 0.62, top: 0, len: 0.3, sides: 8 }, soft(colour)),
  blob({ c: [x, 1.12, z], r: [0.06, 0.06, 0.06], seg: [6, 4] }, soft(WHITE)),
  flat([x + 0.45, 0.03, z + 0.2], [0.34, 0.03, 0.6], colour, [0, 0.4, 0]),
];

const shell = ([x, z]) => [0, 0.55, -0.55].map((turn) => blob({ c: [x + Math.sin(turn) * 0.09, 0.04, z - Math.cos(turn) * 0.09], r: [0.05, 0.035, 0.12], seg: [6, 4], rot: [0, -turn, 0] }, soft('#f7b7a8')));

const ground = (way) => merge([
  ...land('#f1d89c', '#c99c62', '#e2bd85', way),
  // The sea behind the huts, with white lines of foam.
  flat([0, 0.006, -5.4], [90, 0.01, 3.2], '#4fb3cf'),
  ...[[-4, -4.3], [1, -5.1], [5, -4.6], [-7, -5.8], [8, -5.9]].map(([x, z]) => flat([x, 0.014, z], [2.2, 0.008, 0.08], '#eafaff')),
  disc(-4.4, 3, FAR - 0.9, 0.55, '#ffe27a'),
  // The lighthouse on its rock.
  front([[0, 0.9], [0.5, 0.4]], 3, FAR + 0.1, '#9b8f86'),
  front([[0.45, 0.34], [2.1, 0.2]], 3, FAR + 0.11, '#fffaf0'),
  ...[0.75, 1.35].map((y) => front([[y, 0.33 - y * 0.06], [y + 0.26, 0.31 - y * 0.06]], 3, FAR + 0.12, '#d9483a')),
  front([[2.1, 0.22], [2.36, 0.22]], 3, FAR + 0.13, '#ffe27a'),
  front([[2.36, 0.3], [2.62, 0]], 3, FAR + 0.14, '#d9483a'),
  // A sailing boat.
  front([[0.05, 0.45], [0.35, 0.7]], -2.2, FAR + 1.4, '#c8664f'),
  front([[0.45, 0.42], [1.8, 0]], -2.45, FAR + 1.41, '#fffaf0'),
  front([[0.45, 0.28], [1.45, 0]], -1.9, FAR + 1.42, '#ffd23a'),
  ...[[-3.2, 4.5, '#e8685c'], [2.6, 5.2, '#4f9fd0'], [-6, -2.6, '#f0b440'], [5.6, -2.8, '#55b08c'], [6.8, 4.4, '#c77bb4']].flatMap(parasol),
  ...[[-1.6, 5.4], [0.6, 4.3], [1.4, 5.8], [-4.8, 3.8], [4.2, 3.9]].flatMap(shell),
  rock([-7.6, -2.2, 1.6], '#b0a59a'), rock([3.6, -2.6, 1], '#b0a59a'),
  // A bucket.
  cyl({ c: [1.2, 0.16, 4.4], r: 0.13, top: 0.18, len: 0.32, sides: 9 }, soft('#4f9fd0')),
  cyl({ c: [1.7, 0.07, 4.7], r: 0.26, top: 0.04, len: 0.2, sides: 9 }, soft('#e2bd7a')),
]);

export const beach = villageOf({ walls, roofs, house, ground, shore: true, sky: '#a9e2f8', base: banked('#c99c62', '#f1d89c') });

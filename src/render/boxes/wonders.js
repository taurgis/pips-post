/** @file Letter boxes that no street has. */

import { DARK, INK, bare, blob, block, cyl, flat, merge, prism, slit, soft, spot } from './kit.js';

/** @typedef {import('./kit.js').Box} Box */
const { cos, PI, sin } = Math;

/** Its aerial goes round and up. @type {Box} */
export const robot = {
  body: () => merge([
    ...[-0.12, 0.12].map((x) => cyl({ c: [x, 0.2, 0], r: 0.05, len: 0.4, sides: 6 }, soft('#6d7f8c'))),
    ...[-0.12, 0.12].map((x) => flat([x, 0.04, 0.03], [0.15, 0.08, 0.22], '#4a5b66')),
    block([0, 0.6, 0], [0.5, 0.46, 0.38], 0.05, '#a9c3cf'),
    flat([0, 0.99, 0], [0.38, 0.27, 0.3], '#c6dae2'),
    ...[-0.09, 0.09].flatMap((x) => [spot([x, 1.02, 0.138], 0.062, '#ffd23e'), spot([x, 1.02, 0.15], 0.03, DARK, undefined, 8)]),
    bare(flat([0, 0.91, 0.142], [0.16, 0.028, 0.035], DARK)),
    ...[-0.3, 0.3].map((x) => flat([x, 0.6, 0.02], [0.08, 0.32, 0.1], '#6d7f8c')),
    ...slit(0.68, 0.19, 0.3, '#e4573d'),
  ]),
  part: () => merge([
    flat([0, 0.09, 0], [0.03, 0.18, 0.03], '#4a5b66'),
    blob({ c: [0, 0.2, 0], r: [0.055, 0.055, 0.055], seg: [7, 5] }, soft('#e4573d')),
    flat([0, 0.11, 0], [0.24, 0.03, 0.03], '#4a5b66'),
  ]),
  at: [0, 1.1, 0],
  move: (k) => ({ lift: [0, 0.07 * k, 0], turn: [0, k * PI * 4, 0] }),
  slit: [0.68, 0.21],
};

/** Its nose goes up and comes back. @type {Box} */
export const rocket = {
  body: () => merge([
    cyl({ c: [0, 0.12, 0], r: 0.13, top: 0.19, len: 0.12, sides: 10 }, soft('#4a5b66')),
    cyl({ c: [0, 0.38, 0], r: 0.2, top: 0.25, len: 0.42, sides: 14 }, soft('#f2f6f8')),
    cyl({ c: [0, 0.78, 0], r: 0.25, top: 0.22, len: 0.38, sides: 14 }, soft('#f2f6f8')),
    cyl({ c: [0, 0.52, 0], r: 0.255, len: 0.05, sides: 14 }, soft('#4f8fc4')),
    // None at the front, where Pip stands.
    ...[0.4, PI / 2, PI - 0.4].map((turn) => prism([[0.16, 0.5], [0.42, 0.14], [0.42, 0], [0.16, 0.2]], -0.025, 0.025, '#e4573d').rotateY(turn)),
    spot([0, 0.87, 0.215], 0.085, '#8fa1ab', undefined, 14),
    spot([0, 0.87, 0.225], 0.06, '#4f8fc4'),
    ...slit(0.7, 0.236, 0.27, '#ffd23e', [0.24, 0.24]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.22, 0.34, 0.22], seg: [12, 8], shape: (v) => { v.y = Math.max(0, v.y); } }, soft('#e4573d')),
  ]),
  at: [0, 0.97, 0],
  move: (k) => ({ lift: [0, 0.26 * sin(k * PI), 0], turn: [0, k * PI * 2, 0] }),
  slit: [0.7, 0.26],
};

/** The flag on top goes round. @type {Box} */
export const tower = {
  body: () => merge([
    cyl({ c: [0, 0.44, 0], r: 0.27, top: 0.24, len: 0.88, sides: 12 }, soft('#c9bfae')),
    cyl({ c: [0, 0.93, 0], r: 0.24, top: 0.3, len: 0.12, sides: 12 }, soft('#b7ab97')),
    ...Array.from({ length: 6 }, (_, i) => flat([sin(i * PI / 3 + 0.5) * 0.25, 1.05, cos(i * PI / 3 + 0.5) * 0.25], [0.12, 0.12, 0.09], '#c9bfae', [0, i * PI / 3 + 0.5, 0])),
    ...[[-0.5, 0.46], [0.35, 0.26], [0.55, 0.54], [-0.3, 0.14]].map(([way, y]) => {
      const out = 0.248 - 0.034 * y;
      return bare(flat([sin(way) * out, y, cos(way) * out], [0.12, 0.06, 0.05], '#b5a994', [0, way, 0]));
    }),
    ...slit(0.7, 0.244, 0.28, '#7a4a35', [0.246, 0.246]),
  ]),
  part: () => merge([
    cyl({ c: [0, 0.16, 0], r: 0.02, len: 0.36, sides: 5 }, soft('#7a4a35')),
    prism([[0, 0.34], [0.28, 0.25], [0, 0.16]], -0.012, 0.012, '#e4573d'),
  ]),
  at: [0, 0.98, 0],
  move: (k) => ({ lift: [0, 0.1 * k, 0], turn: [0, 0.4 + k * PI * 2, 0] }),
  slit: [0.7, 0.265],
};

/** Its lamp turns. @type {Box} */
export const lighthouse = {
  body: () => merge([
    ...[['#e4573d', 0.29, 0.265], ['#fffaf0', 0.265, 0.24], ['#e4573d', 0.24, 0.215], ['#fffaf0', 0.215, 0.19]].map(([colour, r, top], i) => cyl(
      { c: [0, 0.11 + i * 0.22, 0], r, top, len: 0.22, sides: 14 }, soft(colour),
    )),
    cyl({ c: [0, 0.905, 0], r: 0.26, len: 0.05, sides: 14 }, soft(INK)),
    cyl({ c: [0, 1.03, 0], r: 0.11, len: 0.2, sides: 8 }, soft('#ffe28a')),
    cyl({ c: [0, 1.2, 0], r: 0.2, top: 0, len: 0.16, sides: 12 }, soft('#e4573d')),
    ...slit(0.77, 0.2, 0.24, '#ffd23e', [0.205, 0.205]),
  ]),
  // Two beams of light.
  part: () => merge([-1, 1].map((s) => cyl({ c: [s * 0.21, 0, 0], r: s > 0 ? 0.03 : 0.085, top: s > 0 ? 0.085 : 0.03, len: 0.24, axis: 'x', sides: 8 }, soft('#fff3b0')))),
  at: [0, 1.03, 0],
  move: (k) => ({ turn: [0, 0.4 + k * PI * 2, 0] }),
  slit: [0.77, 0.22],
};

/** He lifts his hat. @type {Box} */
export const snowman = {
  body: () => merge([
    blob({ c: [0, 0.27, 0], r: [0.33, 0.29, 0.31], seg: [10, 5] }, soft('#fbfdff')),
    blob({ c: [0, 0.66, 0], r: [0.25, 0.24, 0.24], seg: [9, 5] }, soft('#fbfdff')),
    blob({ c: [0, 0.98, 0], r: [0.18, 0.17, 0.17], seg: [8, 5] }, soft('#fbfdff')),
    ...[-0.065, 0.065].map((x) => spot([x, 1.0, 0.142], 0.027, DARK, [1.4, x * 5], 8)),
    cyl({ c: [0, 0.94, 0.23], r: 0.035, top: 0, len: 0.16, axis: 'z', sides: 5 }, soft('#f08a2e')),
    cyl({ c: [0, 0.84, 0], r: 0.19, len: 0.06, sides: 10 }, soft('#3f9a8c')),
    ...slit(0.66, 0.238, 0.26, '#3f9a8c', [0.25, 0.24]),
  ]),
  part: () => merge([
    cyl({ c: [0, 0, 0], r: 0.21, len: 0.035, sides: 12 }, soft('#3d4a63')),
    cyl({ c: [0, 0.12, 0], r: 0.13, len: 0.22, sides: 10 }, soft('#3d4a63')),
    cyl({ c: [0, 0.045, 0], r: 0.135, len: 0.05, sides: 10 }, soft('#e4573d')),
  ]),
  at: [0, 1.13, -0.02],
  move: (k) => ({ lift: [0.05 * sin(k * PI), 0.2 * sin(k * PI), 0], turn: [0, 0, -0.1 - 0.4 * sin(k * PI)] }),
  slit: [0.66, 0.255],
};

/** @file Letter boxes that are a thing: the red one everybody knows, and what a house may have standing about. */

import { ring } from 'pips-engine/look/geo.js';
import { INK, WOOD, bare, blob, block, cyl, flat, half, merge, post, prism, slit, soft, spot } from './kit.js';

/** @typedef {import('./kit.js').Box} Box */
const { PI, sin } = Math;

/** The flag goes up. @type {Box} */
export const classic = {
  body: () => merge([post(0.6), block([0, 0.74, 0], [0.42, 0.36, 0.48], 0.13, '#e4573d'), ...slit(0.78, 0.24, 0.26, undefined, [0.25, 0.12])]),
  part: () => merge([prism([[-0.03, 0], [0.03, 0], [0.03, 0.17], [0.18, 0.17], [0.18, 0.33], [-0.03, 0.33]], -0.03, 0.03, '#ffd23e').rotateY(-PI / 2)]),
  at: [0.235, 0.74, 0.12],
  move: (k) => ({ turn: [(-PI / 2) * (1 - k), 0, 0] }),
  slit: [0.78, 0.25],
};

/** Its cap nods. @type {Box} */
export const pillar = {
  body: () => merge([
    cyl({ c: [0, 0.05, 0], r: 0.29, len: 0.1, sides: 14 }, soft('#33424c')),
    cyl({ c: [0, 0.52, 0], r: 0.25, len: 0.86, sides: 14 }, soft('#e4573d')),
    cyl({ c: [0, 0.94, 0], r: 0.285, len: 0.06, sides: 14 }, soft('#c23f2c')),
    bare(flat([0, 0.42, 0.235], [0.22, 0.26, 0.05], '#fffaf0')),
    ...[0.48, 0.42, 0.36].map((y) => bare(flat([0, y, 0.248], [0.15, 0.022, 0.035], '#7f8f99'))),
    ...slit(0.76, 0.25, 0.28, undefined, [0.25, 0.25]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0.24], r: [0.27, 0.14, 0.27], seg: [14, 6], shape: (v) => { v.y = Math.max(0, v.y); } }, soft('#e4573d')),
    blob({ c: [0, 0.15, 0.24], r: [0.06, 0.05, 0.06], seg: [7, 4] }, soft('#ffd23e')),
  ]),
  at: [0, 0.97, -0.24],
  move: (k) => ({ turn: [-0.5 * sin(k * PI) * (1 - 0.4 * k), 0, 0] }),
  slit: [0.76, 0.27],
};

/** The lid opens over the gold. @type {Box} */
export const chest = {
  body: () => merge([
    ...[-0.2, 0.2].map((x) => cyl({ c: [x, 0.25, 0], r: 0.045, len: 0.5, sides: 6 }, soft(WOOD))),
    block([0, 0.66, 0], [0.6, 0.36, 0.42], 0.02, '#a9673a'),
    ...[-0.24, 0.24].map((x) => bare(flat([x, 0.66, 0], [0.06, 0.366, 0.436], '#ffd23e'))),
    blob({ c: [0, 0.83, 0], r: [0.25, 0.08, 0.17], seg: [8, 4] }, soft('#ffd23e')),
    ...slit(0.68, 0.21, 0.28, '#ffd23e'),
  ]),
  part: () => merge([
    half(cyl({ c: [0, 0, 0.21], r: 0.215, len: 0.62, axis: 'x', sides: 12 }, soft('#8f5530')).scale(1, 0.8, 1)),
    ...[-0.24, 0.24].map((x) => bare(half(cyl({ c: [x, 0, 0.21], r: 0.224, len: 0.06, axis: 'x', sides: 12 }, soft('#ffd23e')).scale(1, 0.8, 1)))),
    bare(flat([0, 0.035, 0.42], [0.11, 0.13, 0.06], '#ffd23e')),
  ]),
  at: [0, 0.85, -0.21],
  move: (k) => ({ turn: [-0.95 * k, 0, 0] }),
  slit: [0.68, 0.23],
};

/** The lid rattles. @type {Box} */
export const teapot = {
  body: () => merge([
    cyl({ c: [0, 0.18, 0], r: 0.05, len: 0.36, sides: 6 }, soft(WOOD)),
    cyl({ c: [0, 0.37, 0], r: 0.34, len: 0.04, sides: 14 }, soft('#fffaf0')),
    blob({ c: [0, 0.66, 0], r: [0.31, 0.28, 0.28], seg: [12, 8] }, soft('#6c9fd8')),
    cyl({ c: [-0.35, 0.74, 0], r: 0.075, top: 0.045, len: 0.3, sides: 7, rot: [0, 0, 0.8] }, soft('#6c9fd8')),
    ring({ c: [0.27, 0.68, 0], radius: 0.14, tube: 0.036, arc: PI * 1.1, rot: [0, 0, -PI * 0.55], seg: [6, 9] }, soft('#5688c2')),
    ...slit(0.66, 0.278, 0.28, '#fffaf0', [0.31, 0.28]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.18, 0.08, 0.17], seg: [10, 4] }, soft('#fffaf0')),
    blob({ c: [0, 0.1, 0], r: [0.05, 0.05, 0.05], seg: [7, 4] }, soft('#e4573d')),
  ]),
  at: [0, 0.92, 0],
  move: (k) => ({ lift: [0, 0.1 * Math.abs(sin(k * PI * 3)) * (1 - 0.5 * k), 0], turn: [0, 0, 0.35 * sin(k * PI * 3) * (1 - k * 0.6)] }),
  slit: [0.66, 0.29],
};

/** The bow springs up. @type {Box} */
export const present = {
  body: () => merge([
    cyl({ c: [0, 0.16, 0], r: 0.05, len: 0.32, sides: 6 }, soft(WOOD)),
    block([0, 0.6, 0], [0.56, 0.56, 0.46], 0.03, '#8c6bb8'),
    bare(flat([0, 0.6, 0], [0.09, 0.575, 0.475], '#ffd23e')),
    bare(flat([0, 0.6, 0], [0.575, 0.57, 0.09], '#ffd23e')),
    ...slit(0.68, 0.245, 0.28, '#fffaf0'),
  ]),
  part: () => merge([
    ...[-1, 1].map((s) => blob({ c: [s * 0.13, 0.07, 0], r: [0.14, 0.075, 0.07], seg: [8, 5], rot: [0, 0, s * 0.5] }, soft('#ffd23e'))),
    blob({ c: [0, 0.05, 0], r: [0.055, 0.055, 0.055], seg: [7, 4] }, soft('#f0b92a')),
  ]),
  at: [0, 0.9, 0],
  move: (k) => ({ lift: [0, 0.24 * sin(k * PI) * (1 - 0.3 * k), 0], turn: [0, k * PI, 0] }),
  slit: [0.68, 0.27],
};

/** The lid tips. @type {Box} */
export const milkcan = {
  body: () => merge([
    cyl({ c: [0, 0.4, 0], r: 0.27, len: 0.78, sides: 14 }, soft('#c3d0d6')),
    cyl({ c: [0, 0.85, 0], r: 0.27, top: 0.16, len: 0.14, sides: 14 }, soft('#aebdc5')),
    cyl({ c: [0, 0.96, 0], r: 0.16, len: 0.1, sides: 12 }, soft('#c3d0d6')),
    ...[0.08, 0.5].map((y) => cyl({ c: [0, y, 0], r: 0.285, len: 0.05, sides: 14 }, soft('#8fa1ab'))),
    ...[-1, 1].map((s) => flat([s * 0.27, 0.86, 0], [0.05, 0.2, 0.09], '#8fa1ab')),
    spot([0, 0.29, 0.255], 0.1, '#4f8fc4', undefined, 14),
    spot([0, 0.29, 0.262], 0.05, '#fffaf0'),
    ...slit(0.68, 0.268, 0.3, '#fffaf0', [0.27, 0.27]),
  ]),
  part: () => merge([
    cyl({ c: [-0.19, 0.03, 0], r: 0.195, len: 0.07, sides: 12 }, soft('#8fa1ab')),
    blob({ c: [-0.19, 0.09, 0], r: [0.06, 0.05, 0.06], seg: [7, 4] }, soft(INK)),
  ]),
  at: [0.19, 1.0, 0],
  move: (k) => ({ turn: [0, 0, -0.9 * sin(k * PI) * (1 - 0.4 * k)] }),
  slit: [0.68, 0.285],
};

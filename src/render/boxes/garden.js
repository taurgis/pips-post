/** @file Letter boxes out of the garden and the wood. */

import { Color } from 'three';
import { DARK, WOOD, bare, blob, cyl, flat, merge, pill, slit, soft, spot } from './kit.js';

/** @typedef {import('./kit.js').Box} Box */
const { atan2, cos, min, PI, sin } = Math;
/** The grooves of a pumpkin: 1 in one, 0 on a rib. */
const groove = (x, z) => 0.5 - 0.5 * cos(atan2(x, z) * 10);
const DEEP = new Color('#d9601f');

/** Its cap jumps up. @type {Box} */
export const toadstool = {
  body: () => merge([
    cyl({ c: [0, 0.43, 0], r: 0.24, top: 0.19, len: 0.86, sides: 12 }, soft('#fdf3df')),
    ...slit(0.66, 0.2, 0.24, '#d9b98a', [0.2, 0.2]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.38, 0.33, 0.32], seg: [14, 9], shape: (v) => { if (v.y < 0) v.y *= 0.12; } }, soft('#e4573d')),
    // Each white spot lies flat on the cap: `[from the top, round to the right, how large]`.
    ...[[0.15, 0.4, 0.085], [0.95, 0.05, 0.08], [0.85, -1.0, 0.07], [0.9, 1.1, 0.075], [1.0, 2.6, 0.07], [0.85, -2.2, 0.075]].map(([down, round, r]) => spot(
      [sin(down) * sin(round) * 0.366, cos(down) * 0.318, sin(down) * cos(round) * 0.306], r, '#fffaf0', [Math.atan(Math.tan(down) * 0.85), round], 10,
    )),
  ]),
  at: [0, 0.88, -0.02],
  move: (k) => ({ lift: [0, 0.2 * sin(k * PI), 0], turn: [0, k * 0.6, 0.14 * sin(k * PI * 2)] }),
  slit: [0.66, 0.22],
};

/** The lid with its stalk lifts. @type {Box} */
export const pumpkin = {
  body: () => merge([
    cyl({ c: [0, 0.17, 0], r: 0.2, top: 0.15, len: 0.34, sides: 8 }, soft(WOOD)),
    // Its ribs are one skin, darker in the grooves, so that the line runs round the whole of it.
    blob({
      c: [0, 0, 0], r: [0.36, 0.31, 0.31], seg: [20, 6],
      shape: (v, u) => { const rib = groove(u.x, u.z); v.x *= 1 - 0.1 * rib; v.z *= 1 - 0.1 * rib; },
    }, (x, y, z, nx, ny, nz, out) => out.set('#fb9a3c').lerp(DEEP, min(1, 0.75 * groove(x / 0.36, z / 0.31) + 0.35 * (0.5 - ny * 0.5)))).translate(0, 0.64, 0),
    ...slit(0.66, 0.305, 0.28, '#ffe28a', [0.36, 0.31]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.19, 0.075, 0.17], seg: [10, 4] }, soft('#f79a3a')),
    cyl({ c: [0.02, 0.12, 0], r: 0.05, top: 0.035, len: 0.2, sides: 6, rot: [0, 0, -0.25] }, soft('#5f8a4a')),
    blob({ c: [-0.13, 0.08, 0.05], r: [0.11, 0.025, 0.07], seg: [7, 3], rot: [0, 0, 0.3] }, soft('#74a84f')),
  ]),
  at: [0, 0.93, 0],
  move: (k) => ({ lift: [0, 0.2 * sin(k * PI) + 0.03 * k, 0], turn: [0, 0, -0.4 * sin(k * PI) - 0.12 * k] }),
  slit: [0.66, 0.32],
};

/** A rabbit looks out at the top, its ears first. @type {Box} */
export const stump = {
  body: () => merge([
    cyl({ c: [0, 0.46, 0], r: 0.31, top: 0.25, len: 0.92, sides: 11 }, soft('#8a5f42')),
    bare(cyl({ c: [0, 0.91, 0], r: 0.205, len: 0.035, sides: 11 }, soft('#4b3226'))),
    ...[[0.27, 0.1], [-0.24, 0.16]].map(([x, z]) => blob({ c: [x, 0.05, z], r: [0.16, 0.08, 0.12], seg: [6, 4] }, soft('#8a5f42'))),
    cyl({ c: [0.32, 0.72, 0], r: 0.055, top: 0.04, len: 0.24, sides: 6, rot: [0, 0, -1] }, soft('#8a5f42')),
    blob({ c: [0.43, 0.82, 0.02], r: [0.12, 0.05, 0.08], seg: [7, 4], rot: [0, 0, 0.6] }, soft('#74c65c')),
    ...slit(0.68, 0.264, 0.28, '#e8c48f', [0.266, 0.266]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.115, 0.11, 0.11], seg: [9, 6] }, soft('#d8cbbb')),
    bare(blob({ c: [0, -0.035, 0.085], r: [0.06, 0.042, 0.045], seg: [7, 4] }, soft('#ffffff'))),
    spot([0, -0.012, 0.115], 0.018, '#f2719c', [1.2, 0], 6, 0.04),
    ...[-1, 1].flatMap((s) => [
      blob({ c: [s * 0.05, 0.165, 0], r: [0.036, 0.11, 0.028], seg: [6, 4], rot: [0, 0, -s * 0.14] }, soft('#d8cbbb')),
      spot([s * 0.047, 0.045, 0.083], 0.02, DARK, [1.25, s * 0.4], 8, 0.04),
    ]),
  ]),
  at: [0, 0.63, 0.02],
  move: (k) => ({ lift: [0, 0.4 * k, 0], turn: [0, 0.7 * sin(k * PI * 2), 0] }),
  slit: [0.68, 0.29],
};

/** The flower on its head opens. @type {Box} */
export const cactus = {
  body: () => merge([
    cyl({ c: [0, 0.17, 0], r: 0.19, top: 0.26, len: 0.34, sides: 10 }, soft('#c9663f')),
    cyl({ c: [0, 0.35, 0], r: 0.29, len: 0.07, sides: 10 }, soft('#d97a50')),
    pill([0, 0.67, 0], 0.2, 0.84, '#5fae62', 10),
    ...[[-1, 0.62], [1, 0.74]].flatMap(([s, y]) => [
      cyl({ c: [s * 0.25, y, 0], r: 0.065, len: 0.16, axis: 'x', sides: 7 }, soft('#5fae62')),
      pill([s * 0.33, y + 0.09, 0], 0.07, 0.32, '#5fae62', 6),
    ]),
    ...slit(0.7, 0.198, 0.24, '#fff3c9', [0.2, 0.2]),
  ]),
  part: () => merge([
    ...[0, 1, 2, 3, 4, 5].map((i) => blob({ c: [cos(i * PI / 3) * 0.1, 0.03, sin(i * PI / 3) * 0.1], r: [0.085, 0.025, 0.05], seg: [5, 3], rot: [0, -i * PI / 3, 0] }, soft('#f2719c'))),
    spot([0, 0.045, 0], 0.055, '#ffd23e', [0, 0], 9, 0.04),
  ]),
  at: [0, 1.06, 0.03],
  move: (k) => ({ lift: [0, 0.05 * k, 0], turn: [0.25 + 0.35 * k, k * PI, 0] }),
  slit: [0.7, 0.22],
};

/** A worm looks out. @type {Box} */
export const apple = {
  body: () => merge([
    cyl({ c: [0, 0.18, 0], r: 0.05, len: 0.36, sides: 6 }, soft(WOOD)),
    blob({ c: [0, 0.66, 0], r: [0.35, 0.33, 0.3], seg: [12, 9], shape: (v, u) => { v.y -= 0.12 * Math.max(0, u.y) ** 8; v.x *= 1 + 0.1 * u.y; } }, soft('#d9483a')),
    cyl({ c: [0.02, 0.96, 0], r: 0.025, len: 0.2, sides: 5, rot: [0, 0, -0.25] }, soft(WOOD)),
    blob({ c: [0.14, 1.0, 0.01], r: [0.13, 0.03, 0.07], seg: [7, 4], rot: [0, 0, 0.35] }, soft('#74c65c')),
    ...slit(0.64, 0.298, 0.28, '#ffe9cf', [0.35, 0.3]),
  ]),
  part: () => merge([
    ...[0, 1, 2].map((i) => blob({ c: [0.04 * i * i * 0.5, 0.075 * i, 0], r: [0.062, 0.055, 0.062], seg: [7, 4] }, soft(i % 2 ? '#a8d65f' : '#bce673'))),
    ...[-0.028, 0.028].map((x) => spot([0.08 + x, 0.165, 0.045], 0.016, DARK, undefined, 6, 0.04)),
  ]),
  at: [-0.15, 0.82, 0.08],
  move: (k) => ({ lift: [-0.03 * k, 0.13 * k, 0.03 * k], turn: [0, 0, 0.35 * sin(k * PI * 2)] }),
  slit: [0.64, 0.31],
};

/** A flower comes up out of it. @type {Box} */
export const boot = {
  body: () => merge([
    flat([0, 0.03, 0.06], [0.44, 0.06, 0.62], '#e8c48f'),
    blob({ c: [0, 0.17, 0.2], r: [0.21, 0.16, 0.23], seg: [9, 6] }, soft('#3f9fc4')),
    cyl({ c: [0, 0.5, -0.05], r: 0.21, top: 0.235, len: 0.84, sides: 12 }, soft('#3f9fc4')),
    cyl({ c: [0, 0.9, -0.05], r: 0.255, len: 0.08, sides: 12 }, soft('#ffd23e')),
    bare(cyl({ c: [0, 0.932, -0.05], r: 0.215, len: 0.035, sides: 12 }, soft('#4b3226'))),
    ...slit(0.68, 0.178, 0.28, '#ffd23e', [0.23, 0.23]),
  ]),
  part: () => merge([
    cyl({ c: [0, -0.1, 0], r: 0.02, len: 0.36, sides: 5 }, soft('#5f9a4a')),
    ...[0, 1, 2, 3, 4].map((i) => blob({ c: [cos(i * PI * 0.4 + 0.3) * 0.085, 0.12 + sin(i * PI * 0.4 + 0.3) * 0.085, 0], r: [0.062, 0.062, 0.03], seg: [6, 4] }, soft('#fffaf0'))),
    spot([0, 0.12, 0.022], 0.05, '#ffb52e', undefined, 9, 0.04),
  ]),
  at: [0, 0.8, -0.05],
  move: (k) => ({ lift: [0, 0.05 + 0.27 * k, 0], turn: [-0.2, 0.3, 0.2 * sin(k * PI * 2)] }),
  slit: [0.68, 0.2],
};


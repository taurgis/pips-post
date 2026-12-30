/** @file Letter boxes that are an animal, or its house. */

import { DARK, WOOD, bare, blob, block, cyl, eye, flat, merge, post, prism, slit, soft, spot } from './kit.js';

/** @typedef {import('./kit.js').Box} Box */
const { PI, cos, sin } = Math;

/** Its mouth is the slit; the top of its head goes down as it swallows. @type {Box} */
export const frog = {
  body: () => merge([
    post(0.5, '#4f8f4a'),
    // Flat where its mouth is, with the red of its tongue on it.
    blob({ c: [0, 0.66, 0], r: [0.34, 0.2, 0.3], seg: [12, 6], shape: (v) => { v.y = Math.min(v.y, 0.09); } }, soft('#74c65c')),
    bare(cyl({ c: [0, 0, 0], r: 1, len: 0.035, sides: 12 }, '#d8505c').scale(0.27, 1, 0.23).translate(0, 0.745, 0.01)),
  ]),
  part: () => merge([
    blob({ c: [0, 0.02, 0.27], r: [0.34, 0.15, 0.31], seg: [12, 5], shape: (v) => { v.y = Math.max(v.y, -0.06); } }, soft('#74c65c')),
    // Its eyes stand on its head, each in a lid.
    ...[-0.17, 0.17].flatMap((x) => [
      blob({ c: [x, 0.155, 0.31], r: [0.11, 0.115, 0.1], seg: [8, 5] }, soft('#74c65c')),
      ...eye(x, 0.165, 0.395, 0.08, [1.35, 0]),
    ]),
  ]),
  at: [0, 0.8, -0.27],
  move: (k) => ({ turn: [-0.24 - 0.3 * sin(k * PI) + 0.2 * k, 0, 0] }),
  slit: [0.8, 0.27],
};

/** The bird comes out of its door to see who is there. @type {Box} */
export const birdhouse = {
  body: () => merge([
    post(0.5),
    block([0, 0.76, 0], [0.46, 0.6, 0.4], 0.03, '#5aa6c4'),
    prism([[-0.36, 1.02], [0.36, 1.02], [0, 1.32]], -0.24, 0.23, '#e4573d'),
    spot([0, 0.88, 0.18], 0.125, DARK, undefined, 14),
    ...slit(0.62, 0.2),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.115, 0.115, 0.13], seg: [9, 6] }, soft('#ffd23e')),
    cyl({ c: [0, -0.02, 0.17], r: 0.045, top: 0, len: 0.12, axis: 'z', sides: 5 }, soft('#e8862a')),
    ...[-0.06, 0.06].map((x) => spot([x, 0.045, 0.095], 0.026, DARK, [1.3, x * 7], 7)),
  ]),
  at: [0, 0.88, -0.05],
  move: (k) => ({ lift: [0, 0, 0.29 * k], turn: [0, 0, 0.3 * sin(k * PI * 2)] }),
  slit: [0.62, 0.22],
};

/** It turns its head all the way round, as only an owl can. @type {Box} */
export const owl = {
  body: () => merge([
    post(0.42),
    blob({ c: [0, 0.68, 0], r: [0.27, 0.3, 0.24], seg: [10, 6] }, soft('#a9774f')),
    // Its wings lie along its sides.
    ...[-1, 1].map((s) => blob({ c: [s * 0.245, 0.66, -0.02], r: [0.07, 0.23, 0.17], seg: [7, 4], rot: [0, 0, s * 0.12] }, soft('#7d5138'))),
    ...slit(0.66, 0.24, 0.26, '#f0dcb8', [0.27, 0.24]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0], r: [0.29, 0.2, 0.24], seg: [10, 6] }, soft('#a9774f')),
    ...[-1, 1].map((s) => cyl({ c: [s * 0.2, 0.17, 0.03], r: 0.07, top: 0, len: 0.16, sides: 5, rot: [0, 0, -s * 0.75] }, soft('#7d5138'))),
    // The pale rings round its eyes make it an owl.
    ...[-1, 1].flatMap((s) => [spot([s * 0.125, 0.02, 0.2], 0.122, '#f0dcb8', [1.5, s * 0.22], 11), ...eye(s * 0.125, 0.025, 0.215, 0.085, [1.5, s * 0.22])]),
    bare(cyl({ c: [0, -0.05, 0.25], r: 0.05, top: 0, len: 0.12, sides: 5, rot: [PI - 0.3, 0, 0] }, soft('#f0a63c'))),
  ]),
  at: [0, 1.0, 0.01],
  move: (k) => ({ turn: [0, PI * 2 * k * k * (3 - 2 * k), 0], lift: [0, 0.03 * sin(k * PI), 0] }),
  slit: [0.66, 0.26],
};

/** It wags its tail. @type {Box} */
export const fish = {
  body: () => merge([
    post(0.45, '#4a7f96'),
    blob({ c: [0.02, 0.74, 0], r: [0.38, 0.29, 0.22], seg: [12, 8] }, soft('#ff9a3d')),
    // Its lips.
    ...[-0.022, 0.022].map((y) => blob({ c: [-0.365, 0.72 + y, 0.02], r: [0.035, 0.026, 0.06], seg: [6, 4] }, soft('#e4573d'))),
    prism([[-0.14, 0.98], [0.24, 0.92], [0.2, 1.14], [0.06, 1.16]], -0.035, 0.035, '#e4573d'),
    ...eye(-0.215, 0.85, 0.135, 0.07, [1.2, -0.5]),
    ...slit(0.68, 0.215, 0.28, '#fff3df', [0.38, 0.22]),
  ]),
  part: () => merge([prism([[0, 0], [0.26, 0.2], [0.2, 0], [0.26, -0.2]], -0.03, 0.03, '#e4573d')]),
  at: [0.36, 0.74, 0],
  move: (k) => ({ turn: [0, 0.75 * sin(k * PI * 4), 0] }),
  slit: [0.68, 0.23],
};

/** It puts out its head, on the side where Pip does not stand. @type {Box} */
export const snail = {
  body: () => merge([
    blob({ c: [0.04, 0.09, 0.05], r: [0.46, 0.1, 0.2], seg: [10, 4] }, soft('#e8c48f')),
    cyl({ c: [-0.08, 0.52, 0], r: 0.38, len: 0.3, axis: 'z', sides: 14 }, soft('#c77fb0')),
    bare(cyl({ c: [-0.08, 0.52, 0], r: 0.29, len: 0.33, axis: 'z', sides: 14 }, soft('#f0bfe0'))),
    bare(cyl({ c: [-0.06, 0.46, 0], r: 0.13, len: 0.35, axis: 'z', sides: 10 }, soft('#c77fb0'))),
    ...slit(0.68, 0.17, 0.28, '#fff3df'),
  ]),
  part: () => merge([
    cyl({ c: [0, 0.14, 0], r: 0.11, top: 0.08, len: 0.3, sides: 7 }, soft('#e8c48f')),
    blob({ c: [0.02, 0.32, 0.03], r: [0.13, 0.11, 0.13], seg: [8, 5] }, soft('#e8c48f')),
    ...[-0.075, 0.075].flatMap((x) => [
      cyl({ c: [x, 0.45, 0.03], r: 0.02, len: 0.18, sides: 4 }, soft('#e8c48f')),
      blob({ c: [x, 0.56, 0.04], r: [0.055, 0.055, 0.05], seg: [6, 4] }, soft('#ffffff')),
      spot([x, 0.56, 0.08], 0.03, DARK, undefined, 8, 0.04),
    ]),
  ]),
  at: [0.36, 0.02, 0.16],
  move: (k) => ({ lift: [0.03 * k, 0.14 * k, 0.02 * k], turn: [0, 0, -0.12 - 0.12 * k + 0.16 * sin(k * PI * 3)] }),
  slit: [0.68, 0.19],
};

/** Its tail goes up. @type {Box} */
export const cat = {
  body: () => merge([
    post(0.42),
    block([0, 0.74, 0], [0.56, 0.5, 0.36], 0.12, '#8f9bb0'),
    ...[-1, 1].map((s) => prism([[s * 0.17 - 0.1, 0.94], [s * 0.17 + 0.1, 0.94], [s * 0.21, 1.16]], -0.06, 0.06, '#8f9bb0')),
    ...eye(-0.125, 0.885, 0.16, 0.065), ...eye(0.125, 0.885, 0.16, 0.065),
    ...[-1, 1].map((s) => bare(prism([[s * 0.17 - 0.05, 0.97], [s * 0.17 + 0.05, 0.97], [s * 0.2, 1.1]], 0.035, 0.072, '#f49ab4'))),
    spot([0, 0.805, 0.175], 0.035, '#f49ab4', undefined, 3),
    ...[-1, 1].flatMap((s) => [0.02, -0.03].map((y) => bare(flat([s * 0.18, 0.8 + y, 0.175], [0.13, 0.014, 0.035], '#fff7e6', [0, 0, s * y * 4])))),
    ...slit(0.63, 0.182, 0.28, '#fff7e6'),
  ]),
  part: () => merge([
    cyl({ c: [0.1, 0.02, 0], r: 0.045, len: 0.22, axis: 'x', sides: 6 }, soft('#8f9bb0')),
    cyl({ c: [0.21, 0.14, 0], r: 0.045, len: 0.26, sides: 6 }, soft('#8f9bb0')),
    blob({ c: [0.21, 0.29, 0], r: [0.055, 0.07, 0.055], seg: [6, 4] }, soft('#fff7e6')),
  ]),
  at: [0.24, 0.64, -0.08],
  move: (k) => ({ turn: [0, 0, -1.1 + 1.2 * k + 0.25 * sin(k * PI * 3)] }),
  slit: [0.63, 0.205],
};

/** A bee comes out and flies round it. @type {Box} */
export const beehive = {
  body: () => merge([
    ...[-0.16, 0.16].map((x) => cyl({ c: [x, 0.17, 0], r: 0.045, len: 0.34, sides: 6 }, soft(WOOD))),
    flat([0, 0.35, 0], [0.7, 0.06, 0.68], WOOD),
    ...[[0.47, 0.315, 0.19], [0.655, 0.3, 0.19], [0.835, 0.25, 0.18], [0.99, 0.165, 0.15]].map(([y, r, len], i) => cyl(
      { c: [0, y, 0], r, top: r * 0.86, len, sides: 12 }, soft(i % 2 ? '#e8b04a' : '#f5c863'),
    )),
    ...slit(0.655, 0.29, 0.26, '#fff3c9', [0.28, 0.28]),
  ]),
  part: () => merge([
    blob({ c: [0, 0, 0.42], r: [0.09, 0.065, 0.065], seg: [8, 5] }, soft('#ffd23e')),
    ...[-0.03, 0.035].map((x) => bare(cyl({ c: [x, 0, 0.42], r: 0.067, len: 0.032, axis: 'x', sides: 9 }, soft(DARK)))),
    ...[-1, 1].map((s) => blob({ c: [0, 0.075, 0.42 + s * 0.05], r: [0.045, 0.012, 0.06], seg: [6, 3], rot: [s * -0.4, 0, 0] }, soft('#ffffff'))),
  ]),
  at: [0, 1.0, 0],
  move: (k) => ({ turn: [0, 0.5 + k * PI * 2, 0], lift: [0, 0.07 * sin(k * PI * 4) - 0.02 + 0.02 * cos(k * PI * 2), 0] }),
  slit: [0.66, 0.31],
};

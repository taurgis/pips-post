/**
 * @file The Town: tall row houses with stepped gables against each other, on paving. Here are its houses, what
 * every Town has on the ground, and its first look, along the canal. The other looks are in `town-looks.js`.
 */

import { blob, cyl, merge, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';
import { banked } from './layouts.js';
import { skyline } from './skyline.js';
import { land } from './villages/parts.js';
import { beside, WAYS } from './ways.js';

const walls = ['#e9b38f', '#f2d9a6', '#b9d3d8', '#e8a79a', '#d5dfb0', '#d9c3e6'];
const roofs = ['#8a4a3a', '#5d7f96', '#a35d3f', '#4f7d74', '#7a5f9c', '#8a4a3a'];
const FRAME = '#fff7cf';
const GLASS = '#5f87a0';
const STONE = '#f3ecdd';
const DOOR = '#7a4a35';

/** A flat piece, for what is too small to need round corners. @param {number[]} c @param {number[]} size @param {string} colour @param {number[]} [rot] */
const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** A window in its frame, with a bar down the middle. */
const pane = (x, y, wide, high) => [
  flat([x, y, 0.6], [wide, high, 0.08], FRAME),
  flat([x, y, 0.645], [wide - 0.1, high - 0.1, 0.01], GLASS),
  flat([x, y, 0.655], [0.04, high - 0.08, 0.01], FRAME),
];

/** One step of the gable: the front wall going on upwards, with stone or snow on top. @param {number} from its foot @param {number} to its top */
const step = (from, to, wide, wall, top) => [
  flat([0, (from + to) / 2 - 0.015, 0.55], [wide, to - from, 0.1], wall),
  flat([0, to - 0.015, 0.55], [wide + 0.05, top.high, 0.11], top.colour),
  ...(top.shade ? [flat([0, to - 0.03 - top.high / 2, 0.552], [wide + 0.05, 0.045, 0.112], top.shade)] : []),
];

/** How steep the roof behind the gable is, and how long each side of it. */
const PITCH = 0.367;
const SIDE = 1.25;

/**
 * Snow on the two sides of the roof: a thick white layer with blue under it, from the ridge down to short of
 * the eaves, so that a rim of tiles stays and the roof does not fade into the sky.
 */
const snowOn = ({ colour, shade }) => [-1, 1].flatMap((side) => [[0.08, -0.18, 1.14, shade], [0.15, -0.08, 1.1, colour]].map(([above, low, deep, paint]) => {
  const [cos, sin] = [Math.cos(PITCH), Math.sin(PITCH)];
  // Along the roof from its middle, towards the ridge: the higher a layer lies, the further it reaches.
  // The blue one reaches lower and further forward: it shows round the white as its shadow.
  const high = SIDE / 2 + (above + 0.035) * Math.tan(PITCH);
  const along = (low + high) / 2;
  const [x, y] = [side * (0.585 - along * cos + above * sin), 2.46 + along * sin + above * cos];
  return flat([x, y, -0.1], [high - low, 0.075, deep], paint, [0, 0, -side * PITCH]);
}));

/**
 * House number `kind`, 0 to 5. Its front is at z = 0.6 and its step reaches 0.76; the plate goes between the windows.
 * `top` lies on each step of the gable; with a `shade` it is snow, and lies on the roof too.
 */
const houses = (paints, tiles, top = { colour: STONE, high: 0.035 }) => (kind) => {
  const wall = paints[kind];
  const roof = tiles[kind];
  return merge([
    block([0, 1.12, 0], [2.33, 2.24, 1.2], 0.04, wall),
    flat([-0.585, 2.46, -0.1], [SIDE, 0.1, 1.06], roof, [0, 0, PITCH]),
    flat([0.585, 2.46, -0.1], [SIDE, 0.1, 1.06], roof, [0, 0, -PITCH]),
    ...(top.shade ? snowOn(top) : []),
    ...step(2.2, 2.52, 1.74, wall, top),
    ...step(2.46, 2.72, 1.14, wall, top),
    ...step(2.68, 2.92, 0.58, wall, top),
    ...pane(0, 2.29, 0.32, 0.32),
    ...pane(-0.84, 1.84, 0.38, 0.62),
    ...pane(0.84, 1.84, 0.38, 0.62),
    ...pane(0.28, 0.62, 0.58, 0.54),
    block([0.28, 0.32, 0.64], [0.68, 0.1, 0.14], 0.03, '#8fce62'),
    block([-0.55, 0.5, 0.6], [0.52, 0.96, 0.1], 0.05, DOOR),
    flat([-0.55, 0.86, 0.655], [0.34, 0.14, 0.01], GLASS),
    block([-0.55, 0.045, 0.67], [0.68, 0.09, 0.18], 0.02, STONE),
  ]);
};

const GREENS = ['#5fa861', '#6fb86a'];

/** A small round tree in a tub. */
export const tub = ([x, z], i) => [
  cyl({ c: [x, 0.19, z], r: 0.22, top: 0.3, len: 0.38, sides: 9 }, soft('#a35d3f')),
  cyl({ c: [x, 0.52, z], r: 0.06, len: 0.32, sides: 6 }, soft(DOOR)),
  blob({ c: [x, 0.96, z], r: [0.4, 0.42, 0.4], seg: [10, 7] }, soft(GREENS[i % 2])),
];

/** A low row behind the houses. */
export const TUBS = [-9.8, -8.4, -7, -5.6, 5.6, 7, 8.4, 9.8].map((x) => [x, -4.2]);

/** Where the houses across the street stand. */
export const FAR_Z = -6.6;

/** Where what is before the path begins and ends, seen from the houses. */
export const NEAR = 3.55;
export const OVER = 5.75;

/** Rows of cobbles on both quays: always the same, as a stone does not move. */
export const cobbles = (colours) => [2.92, 3.22, 6.2].flatMap((z, row) => Array.from({ length: 31 }, (_, i) => flat(
  [-8 + i * 0.52 + (row % 2) * 0.26, 0.004, z],
  [0.4, 0.008, 0.2],
  colours[(i * 2 + row) % 3],
)));

/** A kerb of stone along the far edge of the quay, or of both quays. */
export const kerbs = (colour, at = [NEAR, OVER]) => at.map((z, i) => flat([0, 0.05 - i * 0.01, z], [90, 0.1 - i * 0.02, 0.18], colour));

/** Lamps on the near quay, but not where the path goes. @param {import('./ways.js').Way} way @param {number[]} at their x */
export const lamps = (way, at = [-3.4, 3.4, -7.2, 7.2]) => at.filter((x) => beside(way, x, 3.05, 0.16)).flatMap((x) => [
  cyl({ c: [x, 0.55, 3.05], r: 0.05, len: 1.1, sides: 6 }, soft('#4a5b66')),
  block([x, 1.2, 3.05], [0.24, 0.28, 0.24], 0.06, '#ffe28a'),
  flat([x, 1.37, 3.05], [0.32, 0.07, 0.32], '#4a5b66'),
]);

/** Light on the water: x, z and how wide. */
const RIPPLES = [[-5.6, 4.5, 0.9], [-3.1, 5.1, 0.7], [-1.2, 4.2, 0.55], [0.5, 5, 1], [3.7, 4.3, 0.8], [5.3, 5.2, 0.6], [-7.4, 5.2, 0.8], [7.6, 4.6, 0.9]];
const SETTS = ['#c9bda2', '#e5dcc8', '#cfc4ac'];

/** The canal: water with a shade under the near wall, a kerb of stone on both sides and posts to tie a boat to. */
const canal = () => [
  flat([0, 0.012, (NEAR + OVER) / 2], [90, 0.01, OVER - NEAR], '#7fbcdc'),
  flat([0, 0.019, NEAR + 0.22], [90, 0.004, 0.34], '#619ebf'),
  ...RIPPLES.map(([x, z, wide]) => flat([x, 0.022, z], [wide, 0.004, 0.07], '#c4e4f0')),
  ...kerbs(STONE),
  ...Array.from({ length: 12 }, (_, i) => cyl({ c: [-8.8 + i * 1.6, 0.21, NEAR], r: 0.075, top: 0.06, len: 0.24, sides: 7 }, soft('#4a5b66'))),
];

/** A rowing boat tied up: where its middle is. */
const boat = (x, z) => [
  blob({ c: [x, 0.1, z], r: [0.92, 0.2, 0.38], seg: [12, 7] }, soft('#c9573f')),
  blob({ c: [x, 0.25, z], r: [0.74, 0.07, 0.27], seg: [12, 5] }, soft('#8a5a3c')),
  ...[-0.28, 0.26].map((at) => flat([x + at, 0.32, z], [0.13, 0.04, 0.5], '#e8c48f')),
];

/** The paving, the path, the canal and what stands round them: one drawing, and it never moves. */
const ground = (way = WAYS.straight) => merge([
  ...land('#d8cdb8', '#b09c7c', '#efe3cb', way),
  ...cobbles(SETTS),
  ...canal(),
  ...boat(1.7, 4.55),
  ...boat(-6.4, 4.75),
  ...lamps(way),
  ...TUBS.flatMap(tub),
  ...skyline(FAR_Z),
]);

/**
 * One look of the Town: the same houses in its own colours, on its own ground.
 * @param {{ walls: string[], roofs: string[], sky: string, ground: (way?: import('./ways.js').Way) => import('three').BufferGeometry,
 *   top?: { colour: string, high: number, shade?: string }, bank?: [string, string] }} recipe
 * @returns {import('./village.js').Place}
 */
export const townOf = ({ walls: paint, roofs: tiles, sky, ground: lay, top, bank = ['#c4b69b', '#efe3cb'] }) => ({
  paved: true,
  walls: paint, roofs: tiles, house: houses(paint, tiles, top), ground: lay, sky, high: 2.9, wide: 3.55, base: banked(...bank),
});

export const town = townOf({ walls, roofs, sky: '#bfe9f8', ground });

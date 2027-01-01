/**
 * @file The City: high houses with flat roofs and three rows of windows, a shop here and there. Here are its
 * houses, what every City has on the ground, and its first look, with the tram. The others are in `city-looks.js`.
 */

import { blob, cyl, merge, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';
import { banked } from './layouts.js';
import { cityline } from './skyline-city.js';
import { tram } from './tram.js';
import { land } from './villages/parts.js';
import { beside, WAYS } from './ways.js';

const walls = ['#cfd9e6', '#f0cfae', '#c3dcd0', '#e6c1c6', '#dcd6ef', '#f3e4b8'];
const roofs = ['#3f5f78', '#a3553f', '#3d7a6c', '#8b4c62', '#5b4f8c', '#8d6a2f'];
const FRAME = '#fffaf0';
const GLASS = '#5f87a0';
const STONE = '#f6eede';
const METAL = '#4a5566';
/** Which kinds of house have a shop on the ground floor. */
const SHOPS = [1, 4];

/** A flat piece, for what is too small to need round corners. @param {number[]} c @param {number[]} size @param {string} colour @param {number[]} [rot] */
const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** A window in its frame, with a sill. */
const pane = (x, y, wide, high) => [
  flat([x, y, 0.6], [wide, high, 0.08], FRAME),
  flat([x, y, 0.645], [wide - 0.1, high - 0.1, 0.01], GLASS),
  flat([x, y - high / 2, 0.66], [wide + 0.08, 0.05, 0.1], STONE),
];

/** A shop: a wide window under an awning with stripes. */
const shop = (colour) => [
  flat([0.36, 0.52, 0.6], [1.04, 0.72, 0.08], FRAME),
  flat([0.36, 0.52, 0.645], [0.92, 0.6, 0.01], GLASS),
  flat([0.36, 0.52, 0.655], [0.04, 0.62, 0.01], FRAME),
  flat([0.36, 0.14, 0.62], [1.12, 0.1, 0.1], colour),
  flat([0.36, 0.99, 0.67], [1.2, 0.2, 0.05], colour, [-0.7, 0, 0]),
  ...[-0.36, -0.12, 0.12, 0.36].map((at) => flat([0.36 + at, 0.993, 0.674], [0.12, 0.2, 0.052], FRAME, [-0.7, 0, 0])),
];

/** The ground floor of a house where people live: one window with a flower box. */
const home = () => [
  ...pane(0.3, 0.6, 0.6, 0.56),
  flat([0.3, 0.3, 0.66], [0.66, 0.1, 0.14], '#8fce62'),
];

/** House number `kind`, 0 to 5. Its front is at z = 0.6; the plate goes between the first windows. */
const houses = (paints, tiles) => (kind) => {
  const wall = paints[kind];
  const roof = tiles[kind];
  return merge([
    block([0, 1.6, 0], [2.33, 3.2, 1.2], 0.04, wall),
    // The flat roof with its edge, and on every other one a small room on top.
    block([0, 3.24, 0.02], [2.36, 0.14, 1.34], 0.03, roof),
    flat([0, 3.315, 0], [2.08, 0.02, 1.04], '#c9ced8'),
    ...(kind % 2 ? [flat([0.55, 3.35, -0.2], [0.5, 0.1, 0.5], wall)] : [flat([-0.5, 3.34, -0.25], [0.22, 0.12, 0.22], METAL)]),
    ...[-0.86, 0.86].flatMap((x) => pane(x, 1.7, 0.36, 0.56)),
    ...[2.38, 2.9].flatMap((y) => [-0.74, 0, 0.74].flatMap((x) => pane(x, y, 0.4, 0.38))),
    ...(SHOPS.includes(kind) ? shop(roof) : home()),
    block([-0.6, 0.5, 0.6], [0.48, 0.96, 0.1], 0.05, roof),
    flat([-0.6, 0.78, 0.655], [0.3, 0.22, 0.01], GLASS),
    block([-0.6, 0.045, 0.67], [0.64, 0.09, 0.18], 0.02, STONE),
  ]);
};

/** A slim tree in a square bed. */
export const tree = (x) => [
  flat([x, 0.08, -4.2], [0.7, 0.16, 0.7], '#9a8a78'),
  cyl({ c: [x, 0.42, -4.2], r: 0.07, len: 0.56, sides: 6 }, soft('#7a5a45')),
  blob({ c: [x, 1.18, -4.2], r: [0.36, 0.66, 0.36], seg: [10, 7] }, soft('#5fa877')),
];

/** Street lamps with two heads on the pavement, but not where the path goes. @param {import('./ways.js').Way} way */
export const lamps = (way) => [-3.4, 3.4].filter((x) => beside(way, x, 3.02, 0.2)).flatMap((x) => [
  cyl({ c: [x, 0.66, 3.02], r: 0.05, len: 1.32, sides: 6 }, soft(METAL)),
  flat([x, 1.3, 3.02], [0.5, 0.05, 0.05], METAL),
  ...[-0.24, 0.24].map((at) => blob({ c: [x + at, 1.2, 3.02], r: [0.12, 0.11, 0.12], seg: [8, 5] }, soft('#ffe28a'))),
]);

/** Where what is before the pavement begins and ends, seen from the houses, and where the crossing is. */
export const NEAR = 3.5;
export const OVER = 6.3;
const CROSSING = 1.5;
/** Where the tram waits: left of the crossing. */
const TRAM = -1.6;

/** A kerb of stone on both sides. */
export const kerbs = () => [NEAR, OVER].map((z) => flat([0, 0.04, z], [90, 0.08, 0.16], STONE));

/** The road: tram rails, a crossing, a kerb on both sides and posts on the near one. @param {import('./ways.js').Way} way */
const road = (way) => [
  flat([0, 0.012, (NEAR + OVER) / 2], [90, 0.01, OVER - NEAR], '#a49ea6'),
  ...[4.35, 4.95].map((z) => flat([0, 0.02, z], [90, 0.01, 0.07], '#6f6872')),
  ...Array.from({ length: 6 }, (_, i) => flat([CROSSING - 1.1 + i * 0.44, 0.026, (NEAR + OVER) / 2], [0.24, 0.01, OVER - NEAR - 0.36], '#fbf5e8')),
  ...kerbs(),
  ...[-6.8, -5.2, -3.6, -2, -0.4, 3.4, 5, 6.6, 8.2].filter((x) => beside(way, x, NEAR - 0.16, 0.06))
    .map((x) => cyl({ c: [x, 0.2, NEAR - 0.16], r: 0.06, len: 0.3, sides: 7 }, soft(METAL))),
];

/** Lines between the big paving stones: always the same. */
export const joints = (colour) => [
  ...[2.98, -0.9, -2.4, -3.6].map((z) => flat([0, 0.003, z], [90, 0.006, 0.03], colour)),
  ...Array.from({ length: 19 }, (_, i) => flat([-9 + i, 0.004, 3.05], [0.03, 0.006, 0.66], colour)),
];

/** The pavement, the road and what stands on them: one drawing, and it never moves. */
const ground = (way = WAYS.straight) => merge([
  ...land('#e3d6c0', '#b09470', '#f4e7ca', way),
  ...joints('#cfc0a5'),
  ...road(way),
  ...tram(TRAM, (NEAR + OVER) / 2 - 0.25),
  ...lamps(way),
  ...[-8.6, -6.8, 5.4, 7.2, 9].flatMap(tree),
  ...cityline(-6.6),
]);

/**
 * One look of the City: the same houses in its own colours, on its own ground.
 * @param {{ walls: string[], roofs: string[], sky: string, ground: (way?: import('./ways.js').Way) => import('three').BufferGeometry,
 *   bank?: [string, string] }} recipe
 * @returns {import('./village.js').Place}
 */
export const cityOf = ({ walls: paint, roofs: tiles, sky, ground: lay, bank = ['#c6ae8c', '#f4e7ca'] }) => ({
  paved: true,
  walls: paint, roofs: tiles, house: houses(paint, tiles), ground: lay, sky, high: 3.4, wide: 3.55, base: banked(...bank),
});

export const city = cityOf({ walls, roofs, sky: '#c6e2f7', ground });

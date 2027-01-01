/**
 * @file What every village is made of: the lawn and the path, round things seen flat, hills and houses far
 * off. A village of its own is a short recipe on these (`ghost.js`, `farm.js`, `christmas.js`).
 */

import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three';
import { blob, cyl, paint, slab, soft } from 'pips-engine/look/geo.js';
import { front } from '../skyline.js';
import { block } from '../block.js';
import { SQUARE, WAYS } from '../ways.js';

export { block, blob, cyl, front, slab, soft };

/** Where the hills and what is far off stand. The ground runs on a little behind them. */
export const FAR = -7;

/** A flat piece, for what is too small to need round corners. @param {number[]} c @param {number[]} size @param {string} colour @param {number[]} [rot] */
export const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** Where the path is measured: closely where it can be seen, and once far off to each side. */
const ALONG = [-45, ...Array.from({ length: 81 }, (_, i) => -12 + i * 0.3), 45];

/** A flat strip on the ground between the two edges of a way. @param {import('../ways.js').Way} way */
export function strip(way, y, colour, from = ALONG) {
  const geometry = new BufferGeometry();
  const at = from.flatMap((x) => {
    const [back, face] = way(x);
    return [x, y, back, x, y, face];
  });
  geometry.setAttribute('position', new Float32BufferAttribute(at, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(from.flatMap(() => [0, 1, 0, 0, 1, 0]), 3));
  geometry.setIndex(from.slice(1).flatMap((_, i) => [2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2]));
  return paint(geometry, colour);
}

/**
 * The ground, from behind the far hills to behind the child, in bands: as one slab of two huge triangles a
 * browser that draws without a graphics chip let it cover paths and whole houses.
 * @param {string} colour
 */
const field = (colour) => Array.from({ length: 6 }, (_, i) => {
  const [from, to] = [-8 + (i * 38) / 6, -8 + ((i + 1) * 38) / 6];
  return strip(() => [from, to], 0, colour, [-45, 0, 45]);
});

/** The ground and the path that Pip walks on. @param {string} ground @param {string} edge @param {string} path */
export const land = (ground, edge, path, way = WAYS.straight) => [
  ...field(ground),
  strip((x) => { const [back, face] = way(x); return [back - 0.15, face + 0.15]; }, 0.009, edge),
  strip(way, 0.015, path),
  ...(way === WAYS.square ? paving(edge, path) : []),
];

/** A ring of paving in the middle of a square. */
const paving = (edge, path) => [[0.62, edge, 0.017], [0.52, path, 0.019]].map(([size, colour, y]) => {
  const [wide, deep] = [SQUARE.wide * size, SQUARE.deep * size];
  const half = (x) => deep * Math.sqrt(Math.max(0, 1 - (x / wide) ** 2));
  return strip((x) => [SQUARE.z - half(x), SQUARE.z + half(x)], y, colour, Array.from({ length: 33 }, (_, i) => -wide * Math.cos((i / 32) * Math.PI)));
});

/** A round hill. @param {number} x of its top @param {number} wide half of it @param {number} high @param {string} colour */
export const hill = (x, z, wide, high, colour) => front(
  Array.from({ length: 9 }, (_, i) => {
    const half = 1 - i / 8;
    return [high * Math.cos((half * Math.PI) / 2) ** 2, wide * half];
  }),
  x, z, colour,
);

/** A flat circle that faces the child. @param {number} x @param {number} y of its middle */
export const disc = (x, y, z, r, colour) => front(
  Array.from({ length: 13 }, (_, i) => {
    const turn = (i / 12) * Math.PI;
    return [y - r * Math.cos(turn), r * Math.sin(turn)];
  }),
  x, z, colour,
);

/**
 * A shape drawn from the front, given depth: a roof that no box can make.
 * @param {number[][]} outline `[x, y]` @param {number} back @param {number} face @param {string} colour
 */
export function prism(outline, back, face, colour) {
  const shape = new Shape();
  outline.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const extruded = new ExtrudeGeometry(shape, { depth: face - back, bevelEnabled: false });
  extruded.translate(0, 0, back);
  // Only what `merge` takes, and with an index, as the other shapes have one.
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(extruded.attributes.position.array, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(extruded.attributes.normal.array, 3));
  geometry.setIndex([...Array(extruded.attributes.position.count).keys()]);
  extruded.dispose();
  return paint(geometry, soft(colour));
}

/**
 * A village as the street takes it: six houses in their colours and one ground.
 * @param {{ walls: string[], roofs: string[], sky: string, shore?: boolean, base: (y: number) => import('three').BufferGeometry[], house: (kind: number) => import('three').BufferGeometry, ground: (way?: import('../ways.js').Way) => import('three').BufferGeometry }} recipe
 * @returns {import('../village.js').Place} as high and wide as the first village, before a shape lifts or turns its houses
 */
export const villageOf = (recipe) => ({ ...recipe, high: 2.3, wide: 3.45 });

/** A far mountain with a pointed top, with snow on it if `snow` is given. */
export const peak = (x, z, wide, high, colour, snow) => [
  front([[0, wide], [high, 0]], x, z, colour),
  ...(snow ? [front([[high * 0.66, wide * 0.34], [high, 0]], x, z + 0.01, snow)] : []),
];

/** A palm: a leaning trunk and leaves all round. @param {number[]} at x, z and size */
export const palm = ([x, z, s]) => [
  cyl({ c: [x, 0.7 * s, z], r: 0.11 * s, top: 0.07 * s, len: 1.4 * s, sides: 6, rot: [0, 0, -0.12] }, soft('#a9794f')),
  ...[0, 1, 2, 3, 4, 5].map((i) => blob({
    c: [x + 0.08 * s + Math.cos(i * 1.047) * 0.34 * s, 1.42 * s - (i % 2) * 0.06, z + Math.sin(i * 1.047) * 0.34 * s],
    r: [0.38 * s, 0.07 * s, 0.13 * s], seg: [8, 4], rot: [0, -i * 1.047, -0.3],
  }, soft(i % 2 ? '#4fa259' : '#66b85f'))),
];

/** A fir: three dark tiers. @param {number[]} at x, z and size */
export const fir = ([x, z, s]) => [
  cyl({ c: [x, 0.12 * s, z], r: 0.11 * s, len: 0.24 * s, sides: 6 }, soft('#7a5a45')),
  ...[[0.55, 0.55], [0.95, 0.44], [1.33, 0.32]].map(([y, r]) => cyl({ c: [x, y * s, z], r: r * s, top: 0, len: 0.66 * s, sides: 8 }, soft('#3f7a55'))),
];

/** A rock or a heap of anything. @param {number[]} at x, z and size @param {string} colour */
export const rock = ([x, z, s], colour) => blob({ c: [x, 0.1 * s, z], r: [0.34 * s, 0.22 * s, 0.28 * s], seg: [7, 5] }, soft(colour));

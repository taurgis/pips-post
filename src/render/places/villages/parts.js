/**
 * @file What every village is made of: the lawn and the path, round things seen flat, hills and houses far
 * off. A village of its own is a short recipe on these (`ghost.js`, `farm.js`, `christmas.js`).
 */

import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three';
import { blob, cyl, paint, slab, soft } from 'pips-engine/look/geo.js';
import { front } from '../skyline.js';
import { block } from '../block.js';

export { block, blob, cyl, front, slab, soft };

/** Where the hills and what is far off stand. The ground runs on a little behind them. */
export const FAR = -7;

/** A flat piece, for what is too small to need round corners. @param {number[]} c @param {number[]} size @param {string} colour @param {number[]} [rot] */
export const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** The ground and the path that Pip walks on. @param {string} ground @param {string} edge @param {string} path */
export const land = (ground, edge, path) => [
  slab({ c: [0, -0.05, 11], size: [90, 0.1, 38] }, ground),
  slab({ c: [0, 0.004, 1.75], size: [90, 0.01, 1.9] }, edge),
  slab({ c: [0, 0.01, 1.75], size: [90, 0.01, 1.6] }, path),
];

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
 * @param {{ walls: string[], roofs: string[], sky: string, house: (kind: number) => import('three').BufferGeometry, ground: () => import('three').BufferGeometry }} recipe
 * @returns {import('../village.js').Place} as high and wide as the first village, so that Pip and the numbers stay where they are
 */
export const villageOf = (recipe) => ({ ...recipe, high: 2.3, wide: 3.45 });

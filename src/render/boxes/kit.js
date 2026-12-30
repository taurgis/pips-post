/** @file What the letter boxes are built from. A box stands on its origin with its slit towards +z; Pip comes from there. */

import { BoxGeometry, BufferAttribute, Vector3 } from 'three';
import { merge as glue, paint } from 'pips-engine/look/geo.js';
import { blob, block, cyl, flat, prism, soft } from '../places/villages/parts.js';

export { blob, block, cyl, flat, prism, soft };

export const INK = '#173f45';
export const WOOD = '#7a4a35';
/** What is deep or black: a slit, a hole, the middle of an eye. */
export const DARK = '#0f2c32';

const along = new Vector3();

/**
 * @typedef {Object} Box
 * @property {() => import('three').BufferGeometry} body what stands still
 * @property {() => import('three').BufferGeometry} part what answers when the letter is in; its hinge is the origin
 * @property {number[]} at where that hinge is
 * @property {(k: number) => { turn?: number[], lift?: number[] }} move how the part turns and lifts, from 0 at rest to 1
 * @property {number[]} slit the middle of the slit: how high and how far to the front
 */

/** The post under a box. @param {number} high */
export const post = (high, colour = WOOD) => cyl({ c: [0, high / 2, 0], r: 0.05, len: high, sides: 6 }, soft(colour));

/** How far a bare shape draws its line in instead of out: into itself, where nobody sees it. */
const INWARD = -0.72;

/**
 * Without a dark line: for what lies on something else, such as an eye or a slit. A line round it would come out
 * of what it lies on in loose pieces. At least 0.03 thick, or the line comes out at the front.
 * @param {import('three').BufferGeometry} shape
 */
export function bare(shape) {
  if (!shape.index) shape.setIndex([...Array(shape.attributes.position.count).keys()]);
  const { position, normal } = shape.attributes;
  // All corners in one place go in together, or the line would tear open and show.
  /** @type {Map<string, Vector3>} */
  const places = new Map();
  const at = Array.from({ length: position.count }, (_, i) => {
    const key = [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 2000)).join();
    if (!places.has(key)) places.set(key, new Vector3());
    return places.get(key).add(along.fromBufferAttribute(normal, i));
  });
  const line = new Float32Array(position.count * 3);
  at.forEach((sum, i) => along.copy(sum).normalize().multiplyScalar(INWARD).toArray(line, i * 3));
  shape.setAttribute('inkNormal', new BufferAttribute(line, 3));
  shape.userData.inked = true;
  return shape;
}

/** All of a box in one, which keeps the lines as they are here. @param {import('three').BufferGeometry[]} shapes */
export function merge(shapes) {
  const one = glue(shapes);
  one.userData.inked = true;
  return one;
}

const UP = new Vector3(0, 1, 0);

/** Turns a box and sets it down, its lines with it. @param {import('three').BufferGeometry} shape */
export function setDown(shape, turn, x, z) {
  const line = shape.attributes.inkNormal;
  for (let i = 0; i < line.count; i += 1) {
    along.fromBufferAttribute(line, i).applyAxisAngle(UP, turn);
    line.setXYZ(i, along.x, along.y, along.z);
  }
  return shape.rotateY(turn).translate(x, 0, z);
}

/**
 * A round spot that lies on something. @param {number[]} at @param {number} r @param {string} colour
 * @param {[number, number]} [way] where it looks: from straight up to the front, and round to the right
 */
export function spot([x, y, z], r, colour, way = [Math.PI / 2, 0], sides = 12, thick = 0.05) {
  const disc = cyl({ c: [0, 0, 0], r, len: thick, sides }, colour);
  // Its underside is never seen: the last of its triangles.
  disc.setIndex([...disc.index.array.slice(0, sides * 9)]);
  return bare(disc.rotateX(way[0]).rotateY(way[1]).translate(x, y, z));
}

/** A strip that lies round a front: across `a` and forward `b`, as an ellipse seen from above. */
function strip([x, y, z], [wide, high, deep], [a, b], colour) {
  const shape = new BoxGeometry(wide, high, deep, 4, 1, 1);
  shape.deleteAttribute('uv');
  const at = shape.attributes.position;
  for (let i = 0; i < at.count; i += 1) at.setZ(i, at.getZ(i) - b * (1 - Math.sqrt(1 - Math.min(1, (at.getX(i) / a) ** 2))));
  // Its back, the last of its sides, is never seen.
  shape.setIndex([...shape.index.array.slice(0, -24)]);
  return bare(paint(shape.translate(x, y, z), soft(colour)));
}

/**
 * The dark slit in its rim. @param {number} y @param {number} z of the front there @param {number} [wide]
 * @param {string} [rim] @param {[number, number]} [round] a round front: half of how wide and how deep it is at that height
 */
export const slit = (y, z, wide = 0.3, rim = '#fff7cf', round) => (round ? [
  strip([0, y, z - 0.01], [wide + 0.075, 0.13, 0.05], round, rim),
  strip([0, y, z + 0.008], [wide, 0.065, 0.035], round, DARK),
] : [
  bare(flat([0, y, z - 0.01], [wide + 0.075, 0.13, 0.05], rim)),
  bare(flat([0, y, z + 0.008], [wide, 0.065, 0.035], DARK)),
]);

/** A round eye that looks at the child: white with a dark middle. */
export const eye = (x, y, z, r, way) => {
  const [up, round] = way ?? [Math.PI / 2, 0];
  const out = 0.02;
  const front = [x + Math.sin(up) * Math.sin(round) * out, y + Math.cos(up) * out, z + Math.sin(up) * Math.cos(round) * out];
  return [spot([x, y, z], r, '#ffffff', way), spot(front, r * 0.58, DARK, way, 10)];
};

/** The upper half of a shape, flat below. @param {import('three').BufferGeometry} shape */
export function half(shape) {
  const at = shape.attributes.position;
  for (let i = 0; i < at.count; i += 1) at.setY(i, Math.max(0, at.getY(i)));
  return shape;
}

/** A post with round ends. @param {number[]} c its middle @param {number} r @param {number} high all of it @param {string} colour */
export const pill = (c, r, high, colour, sides = 9) => blob({
  c, r: [r, r, r], seg: [sides, 6], shape: (v, u) => { if (Math.abs(u.y) > 0.01) v.y += Math.sign(u.y) * (high / 2 - r); },
}, soft(colour));

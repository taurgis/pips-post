/** @file The shapes of the street: houses, a letter box with its flag, the letter, trees and the ground. */

import { Mesh } from 'three';
import { blob, box, cyl, merge, slab, soft } from 'pips-engine/look/geo.js';
import { actorInk, plainMaterial, sceneryMaterial } from 'pips-engine/look/materials.js';

const DETAIL = { box: 1 };
const LEAVES = [12, 8];
const WALLS = ['#ffd9a0', '#bfe3f2', '#ffc3b5', '#d9efb4', '#f3d0ee', '#fff0c2'];
const ROOFS = ['#e4573d', '#4f8fb8', '#d9743a', '#3f9a8c', '#8c6bb8', '#e4573d'];
/** So many different houses there are. */
export const KINDS = WALLS.length;

/** A rounded block. @param {number[]} c its middle @param {number[]} size @param {number} radius @param {string} colour */
const block = (c, size, radius, colour) => box({ c, size, radius, detail: DETAIL }, soft(colour));

/** Something a child plays with: with a dark line round it, and a shadow. @param {import('three').BufferGeometry} geometry */
export function figure(geometry) {
  const mesh = new Mesh(geometry, plainMaterial);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const line = new Mesh(geometry, actorInk);
  mesh.add(line);
  return mesh;
}

/** House number `kind`, 0 to 5. Its front is at z = 0.6; the number plate goes above the door. @param {number} kind */
export const houseShape = (kind) => merge([
  block([0, 0.75, 0], [1.7, 1.5, 1.2], 0.1, WALLS[kind]),
  block([0, 1.55, 0], [2, 0.2, 1.5], 0.08, ROOFS[kind]),
  block([0, 1.76, 0], [1.6, 0.26, 1.15], 0.1, ROOFS[kind]),
  block([0, 1.98, 0], [1.1, 0.24, 0.8], 0.1, ROOFS[kind]),
  block([0.5, 2.05, -0.1], [0.24, 0.6, 0.24], 0.05, '#b9774a'),
  block([-0.4, 0.42, 0.6], [0.48, 0.82, 0.1], 0.05, '#7a4a35'),
  block([0.38, 0.6, 0.6], [0.46, 0.4, 0.08], 0.04, '#fff7cf'),
  block([0.38, 0.36, 0.64], [0.56, 0.12, 0.16], 0.04, '#8fce62'),
]);

/** The letter box on its post. The slit is at z = 0.23, 0.78 high. */
export const boxShape = () => merge([
  cyl({ c: [0, 0.31, 0], r: 0.05, len: 0.62, sides: 8 }, soft('#7a4a35')),
  block([0, 0.72, 0], [0.4, 0.34, 0.46], 0.13, '#e4573d'),
  block([0, 0.78, 0.23], [0.28, 0.05, 0.04], 0.01, '#173f45'),
]);

/** The flag of the box, made standing up; its hinge is the origin. */
export const flagShape = () => merge([
  block([0, 0.15, 0], [0.05, 0.3, 0.05], 0.02, '#ffd23e'),
  block([0, 0.25, 0.07], [0.05, 0.14, 0.18], 0.02, '#ffd23e'),
]);

export const letterShape = () => merge([
  block([0, 0, 0], [0.4, 0.28, 0.05], 0.02, '#fffaf0'),
  block([0.12, 0.06, 0.02], [0.09, 0.09, 0.04], 0.01, '#e4573d'),
]);

/** Where the trees stand: x, z and size. */
const TREES = [
  [-5.6, -2.8, 1], [-2.6, -3.4, 0.95], [0.3, -3.6, 1.05], [3.2, -3.4, 0.95], [5.9, -2.7, 1],
  [-7.4, -0.6, 0.9], [7.5, -0.8, 0.9], [-9, -3.4, 1.1], [9, -3.4, 1.1], [-5, 4.4, 0.7], [5, 4.4, 0.7],
];
const GREENS = ['#5fb552', '#74c65c', '#69bd57'];

const tree = ([x, z, s], i) => [
  cyl({ c: [x, 0.3 * s, z], r: 0.12 * s, len: 0.6 * s, sides: 7 }, soft('#8a5a3c')),
  blob({ c: [x, 1.05 * s, z], r: [0.72 * s, 0.68 * s, 0.72 * s], seg: LEAVES }, soft(GREENS[i % 3])),
  blob({ c: [x + 0.32 * s, 1.5 * s, z], r: [0.42 * s, 0.4 * s, 0.42 * s], seg: LEAVES }, soft(GREENS[(i + 1) % 3])),
];

/** Grass, the path and the trees: one drawing, and it never moves. */
export function createGround() {
  const mesh = new Mesh(merge([
    slab({ c: [0, -0.05, 0], size: [90, 0.1, 60] }, '#a9d08e'),
    slab({ c: [0, 0.004, 1.75], size: [90, 0.01, 1.9] }, '#d9b98a'),
    slab({ c: [0, 0.01, 1.75], size: [90, 0.01, 1.6] }, '#fbe9c8'),
    ...TREES.flatMap(tree),
  ]), sceneryMaterial);
  mesh.receiveShadow = true;
  return mesh;
}

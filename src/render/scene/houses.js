/** @file What is the same in every street: a letter box with its flag and the letter. The houses are in render/places/. */

import { Mesh } from 'three';
import { cyl, merge, soft } from 'pips-engine/look/geo.js';
import { actorInk, plainMaterial } from 'pips-engine/look/materials.js';
import { block } from '../places/block.js';

/** Something a child plays with: with a dark line round it, and a shadow. @param {import('three').BufferGeometry} geometry */
export function figure(geometry) {
  const mesh = new Mesh(geometry, plainMaterial);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const line = new Mesh(geometry, actorInk);
  mesh.add(line);
  return mesh;
}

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

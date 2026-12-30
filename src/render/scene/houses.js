/** @file What is the same in every street: how a thing a child plays with is drawn, and the letter. The houses are in render/places/, the letter boxes in render/boxes/. */

import { Mesh } from 'three';
import { merge } from 'pips-engine/look/geo.js';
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

export const letterShape = () => merge([
  block([0, 0, 0], [0.4, 0.28, 0.05], 0.02, '#fffaf0'),
  block([0.12, 0.06, 0.02], [0.09, 0.09, 0.04], 0.01, '#e4573d'),
]);

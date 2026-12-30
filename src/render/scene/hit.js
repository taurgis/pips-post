/** @file What a finger in a round is on: a house itself or Pip, never the sky or the ground beside them. */

import { Raycaster, Vector2 } from 'three';

/** A finger is wider than its point: so far round it is looked too, in CSS px, the nearest ring first. */
const RINGS = [0, 9, 18];
const AROUND = 8;

/**
 * @param {import('three').Camera} camera @param {HTMLCanvasElement} canvas
 * @returns {(x: number, y: number, things: import('three').Object3D[][]) => number} which of `things`, each a
 *   list of parts, is at this point of the screen, or -1
 */
export function createHit(camera, canvas) {
  const ray = new Raycaster();
  const at = new Vector2();
  return (x, y, things) => {
    const box = canvas.getBoundingClientRect();
    for (const parts of things) for (const part of parts) part.updateWorldMatrix(true, true);
    for (const ring of RINGS) {
      let found = -1;
      let near = Infinity;
      for (let i = 0; i < (ring ? AROUND : 1); i += 1) {
        const turn = (i / AROUND) * Math.PI * 2;
        const [px, py] = [x + Math.cos(turn) * ring, y + Math.sin(turn) * ring];
        ray.setFromCamera(at.set(((px - box.left) / box.width) * 2 - 1, 1 - ((py - box.top) / box.height) * 2), camera);
        things.forEach((parts, which) => {
          const [first] = ray.intersectObjects(parts, true);
          if (first && first.distance < near) [found, near] = [which, first.distance];
        });
      }
      if (found >= 0) return found;
    }
    return -1;
  };
}

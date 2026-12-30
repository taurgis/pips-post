/**
 * @file A finger on the start screen: what is under it, and what Pip does with a tap on him. The rays are
 * Three.js, the order of his answers is not.
 */

import { Raycaster, Sphere, Vector2, Vector3 } from 'three';
import { PLACES } from './row.js';

/** @typedef {'pip'|'box'|'house'} Greeted */

/** A finger is wider than it looks: round Pip, the box and the house there is some room. */
const PIP = { up: 0.5, r: 0.85 };
const BOX = { r: 0.38 };
const HOUSE = { up: 1.15, r: 1.25 };

/** What he does, in turn. Each time his head and ears answer the finger as well (`poke`). */
export const ANSWERS = /** @type {const} */ (['leap', 'wave', 'post']);

/** @param {import('three').Camera} camera @param {HTMLCanvasElement} canvas */
export function createGreet(camera, canvas) {
  const ray = new Raycaster();
  const ball = new Sphere();
  const near = new Vector3();
  let turn = -1;
  return {
    /** His next answer. */
    answer() {
      turn = (turn + 1) % ANSWERS.length;
      return ANSWERS[turn];
    },
    /**
     * @param {number} x @param {number} y of the screen
     * @param {{ pip: { x: number, z: number }, spot: import('../places/layouts.js').Spot, slit: { x: number, y: number, z: number } }} at where he sits, and how
     *   the house in the middle stands, and where the slit of its box is
     * @returns {{ who: Greeted, side: 1 | -1 } | null} `side`: 1 on Pip's left, which is right on the screen
     */
    at(x, y, { pip, spot, slit }) {
      const page = canvas.getBoundingClientRect();
      ray.setFromCamera(new Vector2(((x - page.left) / page.width) * 2 - 1, 1 - ((y - page.top) / page.height) * 2), camera);
      const hit = (px, pz, { up, r }) => ray.ray.intersectSphere(ball.set(near.set(px, up, pz), r), near);
      // The smallest is asked first: the box looks out over Pip's shoulder.
      if (hit(slit.x, slit.z, { ...BOX, up: slit.y })) return { who: 'box', side: 1 };
      if (hit(pip.x, pip.z, PIP)) return { who: 'pip', side: near.x < pip.x ? -1 : 1 };
      if (hit(PLACES[1], spot.z - 0.3, { ...HOUSE, up: HOUSE.up + spot.y })) return { who: 'house', side: 1 };
      return null;
    },
  };
}

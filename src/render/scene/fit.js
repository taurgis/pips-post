/** @file Puts what must be seen into the part of the screen that the buttons leave. */

import { Box3, Vector3 } from 'three';

/** How steeply the camera looks down, in radians. */
export const PITCH = 0.52;
const V = new Vector3();

/** The box on the screen, in CSS px, round points of the world. */
function seen(camera, points, wide, high) {
  const out = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const point of points) {
    V.copy(point).project(camera);
    const [x, y] = [((V.x + 1) / 2) * wide, ((1 - V.y) / 2) * high];
    out.left = Math.min(out.left, x);
    out.right = Math.max(out.right, x);
    out.top = Math.min(out.top, y);
    out.bottom = Math.max(out.bottom, y);
  }
  return out;
}

/**
 * @param {import('three').PerspectiveCamera} camera
 * @param {number[][]} corners the points that must be seen
 * @param {import('../../contracts.js').Room} room
 * @param {number} wide @param {number} high of the canvas, in CSS px
 */
export function fitCamera(camera, corners, room, wide, high) {
  const points = corners.map((p) => new Vector3(p[0], p[1], p[2]));
  const middle = new Box3().setFromPoints(points).getCenter(new Vector3());
  const [w, h] = [Math.max(80, room.right - room.left), Math.max(60, room.bottom - room.top)];
  camera.clearViewOffset();
  camera.aspect = wide / high;
  let far = 20;
  let box;
  // Nearer or further until it fits: a few rounds are enough.
  for (let i = 0; i < 9; i += 1) {
    camera.position.set(middle.x, middle.y + Math.sin(PITCH) * far, middle.z + Math.cos(PITCH) * far);
    camera.lookAt(middle);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    box = seen(camera, points, wide, high);
    far *= Math.max((box.right - box.left) / w, (box.bottom - box.top) / h);
  }
  // The middle of the picture moves to the middle of the room.
  const [x, y] = [(box.left + box.right - room.left - room.right) / 2, (box.top + box.bottom - room.top - room.bottom) / 2];
  camera.setViewOffset(wide, high, x, y, wide, high);
  camera.updateMatrixWorld();
}

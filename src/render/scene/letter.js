/** @file The letter: in Pip's mouth, on its way into a box, or gone. */

import { Euler, Quaternion, Vector3 } from 'three';
import { letterAt } from '../pip/posting.js';
import { figure, letterShape } from './houses.js';

/** Half of it, as it goes in end first, and how much smaller it is then, so that it fits. */
const HALF = 0.14;
const LESS = 0.28;
/**
 * Where his jaws close on it, seen from where his head turns: behind his nose, at the line of his mouth.
 * He holds it by one long edge, that much of it between his jaws, and the rest hangs down, a little
 * forward, so that the child sees it under his nose.
 */
const JAWS = [-0.055, 0.37];
/** Held level, it lies this much lower, under his nose. */
const LEVEL = 0.025;
const BITE = 0.04;
const HANG = 0.49;

/**
 * @typedef {Object} Post what Pip is posting
 * @property {import('../pip/posting.js').Posting} posting how
 * @property {{ x: number, y: number, z: number, face: number }} slit where to, and which way the box looks
 */

export function createLetter() {
  const mesh = figure(letterShape());
  const to = new Vector3();
  const across = new Vector3(1, 0, 0);
  const lying = new Quaternion();
  const angle = new Euler();
  return {
    mesh,
    /**
     * @param {ReturnType<typeof import('../pip/Pip.js').createPip>} pip
     * @param {Post | null} post @param {number} k how far he is with posting it, 0 to 1 @param {boolean} gone
     */
    place(pip, post, k, gone) {
      const at = post && k > 0 ? letterAt(post.posting, k) : null;
      mesh.visible = !gone && k < 1 && !(at && at.push >= 1);
      if (!mesh.visible) return;
      const { head } = pip.bones;
      const flat = at?.flat ?? 0;
      const size = 1 - LESS * flat;
      // Before he posts it he lifts it level, and it stays between his jaws while it turns.
      const hang = HANG + (Math.PI / 2 - HANG) * flat;
      const reach = (HALF - BITE) * size;
      pip.group.updateMatrixWorld(true);
      head.localToWorld(mesh.position.set(0, JAWS[0] - LEVEL * flat - Math.cos(hang) * reach, JAWS[1] + Math.sin(hang) * reach));
      head.getWorldQuaternion(mesh.quaternion).multiply(lying.setFromAxisAngle(across, -hang));
      mesh.scale.setScalar(size);
      if (!at || flat <= 0) return;
      const { x, y, z, face } = post.slit;
      const out = HALF * size * (1 - 2.1 * at.push);
      mesh.position.lerp(to.set(x + Math.sin(face) * out, y, z + Math.cos(face) * out), at.to);
      mesh.position.y += at.up;
      mesh.quaternion.slerp(lying.setFromEuler(angle.set(-Math.PI / 2, face + Math.PI, 0, 'YXZ')), flat);
      if (at.spin) mesh.quaternion.multiply(lying.setFromEuler(angle.set(at.spin, 0, 0)));
    },
    dispose: () => mesh.geometry.dispose(),
  };
}

/** @file The letter: in Pip's mouth, on its way into a box, or gone. */

import { Euler, Quaternion, Vector3 } from 'three';
import { letterAt, MOUTH } from '../pip/posting.js';
import { figure, letterShape } from './houses.js';

/** Half of it, as it goes in end first, and how much smaller it is then, so that it fits. */
const HALF = 0.14;
const LESS = 0.28;
/** World units in one of Pip's. */
const UNIT = 2;

/**
 * @typedef {Object} Post what Pip is posting
 * @property {import('../pip/posting.js').Posting} posting how
 * @property {{ x: number, y: number, z: number, face: number }} slit where to, and which way the box looks
 */

export function createLetter() {
  const mesh = figure(letterShape());
  const held = new Vector3(0, MOUTH[0] * UNIT, MOUTH[1] * UNIT);
  const to = new Vector3();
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
      pip.group.updateMatrixWorld(true);
      head.localToWorld(mesh.position.copy(held));
      head.getWorldQuaternion(mesh.quaternion);
      mesh.scale.setScalar(1);
      if (!at || at.flat <= 0) return;
      const { x, y, z, face } = post.slit;
      const size = 1 - LESS * at.flat;
      const out = HALF * size * (1 - 2.1 * at.push);
      mesh.position.lerp(to.set(x + Math.sin(face) * out, y, z + Math.cos(face) * out), at.to);
      mesh.position.y += at.up;
      mesh.quaternion.slerp(lying.setFromEuler(angle.set(Math.PI / 2, face + Math.PI, 0, 'YXZ')), at.flat);
      if (at.spin) mesh.quaternion.multiply(lying.setFromEuler(angle.set(at.spin, 0, 0)));
      mesh.scale.setScalar(size);
    },
    dispose: () => mesh.geometry.dispose(),
  };
}

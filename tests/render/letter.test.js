/** The letter as he carries it: between his jaws, with his nose clear above it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createPip } from '../../src/render/pip/Pip.js';
import { createLetter } from '../../src/render/scene/letter.js';

/** The tip of his nose, seen from where his head turns. */
const NOSE = new Vector3(0, -0.044, 0.49);

test('he holds it in his mouth, behind his nose', () => {
  const pip = createPip({ preset: 'high' });
  const letter = createLetter();
  pip.update(1);
  letter.place(pip, null, 0, false);
  pip.group.updateMatrixWorld(true);
  letter.mesh.updateMatrixWorld(true);
  const { head } = pip.bones;
  const nose = letter.mesh.worldToLocal(head.localToWorld(NOSE.clone()));
  assert.ok(Math.abs(nose.z) > 0.025 || Math.abs(nose.y) > 0.14, 'his nose sticks through it');
  // All of it hangs from the line of his mouth, under his nose.
  const top = Math.max(...[-0.2, 0.2].flatMap((x) => [-0.14, 0.14].map((y) => head.worldToLocal(letter.mesh.localToWorld(new Vector3(x, y, 0))).y)));
  assert.ok(top < 0, `it reaches ${top.toFixed(3)}, up over his face`);
  // And his muzzle closes over its edge.
  const edge = letter.mesh.worldToLocal(head.localToWorld(new Vector3(0, -0.05, 0.37)));
  assert.ok(Math.abs(edge.x) < 0.2 && Math.abs(edge.y) < 0.14 && Math.abs(edge.z) < 0.03, 'it is not between his jaws');
});

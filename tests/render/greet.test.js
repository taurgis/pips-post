/** What a finger on the start screen finds, and what Pip does with it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { ANSWERS, createGreet } from '../../src/render/scene/greet.js';
import { BOXES } from '../../src/render/boxes/index.js';
import { PLACES, slitOf } from '../../src/render/scene/row.js';
import { SHAPES } from '../../src/render/places/shapes.js';

const canvas = /** @type {any} */ ({ getBoundingClientRect: () => ({ left: 10, top: 20, width: 400, height: 400 }) });
const camera = new PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 7, 12);
camera.lookAt(0, 0.9, 0.6);
camera.updateMatrixWorld();
const pip = { x: 0, z: 2.1 };

/** A point of the world as a finger sees it. */
const finger = (x, y, z) => {
  const seen = new Vector3(x, y, z).project(camera);
  return /** @type {const} */ ([10 + (seen.x + 1) * 200, 20 + (1 - seen.y) * 200]);
};

test('Pip, the box and the house are found in every shape of street', () => {
  const greet = createGreet(camera, canvas);
  for (const [name, { spots }] of Object.entries(SHAPES)) {
    for (const [kind, box] of Object.entries(BOXES)) {
      const slit = slitOf(spots[1], PLACES[1], box);
      const at = (...point) => greet.at(...finger(...point), { pip, spot: spots[1], slit })?.who ?? null;
      const said = `${kind}, ${name}`;
      assert.equal(at(-0.1, 0.5, 2.1), 'pip', said);
      assert.equal(at(slit.x, slit.y, slit.z), 'box', said);
      assert.equal(at(0, 1.9 + spots[1].y, -0.4 + spots[1].z), 'house', said);
      assert.equal(at(-2.6, 0, 1), null, said);
    }
  }
});

test('he answers to the side of the finger, and never the same twice running', () => {
  const greet = createGreet(camera, canvas);
  const at = { pip, spot: SHAPES.row.spots[1], slit: slitOf(SHAPES.row.spots[1], PLACES[1], BOXES.classic) };
  assert.equal(greet.at(...finger(-0.4, 0.5, 2.3), at).side, -1);
  assert.equal(greet.at(...finger(0.3, 0.4, 2.4), at).side, 1);
  const said = Array.from({ length: 7 }, () => greet.answer());
  assert.deepEqual(new Set(said), new Set(ANSWERS));
  for (let i = 1; i < said.length; i += 1) assert.notEqual(said[i], said[i - 1]);
});

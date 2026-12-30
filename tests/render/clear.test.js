/**
 * Every letter box with every way of posting: Pip and his letter do not go through it, also while it answers. And
 * no box hides the number of its house, on any screen.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Group, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { BOXES } from '../../src/render/boxes/index.js';
import { createPip } from '../../src/render/pip/Pip.js';
import { framesOf, letterAt, POSTINGS } from '../../src/render/pip/posting.js';
import { SHAPES } from '../../src/render/places/shapes.js';
import { fitCamera } from '../../src/render/scene/fit.js';
import { createLetter } from '../../src/render/scene/letter.js';
import { PLACES, slitOf } from '../../src/render/scene/row.js';
import { createTrip, HOME, standAt } from '../../src/render/scene/trip.js';
import { depthIn, solidOf } from './inside.js';

/** As row.js sets a box down before its house. */
const [ACROSS, BEFORE, YAW, HOUSE_Z] = [0.62, 1.22, -0.5, -0.6];
/** So far in, nobody sees it: the tip of his nose in the slit. */
const TOUCH = 0.075;
const SPOT = { x: 0, y: 0, z: 0, turn: 0 };
/** Of his skin one corner in so many, and of the letter all of these. */
const SOME = 5;
const LETTER = [-0.2, 0, 0.2].flatMap((x) => [-0.14, 0, 0.14].map((y) => [x, y]));

const point = new Vector3();
const inBox = new Matrix4();

function deepest(box, posting) {
  const slit = slitOf(SPOT, 0, box);
  const { stop, toBox } = standAt(slit, 0, posting);
  const pip = createPip({ preset: 'saver' });
  const letter = createLetter();
  const trip = createTrip(HOME, stop, toBox, posting);
  const frames = framesOf(posting, slit.y);
  const stand = new Group();
  stand.position.set(ACROSS, 0, HOUSE_Z + BEFORE);
  stand.rotation.y = YAW;
  const part = new Group();
  stand.add(part);
  const solids = [['box', solidOf(box.body()), stand], ['its part', solidOf(box.part()), part]];
  const skin = [];
  pip.group.traverse((/** @type {any} */ mesh) => { if (mesh.isMesh && mesh.geometry.attributes.color) skin.push(mesh); });
  let worst = { deep: 0, what: '' };
  const look = (deep, what) => { if (deep > worst.deep) worst = { deep, what }; };
  for (let i = 0, over = false; !over; i += 1) {
    const at = trip.step(1 / 20);
    over = at.over;
    pip.act(/** @type {any} */ (at.how), at.k, /** @type {any} */ ({ ...at, y: at.y ?? 0, far: at.far ?? 0, frames }));
    pip.update(1 / 20);
    const { turn = [0, 0, 0], lift = [0, 0, 0] } = box.move(at.answer);
    part.position.set(box.at[0] + lift[0], box.at[1] + lift[1], box.at[2] + lift[2]);
    part.rotation.set(turn[0], turn[1], turn[2]);
    stand.updateMatrixWorld(true);
    letter.place(pip, { posting, slit }, at.give ?? 0, false);
    pip.group.updateMatrixWorld(true);
    letter.mesh.updateMatrixWorld(true);
    // Once it goes in, the letter is where it has to be: in the box.
    const whole = letter.mesh.visible && at.give > 0 && letterAt(posting, at.give).push < 0.02;
    for (const [name, solid, node] of solids) {
      inBox.copy(node.matrixWorld).invert();
      for (const mesh of skin) {
        for (let n = i % SOME; n < mesh.geometry.attributes.position.count; n += SOME) {
          mesh.getVertexPosition(n, point).applyMatrix4(mesh.matrixWorld).applyMatrix4(inBox);
          look(depthIn(solid, point), `Pip in ${name} (${at.how} ${(at.give ?? 0).toFixed(2)})`);
        }
      }
      if (!whole) continue;
      for (const [x, y] of LETTER) {
        point.set(x, y, 0).applyMatrix4(letter.mesh.matrixWorld).applyMatrix4(inBox);
        const inSlit = name === 'box' && Math.abs(point.y - box.slit[0]) < 0.05;
        if (!inSlit) look(depthIn(solid, point), `the letter in ${name} (${at.give.toFixed(2)})`);
      }
    }
  }
  return worst;
}

for (const [how, posting] of Object.entries(POSTINGS)) {
  test(`${how}: Pip and his letter go through no letter box`, () => {
    for (const [name, box] of Object.entries(BOXES)) {
      const { deep, what } = deepest(box, posting);
      assert.ok(deep < TOUCH, `${name}: ${what}, ${deep.toFixed(3)} deep`);
    }
  });
}

test('no letter box hides the number of its house, on any screen', () => {
  const camera = new PerspectiveCamera(22, 1, 0.1, 200);
  // Wide and high, and the room for the street in it.
  for (const [wide, high, room] of [
    [320, 568, { left: 0, top: 60, right: 320, bottom: 300 }],
    [375, 667, { left: 0, top: 60, right: 375, bottom: 360 }],
    [667, 375, { left: 0, top: 40, right: 400, bottom: 375 }],
    [1024, 768, { left: 0, top: 80, right: 1024, bottom: 480 }],
  ]) {
    fitCamera(camera, [[-3.45, 0, 2.7], [3.45, 0, 2.7], [-3.45, 2.3, -0.6], [3.45, 2.3, -0.6]], room, wide, high);
    const seen = (/** @type {Vector3} */ v) => v.project(camera);
    for (const [form, { spots }] of Object.entries(SHAPES)) {
      spots.forEach((spot, i) => {
        const house = new Matrix4().makeRotationY(spot.turn).setPosition(PLACES[i], 0, HOUSE_Z + spot.z);
        const plate = new Matrix4().makeRotationFromEuler(new Euler(-0.3, 0, 0)).setPosition(0, 1.74 + spot.y, 1.02).premultiply(house);
        // The digits, not the empty edge round them.
        const [low, high2] = [[-0.45, -0.22], [0.45, 0.22]].map(([x, y]) => seen(new Vector3(x, y, 0).applyMatrix4(plate)));
        const stand = new Matrix4().makeRotationY(YAW).setPosition(ACROSS, 0, BEFORE).premultiply(house);
        for (const [name, box] of Object.entries(BOXES)) {
          const parts = [0, 0.25, 0.5, 0.75, 1].map((k) => {
            const { turn = [0, 0, 0], lift = [0, 0, 0] } = box.move(k);
            return [box.part(), new Matrix4().makeRotationFromEuler(new Euler(turn[0], turn[1], turn[2]))
              .setPosition(box.at[0] + lift[0], box.at[1] + lift[1], box.at[2] + lift[2]).premultiply(stand)];
          });
          for (const [shape, to] of [[box.body(), stand], ...parts]) {
            const at = shape.attributes.position;
            for (let n = 0; n < at.count; n += 1) {
              seen(point.fromBufferAttribute(at, n).applyMatrix4(to));
              const over = point.x > low.x && point.x < high2.x && point.y > low.y && point.y < high2.y;
              assert.ok(!over, `${name} hides the number of house ${i} in ${form} on ${wide} x ${high}`);
            }
          }
        }
      });
    }
  }
});

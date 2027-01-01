/**
 * The next village is made ahead, a piece at a time: it comes whole, also when a round starts before it is
 * ready, and never the village that was shown last.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWNS } from '../../src/render/places/index.js';
import { BLOCKS } from '../../src/render/places/shapes.js';
import { createAhead, groundOf } from '../../src/render/scene/ahead.js';

/** Frames and timers of a page that does nothing else. */
globalThis.window = /** @type {any} */ ({
  requestAnimationFrame: (run) => setTimeout(run, 0),
  setTimeout,
  performance,
});

const whole = ({ loaded, shape }) => {
  assert.equal(shape.spots.length, 3);
  assert.equal(loaded.houses.flat().length, 6);
  assert.equal(new Set(loaded.boxes.flat()).size, 6, 'six other letter boxes');
  for (const one of [...loaded.houses.flat(), ...loaded.parts.flat(), loaded.ground]) assert.ok(one.attributes.position.count > 0);
};
const villageOf = ({ look }) => look.walls.join();

test('a street that is asked for at once is made at once', () => {
  const ahead = createAhead();
  const first = ahead.take('village');
  whole(first);
  const second = ahead.take('village');
  whole(second);
  assert.notEqual(villageOf(second), villageOf(first));
});

test('a street that was prepared is whole, however far the preparing got', async () => {
  const ahead = createAhead();
  for (const wait of [0, 100, 1500]) {
    ahead.prepare('village');
    ahead.prepare('village');
    await new Promise((done) => setTimeout(done, wait));
    whole(ahead.take('village'));
  }
  ahead.prepare('village');
  ahead.dispose();
});

test('what was prepared for one area is not shown in another', () => {
  const ahead = createAhead();
  ahead.prepare('village');
  const { look, shape } = ahead.take('town');
  assert.ok(Object.values(TOWNS).includes(look));
  assert.ok(Object.values(BLOCKS).includes(shape));
});

test('the Town and the City take turns too: never the same look or shape twice in a row', () => {
  const ahead = createAhead();
  for (const area of ['town', 'city']) {
    let before = ahead.take(area);
    for (let round = 0; round < 12; round += 1) {
      // A round in the Village in between does not make the Town forget what it had.
      if (round % 3 === 0) ahead.take('village');
      const next = ahead.take(area);
      assert.notEqual(villageOf(next), villageOf(before), area);
      assert.notEqual(next.shape, before.shape, area);
      before = next;
    }
  }
});

test('where the light is rich the ground comes dressed, and battery saver keeps it plain', () => {
  const { loaded, look, shape } = createAhead(() => true).take('village');
  assert.ok(loaded.dressed);
  assert.equal(groundOf(loaded, look, shape, 'saver'), loaded.ground);
  assert.equal(groundOf(loaded, look, shape, 'high'), loaded.dressed);
  assert.equal(loaded.dressed.drawRange.count, loaded.dressed.userData.counts.high);
  groundOf(loaded, look, shape, 'balanced');
  assert.equal(loaded.dressed.drawRange.count, loaded.dressed.userData.counts.balanced);
  // A street made while the saver was on is dressed when the quality goes up.
  const plain = createAhead().take('village');
  assert.equal(plain.loaded.dressed, undefined);
  assert.ok(groundOf(plain.loaded, plain.look, plain.shape, 'high').userData.counts);
});

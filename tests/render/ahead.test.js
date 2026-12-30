/**
 * The next village is made ahead, a piece at a time: it comes whole, also when a round starts before it is
 * ready, and never the village that was shown last.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAhead } from '../../src/render/scene/ahead.js';

/** Frames and timers of a page that does nothing else. */
globalThis.window = /** @type {any} */ ({
  requestAnimationFrame: (run) => setTimeout(run, 0),
  setTimeout,
  performance,
});

const whole = ({ loaded, shape }) => {
  assert.equal(shape.spots.length, 3);
  assert.equal(loaded.houses.flat().length, 6);
  for (const one of [...loaded.houses.flat(), loaded.ground]) assert.ok(one.attributes.position.count > 0);
};
const villageOf = ({ look }) => look.walls.join();

test('a street that is asked for at once is made at once', () => {
  const ahead = createAhead();
  const first = ahead.take();
  whole(first);
  const second = ahead.take();
  whole(second);
  assert.notEqual(villageOf(second), villageOf(first));
});

test('a street that was prepared is whole, however far the preparing got', async () => {
  const ahead = createAhead();
  for (const wait of [0, 100, 1500]) {
    ahead.prepare();
    ahead.prepare();
    await new Promise((done) => setTimeout(done, wait));
    whole(ahead.take());
  }
  ahead.prepare();
  ahead.dispose();
});

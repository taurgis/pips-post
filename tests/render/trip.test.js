/** Pip's way to a letter box and back, with every way of posting: no jumps, the letter goes in once, a hurry cuts nothing off. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { letterAt, POSTINGS } from '../../src/render/pip/posting.js';
import { createTrip } from '../../src/render/scene/trip.js';

const HOME = { x: 0, z: 2, turn: 0.2 };
const walk = (stop, how, { hurryAt = Infinity } = {}) => {
  const trip = createTrip(HOME, stop, 1.95, POSTINGS[how]);
  const out = [];
  for (let i = 0; i < 1000; i += 1) {
    if (i === hurryAt) trip.hurry();
    out.push(trip.step(1 / 60));
    if (out[i].over) return out;
  }
  assert.fail('a walk ends');
  return out;
};

for (const [how, posting] of Object.entries(POSTINGS)) {
  test(`${how}: he goes there and comes back, and ends as he began`, () => {
    for (const x of [-2.5, -0.1, 1.6]) {
      const way = walk({ x, z: 1.3 }, how);
      const last = way[way.length - 1];
      assert.ok(Math.hypot(last.x - HOME.x, last.z - HOME.z) < 1e-6);
      assert.ok(Math.abs(Math.sin(last.turn - HOME.turn)) < 1e-6);
      assert.equal(last.y ?? 0, 0);
      assert.ok(way.some((at) => Math.hypot(at.x - x, at.z - 1.3) < 0.01), 'he stands at the box');
      // Long enough to see, short enough to go on.
      assert.ok(way.length / 60 > 1.5 && way.length / 60 < 4.4, `${way.length / 60} s`);
    }
  });

  test(`${how}: he never jumps, the letter goes in once, and then the box answers`, () => {
    const way = walk({ x: 1.6, z: 1.3 }, how);
    way.slice(1).forEach((at, i) => {
      const before = way[i];
      // At a trot, and quicker only in his leap.
      assert.ok(Math.hypot(at.x - before.x, (at.y ?? 0) - (before.y ?? 0), at.z - before.z) < (posting.path?.(0.47).up ? 0.12 : 0.08), `at ${i / 60} s`);
      assert.ok((at.give ?? 0) >= (before.give ?? 0));
      assert.ok(posting.push(at.give ?? 0) >= posting.push(before.give ?? 0) - 1e-9, 'the letter comes back out');
      assert.ok(at.answer >= before.answer);
      if (at.answer > 0) assert.ok(posting.push(at.give) > 0.999, 'the box answers before the letter is in');
    });
    assert.equal(way.at(-1).answer, 1);
  });

  test(`${how}: in a hurry he is back sooner, and still posts the letter`, () => {
    const calm = walk({ x: 1.6, z: 1.3 }, how);
    const quick = walk({ x: 1.6, z: 1.3 }, how, { hurryAt: 10 });
    assert.ok(quick.length < calm.length * 0.6);
    assert.ok(quick.some((at) => at.give > 0 && at.give < 1));
  });

  test(`${how}: the letter leaves his mouth and is at the slit before it is halfway in`, () => {
    assert.equal(letterAt(posting, 0).to, 0);
    for (let k = 0; k <= 1; k += 0.01) {
      const { to, push, up } = letterAt(posting, k);
      if (push > 0.5) assert.ok(to > 0.95, `it goes in at ${k.toFixed(2)}, ${to.toFixed(2)} of the way`);
      assert.ok(up >= 0);
    }
    assert.ok(letterAt(posting, 1).push > 0.999);
  });
}

/** Pip's way to a letter box and back: no jumps, and a hurry cuts nothing off. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrip } from '../../src/render/scene/trip.js';

const HOME = { x: 0, z: 2, turn: 0.2 };
const walk = (stop, { hurryAt = Infinity } = {}) => {
  const trip = createTrip(HOME, stop, 2.2);
  const out = [];
  for (let i = 0; i < 1000; i += 1) {
    if (i === hurryAt) trip.hurry();
    out.push(trip.step(1 / 60));
    if (out[i].over) return out;
  }
  assert.fail('a walk ends');
  return out;
};

test('he goes there and comes back, and ends as he began', () => {
  for (const x of [-2.5, -0.1, 2.3]) {
    const way = walk({ x, z: 1.3 });
    const last = way[way.length - 1];
    assert.ok(Math.hypot(last.x - HOME.x, last.z - HOME.z) < 1e-6);
    assert.ok(Math.abs(Math.sin(last.turn - HOME.turn)) < 1e-6);
    assert.ok(way.some((at) => Math.abs(at.x - x) < 0.01 && at.give > 0.5));
    // Long enough to see, short enough to go on.
    assert.ok(way.length / 60 > 1.5 && way.length / 60 < 4, `${way.length / 60} s`);
  }
});

test('he never jumps, and the letter goes into the box once', () => {
  const way = walk({ x: 2.3, z: 1.3 });
  way.slice(1).forEach((at, i) => {
    const before = way[i];
    assert.ok(Math.hypot(at.x - before.x, at.z - before.z) < 0.08);
    assert.ok((at.give ?? 0) >= (before.give ?? 0));
  });
});

test('in a hurry he is back sooner, and still puts the letter in', () => {
  const calm = walk({ x: 2.3, z: 1.3 });
  const quick = walk({ x: 2.3, z: 1.3 }, { hurryAt: 10 });
  assert.ok(quick.length < calm.length * 0.6);
  assert.ok(quick.some((at) => at.give > 0 && at.give < 1));
});

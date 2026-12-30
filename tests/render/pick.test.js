/** A new round gets another village and another shape, and in time every one of each. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { VILLAGES } from '../../src/render/places/index.js';
import { pickLook } from '../../src/render/places/pick.js';
import { SHAPES } from '../../src/render/places/shapes.js';

test('never the same village or the same shape twice in a row, and every one comes', () => {
  let seed = 7;
  const dice = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const seen = new Set();
  let last = { village: 'meadow', shape: 'row' };
  for (let round = 0; round < 2000; round += 1) {
    const next = pickLook(last, dice);
    assert.ok(next.village in VILLAGES && next.shape in SHAPES);
    assert.notEqual(next.village, last.village);
    assert.notEqual(next.shape, last.shape);
    seen.add(next.village).add(next.shape);
    last = next;
  }
  assert.equal(seen.size, Object.keys(VILLAGES).length + Object.keys(SHAPES).length);
});

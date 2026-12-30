/** A new round gets another look and another shape, and in time every one of each. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOKS } from '../../src/render/places/index.js';
import { pickLook } from '../../src/render/places/pick.js';
import { STREETS } from '../../src/render/places/shapes.js';

test('never the same look or the same shape twice in a row, and every one comes, in each area', () => {
  let seed = 7;
  const dice = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (const [area, looks] of Object.entries(LOOKS)) {
    const seen = new Set();
    let last = { village: Object.keys(looks)[0], shape: 'row' };
    for (let round = 0; round < 2000; round += 1) {
      const next = pickLook(last, dice, looks);
      assert.ok(next.village in looks && next.shape in STREETS[area], area);
      assert.notEqual(next.village, last.village);
      assert.notEqual(next.shape, last.shape);
      seen.add(next.village).add(next.shape);
      last = next;
    }
    assert.equal(seen.size, Object.keys(looks).length + Object.keys(STREETS[area]).length, area);
  }
});

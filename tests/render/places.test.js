/** What every area's street must keep to. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { village } from '../../src/render/places/village.js';

/** The houses slide along here: from the back of the widest roof to the front of the letter box. */
const BACK = -1.35;
const FRONT = 0.85;

for (const [name, place] of Object.entries({ village })) {
  test(`${name}: nothing stands where the houses slide`, () => {
    const { position } = place.ground().attributes;
    let inTheWay = 0;
    for (let i = 0; i < position.count; i += 1) {
      if (position.getY(i) > 0.1 && position.getZ(i) > BACK && position.getZ(i) < FRONT) inTheWay += 1;
    }
    assert.equal(inTheWay, 0);
  });
}

/** How the last first tries of a step are kept, and when it goes well. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { addRecent, goesWell, MOST_RECENT } from '../../src/core/recent.js';

test('the last sixteen are kept, the newest last', () => {
  let recent = addRecent(undefined, true);
  assert.equal(recent, '1');
  for (let i = 0; i < 20; i += 1) recent = addRecent(recent, false);
  assert.equal(recent, '0'.repeat(MOST_RECENT));
});

test('it goes well with seven of eight right at once, and fewer than eight say too little', () => {
  assert.equal(goesWell('1111111'), false);
  assert.equal(goesWell('11111110'), true);
  assert.equal(goesWell('11111100'), false);
  assert.equal(goesWell(undefined), false);
});

test('only the last eight count, as the page for parents says', () => {
  // All of the last eight right, and three wrong before them: it goes well.
  assert.equal(goesWell('11000111111111'), true);
  // Six of the last eight, and all right before them: still practising.
  assert.equal(goesWell('1111111111111100'), false);
});

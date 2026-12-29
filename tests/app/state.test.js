/** What the game remembers, stored at once and read back by the next visit. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../../src/app/state.js';
import { createStore } from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

test('sound starts off, and a choice is there on the next visit', () => {
  const storage = /** @type {any} */ (memory());
  const state = createState(createStore(storage));
  assert.equal(state.get().muted, true);
  state.mute(false);
  assert.equal(createState(createStore(storage)).get().muted, false);
});

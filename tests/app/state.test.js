/** What the game remembers, stored at once and read back by the next visit. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../../src/app/state.js';
import { createStore } from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

/** A window that can tell a tab that another one wrote. */
function fakeWindow() {
  const listeners = new Map();
  return {
    addEventListener: (name, listener) => listeners.set(name, listener),
    tell: (key) => listeners.get('storage')?.({ key }),
  };
}

test('sound starts off, and a choice is there on the next visit', () => {
  const storage = /** @type {any} */ (memory());
  const state = createState(createStore(storage));
  assert.equal(state.get().muted, true);
  state.mute(false);
  assert.equal(createState(createStore(storage)).get().muted, false);
});

test('change stores the settings, and onChange hears about it', () => {
  const storage = /** @type {any} */ (memory());
  const state = createState(createStore(storage));
  const seen = [];
  const stop = state.onChange((save) => seen.push(save));
  state.change({ calm: true, leftHanded: true, quality: 'saver' });
  assert.equal(state.get().calm, true);
  assert.equal(state.get().leftHanded, true);
  assert.equal(state.get().quality, 'saver');
  assert.equal(seen.length, 1);
  assert.equal(seen[0].calm, true);
  assert.equal(createState(createStore(storage)).get().calm, true, 'stored for the next visit');
  stop();
  state.change({ calm: false });
  assert.equal(seen.length, 1, 'after stop the listener hears nothing');
});

test('two tabs on one storage each earn a stamp, and both stamps stay', () => {
  const storage = /** @type {any} */ (memory());
  const here = createState(createStore(storage));
  const there = createState(createStore(storage));
  here.finished('plus-10', true);
  there.finished('times-5', true);
  assert.deepEqual(there.get().stamps.sort(), ['plus-10', 'times-5'], 'the second write merges the first');
  assert.deepEqual(createState(createStore(storage)).get().stamps.sort(), ['plus-10', 'times-5']);
});

test('two tabs count rounds, and the higher number stays', () => {
  const storage = /** @type {any} */ (memory());
  const here = createState(createStore(storage));
  const there = createState(createStore(storage));
  here.finished('plus-10', false);
  here.finished('plus-10', false);
  there.finished('plus-10', false);
  assert.equal(createState(createStore(storage)).get().rounds['plus-10'], 2, 'the higher number, not the sum');
});

test('a storage event from another tab is caught up and told', () => {
  const storage = /** @type {any} */ (memory());
  const win = fakeWindow();
  const here = createState(createStore(storage), /** @type {any} */ (win));
  const there = createState(createStore(storage));
  const seen = [];
  here.onChange((save) => seen.push(save));
  there.finished('plus-10', true);
  assert.equal(here.get().stamps.length, 0, 'here has not heard yet');
  win.tell('pip-post.v1');
  assert.deepEqual(here.get().stamps, ['plus-10']);
  assert.equal(seen.length, 1, 'the listener hears about the other tab');
});

test('a write here does not wipe what another tab stored', () => {
  const storage = /** @type {any} */ (memory());
  const here = createState(createStore(storage));
  const there = createState(createStore(storage));
  there.finished('plus-10', true);
  here.change({ calm: true });
  const save = createState(createStore(storage)).get();
  assert.deepEqual(save.stamps, ['plus-10'], 'the other tab\'s stamp stays');
  assert.equal(save.calm, true, 'and this tab\'s choice is stored too');
});

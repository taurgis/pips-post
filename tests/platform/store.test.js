/** The save: what is odd is left out, a broken copy costs nothing, and the other Pip games are left alone. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, pack, sanitize, unpack } from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

const KEY = 'pip-post.v1';
const SAVE = { step: 'times-5', way: 'type', kept: { 'times-5': ['times 7 5'] }, stamps: ['plus-10'], rounds: { 'plus-10': 3 }, muted: false };

test('a save comes back as it was', () => {
  const store = createStore(memory());
  assert.equal(store.load().step, '');
  assert.equal(store.store(SAVE), true);
  assert.deepEqual(store.load(), SAVE);
});

test('odd things are left out, and the rest stays', () => {
  const save = sanitize({
    step: 'nothing', way: 7, stamps: ['plus-10', 'plus-10', 'x'], muted: 'no',
    kept: { 'plus-10': ['plus 1 2', 'plus 1 2', 'boo', 4], 'x': ['plus 1 2'], 'minus-10': 'text' }, rounds: { 'plus-10': -1, 'minus-10': 2 },
  });
  assert.deepEqual(save, { step: '', way: 'pick', kept: { 'plus-10': ['plus 1 2'] }, stamps: ['plus-10'], rounds: { 'minus-10': 2 }, muted: true });
  for (const odd of [null, 3, 'x', []]) assert.deepEqual(sanitize(odd), sanitize({}));
});

test('a damaged save falls back on the copy, and does not replace it', () => {
  const storage = memory();
  const store = createStore(storage);
  store.store(SAVE);
  store.store({ ...SAVE, step: 'times-10' });
  storage.held.set(KEY, storage.held.get(KEY).slice(0, 40));
  assert.equal(store.load().step, 'times-5');
  store.store({ ...SAVE, step: 'times-2' });
  assert.equal(unpack(storage.held.get(`${KEY}.backup`)).step, 'times-5');
});

test('a copy of another game is refused', () => {
  assert.equal(unpack(pack(SAVE).replace('pips-post', 'pips-penguins')), null);
  assert.equal(unpack('{}'), null);
});

test('only our own two keys are written, and nothing is ever removed', () => {
  const storage = memory({ 'pip-penguins.v1': 'theirs' });
  const store = createStore(storage);
  store.store(SAVE);
  store.store(SAVE);
  assert.deepEqual([...storage.held.keys()].sort(), ['pip-penguins.v1', KEY, `${KEY}.backup`]);
  assert.equal(storage.held.get('pip-penguins.v1'), 'theirs');
});

test('a storage that is full or closed never stops the game', () => {
  const closed = { getItem() { throw new Error('closed'); }, setItem() { throw new Error('closed'); } };
  const store = createStore(closed);
  assert.equal(store.load().way, 'pick');
  assert.equal(store.store(SAVE), false);
  assert.equal(createStore(undefined).load().muted, true);
});

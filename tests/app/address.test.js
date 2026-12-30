/** A step in the address is read once, and taken off it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { takeWanted, wanted } from '../../src/app/address.js';

const window = (hash) => {
  const replaced = [];
  return {
    location: { hash, pathname: '/pips-post/', search: '?a=1' },
    history: { state: { kept: true }, replaceState: (...args) => replaced.push(args) },
    replaced,
  };
};

test('a step and its way are read from the address', () => {
  assert.deepEqual(wanted('#times-5/type'), { step: 'times-5', way: 'type' });
  assert.deepEqual(wanted('#plus-10'), { step: 'plus-10', way: 'pick' });
  assert.equal(wanted('#nothing'), null);
});

test('what was asked is taken off the address, so going back never starts it again', () => {
  const win = window('#plus-10');
  assert.deepEqual(takeWanted(win), { step: 'plus-10', way: 'pick' });
  assert.deepEqual(win.replaced, [[{ kept: true }, '', '/pips-post/?a=1']]);
});

test('without a hash the address is left alone', () => {
  const win = window('');
  assert.equal(takeWanted(win), null);
  assert.deepEqual(win.replaced, []);
});

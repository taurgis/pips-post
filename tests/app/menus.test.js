/**
 * The settings and the grown-ups corner as this game wires them. What each button does is pips-engine's
 * (`app/around.js`, with its tests); here: this game's save, and what a grown-up's copy brings back.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMenus } from '../../src/app/menus.js';
import { loadStore } from '../../src/platform/store.js';
import { newState } from '../helpers/fakes.mjs';

function setUp() {
  const state = newState();
  const opened = [];
  const closed = { count: 0 };
  const asked = [];
  let callbacks = null;
  const menus = createMenus({
    root: /** @type {any} */ (null),
    back: { push: () => () => {} },
    install: /** @type {any} */ ({ way: () => 'browser', offlineReady: () => false, ask() {}, onChange() {} }),
    state: () => state,
    playing: () => false,
    sfx: (name) => asked.push(name),
    reader: /** @type {any} */ ({ speak() {}, canSpeak: () => false, hasVoice: () => false, onVoices() {} }),
    onClose: () => { closed.count += 1; },
    screens: {
      createPrompts: /** @type {any} */ (() => ({ askGrownUp: (pass) => pass(), tired: ({ onMoreTime }) => onMoreTime(), added: ({ onPlay }) => onPlay(), crash() {} })),
      createSettings: /** @type {any} */ ((_root, given) => {
        callbacks = given;
        return { open: (name) => opened.push(name), close() {} };
      }),
    },
  });
  return { menus, state, opened, closed, asked, settings: () => callbacks };
}

test('the gear opens the settings, the globe the language picker', () => {
  const { menus, opened } = setUp();
  menus.openSettings('settings');
  menus.openSettings('language');
  assert.deepEqual(opened, ['settings', 'language']);
});

test('a copy that is put back is there at once, and only what was in it', () => {
  const { state, settings } = setUp();
  state.change({ locale: 'nl', localeChosen: true });
  state.finished('plus-10', true);
  const copy = settings().onExport();
  settings().onReset();
  state.change({ calm: true, locale: 'en' });
  state.finished('times-5', true);
  assert.equal(settings().onImport(copy), 'ok');
  for (const save of [state.save, loadStore()]) {
    assert.deepEqual([save.locale, save.calm, save.stamps], ['nl', false, ['plus-10']]);
  }
  // The next change does not mix the two.
  state.change({ leftHanded: true });
  assert.deepEqual(loadStore().stamps, ['plus-10']);
  assert.equal(settings().onImport('not a save'), 'invalid');
});

test('starting again clears the progress and keeps the settings', () => {
  const { state, settings } = setUp();
  state.change({ calm: true });
  state.chose('plus-10', 'pick');
  state.finished('plus-10', true);
  settings().onReset();
  assert.deepEqual([state.save.step, state.save.stamps, state.save.rounds, state.save.calm], ['', [], {}, true]);
});

test('with the day used up, a grown-up gives time and what was asked for happens', () => {
  const { menus, state } = setUp();
  state.change({ parental: { limitMin: 15, breakEvery: 0 } });
  let played = false;
  menus.tired(() => { played = true; });
  assert.equal(played, true);
  assert.equal(loadStore().playToday.bonus, 15);
});

test('closing the settings says so', () => {
  const { closed, settings } = setUp();
  settings().onClose();
  assert.equal(closed.count, 1);
});

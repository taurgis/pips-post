/** The settings and the grown-ups corner as this game wires them: the callbacks do what the task says. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMenus } from '../../src/app/menus.js';
import { createState } from '../../src/app/state.js';
import { createStore } from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

function setUp() {
  const calls = [];
  const store = createStore(memory());
  const state = createState(store);
  const audio = { sfx: (name, detail) => calls.push(['sfx', name, detail]) };
  const install = {
    way: () => 'browser',
    offlineReady: () => false,
    ask: async () => {},
    onChange: () => {},
  };
  let callbacks = null;
  const opened = [];
  const closed = { count: 0 };
  const menus = createMenus({
    root: null,
    state,
    audio,
    store,
    install,
    onClose: () => { closed.count += 1; },
    createSettings: (_root, cb) => {
      callbacks = cb;
      return { open: (name) => opened.push(name), close() {} };
    },
    createPrompts: () => ({ askGrownUp() {}, tired() {}, added() {}, crash() {} }),
  });
  return { menus, calls, state, store, callbacks: () => callbacks, opened, closed };
}

test('the gear opens the settings, the globe the language picker', () => {
  const { menus, opened } = setUp();
  menus.openSettings('settings');
  menus.openSettings('language');
  assert.deepEqual(opened, ['settings', 'language']);
});

test('getSave reads the state', () => {
  const { callbacks, state } = setUp();
  state.change({ muted: false });
  assert.equal(callbacks().getSave().muted, false);
});

test('onChange stores the patch and sets soundChosen when muted is in it', () => {
  const { callbacks, state } = setUp();
  callbacks().onChange({ muted: false });
  assert.equal(state.get().muted, false);
  assert.equal(state.get().soundChosen, true);
});

test('onChange with muted false also plays the button sound', () => {
  const { callbacks, calls } = setUp();
  callbacks().onChange({ muted: false });
  assert.deepEqual(calls, [['sfx', 'button', { keep: true }]]);
});

test('onChange with muted true does not play a sound', () => {
  const { callbacks, calls } = setUp();
  callbacks().onChange({ muted: true });
  assert.deepEqual(calls, []);
});

test('onChange without muted does not set soundChosen', () => {
  const { callbacks, state } = setUp();
  callbacks().onChange({ calm: true });
  assert.equal(state.get().calm, true);
  assert.equal(state.get().soundChosen, false);
});

test('onReset clears the progress and closes to the start screen', () => {
  const { callbacks, state, closed } = setUp();
  state.chose('plus-10', 'pick');
  state.finished('plus-10', true);
  callbacks().onReset();
  assert.equal(state.get().step, '');
  assert.deepEqual(state.get().stamps, []);
  assert.equal(closed.count, 1);
});

test('onReset keeps the settings', () => {
  const { callbacks, state } = setUp();
  state.change({ calm: true, locale: 'nl', localeChosen: true });
  callbacks().onReset();
  assert.equal(state.get().calm, true);
  assert.equal(state.get().locale, 'nl');
});

test('onExport and onImport use the store', () => {
  const { callbacks, store } = setUp();
  const text = callbacks().onExport();
  assert.equal(callbacks().onImport(text), 'ok');
  assert.equal(callbacks().onImport('not a save'), 'invalid');
  assert.equal(typeof store.works(), 'boolean');
  assert.equal(callbacks().storageWorks(), store.works());
});

test('the callbacks that wait for a later task are inert', () => {
  const { callbacks } = setUp();
  const cb = callbacks();
  assert.equal(cb.hasVoice(), false);
  assert.equal(cb.crashAvailable(), false);
  assert.equal(cb.privacyPage, undefined);
  cb.onVoices(() => {});
  assert.equal(typeof cb.onLayer('settings-page', () => {}), 'function');
});

test('the install callbacks come from createInstall', async () => {
  const calls = [];
  const store = createStore(memory());
  const state = createState(store);
  const audio = { sfx: () => {} };
  const install = {
    way: () => 'prompt',
    offlineReady: () => true,
    ask: async () => { calls.push('ask'); },
    onChange: (listener) => { calls.push(['onChange', typeof listener]); },
  };
  let callbacks = null;
  createMenus({
    root: null,
    state,
    audio,
    store,
    install,
    onClose: () => {},
    createSettings: (_root, cb) => {
      callbacks = cb;
      return { open() {}, close() {} };
    },
    createPrompts: () => ({ askGrownUp() {}, tired() {}, added() {}, crash() {} }),
  });
  const cb = callbacks;
  assert.equal(cb.installWay(), 'prompt');
  assert.equal(cb.offlineReady(), true);
  await cb.onInstall();
  assert.deepEqual(calls, ['ask']);
  cb.onInstallChange(() => {});
  assert.deepEqual(calls, ['ask', ['onChange', 'function']]);
});

test('onExtraTime gives fifteen minutes more, stored at once', () => {
  const { callbacks, state, store } = setUp();
  state.change({ parental: { limitMin: 15, breakEvery: 0 } });
  state.keep({ playToday: { day: '2025-01-01', seconds: 15 * 60, bonus: 0, levels: 1, sinceBreak: 1 } });
  state.store();
  callbacks().onExtraTime();
  const saved = createState(store).get();
  assert.equal(saved.playToday.bonus, 15, 'fifteen minutes added');
});

test('onSfx plays a sound', () => {
  const { callbacks, calls } = setUp();
  callbacks().onSfx('tick');
  assert.deepEqual(calls, [['sfx', 'tick', undefined]]);
});

test('onClose draws the start screen again', () => {
  const { callbacks, closed } = setUp();
  callbacks().onClose();
  assert.equal(closed.count, 1);
});

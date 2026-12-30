/** The saved choices applied to the page, the sound, the street and the board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPreferences } from '../../src/app/preferences.js';
import { sanitize } from '../../src/platform/store.js';

/** Just enough of a page for `applyCalm`, `setLocale` and the `left-handed` class. */
function installPage() {
  const classes = new Set();
  const root = {
    classList: {
      toggle: (name, force) => { if (force ?? !classes.has(name)) classes.add(name); else classes.delete(name); },
      contains: (name) => classes.has(name),
    },
    lang: '',
    dir: '',
  };
  globalThis.document = { documentElement: root };
  globalThis.window = { matchMedia: () => ({ matches: false, addEventListener() {} }) };
  return root;
}

function setUp() {
  const root = installPage();
  const seen = [];
  const note = (who, names) => Object.fromEntries(names.map((name) => [name, (...args) => { seen.push([`${who}.${name}`, ...args]); }]));
  const parts = {
    audio: note('audio', ['setVolumes', 'setMuted']),
    engine: note('engine', ['setQuality', 'setExtraClear']),
    street: note('street', ['setCalm']),
    ui: note('ui', ['setMuted']),
    homeUi: note('homeUi', ['setMuted']),
  };
  return { root, seen, parts };
}

test('locale: a chosen language wins, else the device language is detected', () => {
  const { root, parts } = setUp();
  applyPreferences(sanitize({ locale: 'nl', localeChosen: true }), parts);
  assert.equal(root.lang, 'nl');
  applyPreferences(sanitize({ locale: 'nl', localeChosen: false }), parts);
  assert.equal(root.lang, 'en', 'not chosen: the device language, here English');
});

test('calm: the switch reaches the street, and the return value says what applies', () => {
  const { root, seen, parts } = setUp();
  const calm = applyPreferences(sanitize({ calm: true }), parts);
  assert.equal(calm, true);
  assert.ok(root.classList.contains('calm'));
  assert.deepEqual(seen.filter(([what]) => what === 'street.setCalm'), [['street.setCalm', true]]);
});

test('mix and muted: the sliders and the mute reach the sound and both screens', () => {
  const { seen, parts } = setUp();
  const save = sanitize({ mix: { master: 0.5, music: 0.25, sfx: 0.75 }, muted: false });
  applyPreferences(save, parts);
  assert.deepEqual(seen.find(([what]) => what === 'audio.setVolumes'), ['audio.setVolumes', { master: 0.5, music: 0.25, sfx: 0.75 }]);
  for (const who of ['audio', 'ui', 'homeUi']) {
    assert.deepEqual(seen.find(([what]) => what === `${who}.setMuted`), [`${who}.setMuted`, false]);
  }
});

test('quality: a change is passed on, the same choice twice only once', () => {
  const { seen, parts } = setUp();
  const save = sanitize({ quality: 'saver' });
  applyPreferences(save, parts, null);
  applyPreferences(save, parts, save);
  assert.deepEqual(seen.filter(([what]) => what === 'engine.setQuality'), [['engine.setQuality', 'saver']]);
  // Back to automatic is a change too, and is passed on.
  const auto = sanitize({ quality: 'auto' });
  applyPreferences(auto, parts, save);
  assert.deepEqual(seen.filter(([what]) => what === 'engine.setQuality'), [
    ['engine.setQuality', 'saver'], ['engine.setQuality', 'auto'],
  ]);
});

test('quality: automatic at the start leaves what the engine picked itself alone', () => {
  const { seen, parts } = setUp();
  applyPreferences(sanitize({ quality: 'auto' }), parts, null);
  assert.deepEqual(seen.filter(([what]) => what === 'engine.setQuality'), []);
});

test('extraClear: the switch reaches the engine', () => {
  const { seen, parts } = setUp();
  applyPreferences(sanitize({ extraClear: true }), parts);
  assert.deepEqual(seen.find(([what]) => what === 'engine.setExtraClear'), ['engine.setExtraClear', true]);
  applyPreferences(sanitize({ extraClear: false }), parts);
  assert.deepEqual(seen.filter(([what]) => what === 'engine.setExtraClear').at(-1), ['engine.setExtraClear', false]);
});

test('leftHanded: the class on the root element turns the buttons round', () => {
  const { root, parts } = setUp();
  applyPreferences(sanitize({ leftHanded: true }), parts);
  assert.ok(root.classList.contains('left-handed'));
  applyPreferences(sanitize({ leftHanded: false }), parts);
  assert.ok(!root.classList.contains('left-handed'));
});

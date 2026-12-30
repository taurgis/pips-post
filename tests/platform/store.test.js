/** The save: what is odd is left out, a broken copy costs nothing, and the other Pip games are left alone. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, pack, sanitize, unpack } from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

const KEY = 'pip-post.v1';
const SAVE = {
  step: 'times-5', way: 'type', kept: { 'times-5': ['times 7 5'] }, stamps: ['plus-10'], rounds: { 'plus-10': 3 }, muted: false,
};
/** What a save that was never written looks like: every field at its default. */
const DEFAULT = sanitize({});

test('a save comes back as it was', () => {
  const store = createStore(memory());
  assert.equal(store.load().step, '');
  assert.equal(store.store(SAVE), true);
  assert.deepEqual(store.load(), { ...DEFAULT, ...SAVE });
});

test('odd things are left out, and the rest stays', () => {
  const save = sanitize({
    step: 'nothing', way: 7, stamps: ['plus-10', 'plus-10', 'x'], muted: 'no',
    kept: { 'plus-10': ['plus 1 2', 'plus 1 2', 'boo', 4], 'x': ['plus 1 2'], 'minus-10': 'text' }, rounds: { 'plus-10': -1, 'minus-10': 2 },
  });
  assert.deepEqual(save, {
    ...DEFAULT, step: '', way: 'pick', kept: { 'plus-10': ['plus 1 2'] }, stamps: ['plus-10'], rounds: { 'minus-10': 2 }, muted: true,
  });
  for (const odd of [null, 3, 'x', []]) assert.deepEqual(sanitize(odd), DEFAULT);
});

test('every new field falls back on its own when its value is odd', () => {
  const odd = sanitize({
    soundChosen: 'yes',
    mix: { master: 9, music: -1, sfx: 'loud' },
    localeChosen: true,
    locale: 'xx',
    quality: 'ultra',
    calm: 'yes',
    extraClear: 1,
    readAloud: 0,
    leftHanded: 'true',
    parental: { limitMin: 7, breakEvery: 3 },
    playToday: { day: 'today', seconds: -5, bonus: 1e9, levels: 2.7, sinceBreak: 'x' },
  });
  assert.equal(odd.soundChosen, false);
  assert.deepEqual(odd.mix, { master: 1, music: 0, sfx: 0.8 });
  assert.equal(odd.localeChosen, false, 'a locale that is not known does not count as chosen');
  assert.equal(odd.locale, 'en');
  assert.equal(odd.quality, 'auto');
  assert.equal(odd.calm, false);
  assert.equal(odd.extraClear, false);
  assert.equal(odd.readAloud, true, 'read-aloud is on unless someone switched it off');
  assert.equal(odd.leftHanded, false);
  assert.deepEqual(odd.parental, { limitMin: 0, breakEvery: 3 }, 'each choice falls back on its own');
  assert.deepEqual(odd.playToday, { day: '', seconds: 0, bonus: 1440, levels: 2, sinceBreak: 0 });
});

test('a locale only counts as chosen when it is known', () => {
  assert.equal(sanitize({ localeChosen: true, locale: 'nl' }).locale, 'nl');
  assert.equal(sanitize({ localeChosen: true, locale: 'nl' }).localeChosen, true);
  assert.equal(sanitize({ localeChosen: false, locale: 'nl' }).locale, 'en');
  assert.equal(sanitize({ localeChosen: true, locale: 'xx' }).localeChosen, false);
  assert.equal(sanitize({ localeChosen: 'yes', locale: 'nl' }).localeChosen, false);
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

test('export and import make a round trip, and other text changes nothing', () => {
  const storage = memory();
  const store = createStore(storage);
  store.store({ ...SAVE, calm: true, locale: 'nl', localeChosen: true });
  const text = store.exportText();
  const fresh = createStore(memory());
  for (const wrong of ['', 'not json', '{"step":', pack(SAVE).replace('pips-post', 'pips-penguins')]) {
    assert.equal(fresh.importText(wrong), 'invalid', wrong);
  }
  assert.equal(fresh.load().step, '', 'an invalid import changes nothing');
  assert.equal(fresh.importText(`  ${text}\n`), 'ok');
  assert.equal(fresh.load().step, 'times-5');
  assert.equal(fresh.load().calm, true);
  assert.equal(fresh.load().locale, 'nl');
});

test('an import that the browser will not store says so, and changes nothing', () => {
  const store = createStore(memory());
  store.store(SAVE);
  const text = store.exportText();
  const full = { getItem: () => null, setItem() { throw new Error('full'); } };
  const refused = createStore(full);
  assert.equal(refused.importText(text), 'storage_failed');
  assert.equal(refused.load().step, '');
});

test('works says whether a store and a read back succeed', () => {
  const storage = memory();
  const store = createStore(storage);
  assert.equal(store.works(), true);
  const kept = storage.held.get(KEY);
  assert.equal(store.works(), true);
  assert.equal(storage.held.get(KEY), kept, 'asking changes nothing');
  const closed = { getItem() { throw new Error('closed'); }, setItem() { throw new Error('closed'); } };
  assert.equal(createStore(closed).works(), false);
});

test('reset takes the progress and leaves the choices and the play time', () => {
  const store = createStore(memory());
  const save = {
    ...store.load(),
    step: 'times-5',
    kept: { 'times-5': ['times 7 5'] },
    stamps: ['plus-10'],
    rounds: { 'plus-10': 3 },
    leftHanded: true,
    parental: { limitMin: 15, breakEvery: 0 },
    playToday: { day: '2026-12-21', seconds: 600, bonus: 0, levels: 3, sinceBreak: 3 },
  };
  const next = store.reset(save);
  assert.equal(next.step, '');
  assert.deepEqual(next.kept, {});
  assert.deepEqual(next.stamps, []);
  assert.deepEqual(next.rounds, {});
  assert.equal(next.leftHanded, true);
  assert.deepEqual(next.parental, { limitMin: 15, breakEvery: 0 });
  assert.equal(next.playToday.seconds, 600);
});

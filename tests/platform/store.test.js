/**
 * The save as this game keeps it. How it is stored, backed up, exported and restored is the engine's,
 * with its tests; here: the key, the fields, starting again, and the saves from before.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  exportSave, importSave, loadStore, resetProgress, sanitize, saveStore, storageWorks,
} from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

const KEY = 'pip-post.v1';
/** A fresh device, or one that holds these texts. @param {Record<string, string>} [start] */
function device(start) {
  const storage = memory(start);
  globalThis.window = /** @type {any} */ ({ localStorage: storage });
  return storage;
}

/** Written by the game as it was before the engine's store, never to be written again. */
const OLD = JSON.parse(readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8'));
/** What a device held in an old save, with the two fields that came with the engine. */
const held = (text) => ({ ...JSON.parse(text).data, crashReports: false, crashPromptDismissed: false });

test('saves from before are read, every field as it was', () => {
  for (const name of ['empty', 'half', 'full']) {
    device({ [KEY]: OLD[name] });
    const { step, way, kept, stamps, rounds, ...settings } = held(OLD[name]);
    assert.deepEqual(loadStore(), { step, way, kept, stamps, rounds, ...settings }, name);
  }
  device({ [KEY]: OLD.full });
  assert.equal(loadStore().playToday.seconds, 754);
  assert.equal(loadStore().stamps.length, 18);
});

test('a damaged save from before is not believed, and the backup is read', () => {
  device({ [KEY]: OLD.wrongSeal });
  assert.deepEqual(loadStore(), sanitize({}));
  device({ [KEY]: OLD.wrongSeal, [`${KEY}.backup`]: OLD.full });
  assert.equal(loadStore().step, 'times-5');
});

test('a child hears what they heard before, however sound and its choice stood', () => {
  assert.equal(OLD.sound.length, 4);
  for (const { muted, soundChosen, text, heardMuted } of OLD.sound) {
    device({ [KEY]: text });
    assert.equal(loadStore().muted, heardMuted, `muted ${muted}, chosen ${soundChosen}`);
    // And it stays so once it is written again.
    saveStore(loadStore());
    assert.equal(loadStore().muted, heardMuted, `written again: muted ${muted}, chosen ${soundChosen}`);
  }
});

test('the first write keeps the old save as the backup', () => {
  const storage = device({ [KEY]: OLD.full });
  saveStore({ ...loadStore(), step: 'plus-10' });
  assert.equal(storage.held.get(`${KEY}.backup`), OLD.full);
  assert.equal(loadStore().step, 'plus-10');
});

test('a copy that was kept before can still be put back', () => {
  device();
  assert.equal(importSave(OLD.full).status, 'ok');
  assert.equal(loadStore().stamps.length, 18);
  assert.equal(importSave(OLD.wrongSeal).status, 'invalid');
  assert.equal(importSave(OLD.full.replace('pips-post', 'pips-penguins')).status, 'invalid');
});

test('a save comes back as it was, under our two keys only', () => {
  const storage = device({ 'pip-penguins.v1': 'theirs' });
  const save = sanitize({ step: 'times-5', way: 'type', kept: { 'times-5': ['times 7 5'] }, stamps: ['plus-10'], rounds: { 'plus-10': 3 } });
  assert.equal(saveStore(save), true);
  assert.equal(saveStore(save), true);
  assert.deepEqual(loadStore(), save);
  assert.deepEqual([...storage.held.keys()].sort(), ['pip-penguins.v1', KEY, `${KEY}.backup`]);
  assert.equal(storage.held.get('pip-penguins.v1'), 'theirs');
  assert.equal(storageWorks(), true);
});

test('odd things are left out, and the rest stays', () => {
  const save = sanitize({
    step: 'nothing', way: 7, stamps: ['plus-10', 'plus-10', 'x'], muted: 'no',
    kept: { 'plus-10': ['plus 1 2', 'plus 1 2', 'boo', 4], 'x': ['plus 1 2'], 'minus-10': 'text' }, rounds: { 'plus-10': -1, 'minus-10': 2 },
  });
  assert.deepEqual(save, {
    ...sanitize({}), step: '', way: 'pick', kept: { 'plus-10': ['plus 1 2'] }, stamps: ['plus-10'], rounds: { 'minus-10': 2 }, muted: true,
  });
  for (const odd of [null, 3, 'x', [], { seal: 'x' }, { seal: 'x', data: 4 }]) assert.deepEqual(sanitize(odd), sanitize({}));
});

test('starting again takes the progress and leaves the choices and the play time', () => {
  device();
  const save = sanitize({
    step: 'times-5', kept: { 'times-5': ['times 7 5'] }, stamps: ['plus-10'], rounds: { 'plus-10': 3 }, leftHanded: true,
    parental: { limitMin: 15, breakEvery: 0 }, playToday: { day: '2026-12-21', seconds: 600, bonus: 0, levels: 3, sinceBreak: 3 },
  });
  const next = resetProgress(save);
  assert.deepEqual([next.step, next.kept, next.stamps, next.rounds], ['', {}, [], {}]);
  assert.equal(next.leftHanded, true);
  assert.deepEqual(next.parental, { limitMin: 15, breakEvery: 0 });
  assert.equal(next.playToday.seconds, 600);
  assert.deepEqual(loadStore(), next, 'and it is stored');
});

test('a copy can be taken and put back, and other text changes nothing', () => {
  device();
  saveStore(sanitize({ step: 'times-5', calm: true, locale: 'nl', localeChosen: true }));
  const text = exportSave();
  device();
  for (const wrong of ['', 'not json', '{"step":', text.replace('pips-post', 'pips-penguins')]) {
    assert.equal(importSave(wrong).status, 'invalid', wrong);
  }
  assert.equal(loadStore().step, '');
  assert.equal(importSave(`  ${text}\n`).status, 'ok');
  assert.deepEqual([loadStore().step, loadStore().calm, loadStore().locale], ['times-5', true, 'nl']);
});

test('a save of a newer version is not read: the copy from before is', () => {
  const storage = device({
    [KEY]: JSON.stringify({ game: 'pips-post', version: 2, checksum: 'x', data: {} }),
    [`${KEY}.backup`]: OLD.full,
  });
  assert.equal(loadStore().step, 'times-5');
  assert.equal(importSave(storage.held.get(KEY)).status, 'invalid');
});

test('a mix is kept; a step that is gone falls out of it', () => {
  assert.equal(sanitize({ step: 'plus-20+times-5' }).step, 'plus-20+times-5');
  assert.equal(sanitize({ step: 'times-5+gone+plus-20' }).step, 'plus-20+times-5');
  assert.equal(sanitize({ step: '+' }).step, '');
});

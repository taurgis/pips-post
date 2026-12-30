/** What the grown-ups corner says about the practising. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { progressOf } from '../../src/app/progress.js';
import { keyOf, STEPS } from '../../src/core/steps.js';
import { LOCALES, setLocale, t } from '../../src/i18n/index.js';
import { sanitize } from '../../src/platform/store.js';
import { dice } from '../helpers/fakes.mjs';

setLocale('en');
const wrong = (id, many) => {
  const roll = dice(3);
  const step = STEPS.find((one) => one.id === id);
  return [...new Set(Array.from({ length: 40 }, () => keyOf(step.sum(roll))))].slice(0, many);
};

test('nothing practised: no tiles of steps, and a question all the same', () => {
  const { tiles, ask } = progressOf(sanitize({}));
  assert.deepEqual(tiles, []);
  assert.match(ask.text, /something clever/);
});

test('a step goes well or is being practised, never as a score', () => {
  const save = sanitize({
    rounds: { 'plus-10': 3, 'times-5': 1 }, stamps: ['plus-10'],
    recent: { 'plus-10': '1111111111', 'times-5': '11001100', 'minus-10': '10' },
  });
  const { tiles } = progressOf(save);
  assert.deepEqual(tiles.map(({ id, figure }) => [id, figure]), [['well', '1'], ['busy', '2']]);
  const [well] = tiles;
  assert.equal(well.details[0].rows[0].mark, 'Stamp');
  assert.doesNotMatch(JSON.stringify(tiles), /%/);
});

test('at most six sums that come back, with their answers, and a question about one', () => {
  const save = sanitize({ kept: { 'plus-10': wrong('plus-10', 5), 'times-5': wrong('times-5', 5) }, rounds: { 'plus-10': 1, 'times-5': 1 } });
  const { tiles, ask } = progressOf(save);
  const { chips } = tiles.find(({ id }) => id === 'busy').details.find((part) => part.chips);
  assert.equal(chips.length, 6);
  for (const chip of chips) assert.match(chip, /=/);
  assert.match(ask.text, /How do you work out .+\?/);
  assert.doesNotMatch(ask.text, /\{/);
  assert.match(ask.more, /The game says/);
});

test('the sums that come back are seen also when every step goes well', () => {
  const save = sanitize({ kept: { 'plus-10': wrong('plus-10', 2) }, recent: { 'plus-10': '11111111' }, rounds: { 'plus-10': 2 } });
  const { tiles } = progressOf(save);
  assert.deepEqual(tiles.map(({ id }) => id), ['well']);
  assert.equal(tiles[0].details.find((part) => part.chips).chips.length, 2);
});

test('the question is about the step of now, by its whole name', () => {
  const save = sanitize({ step: 'times-10-100', kept: { 'times-10': ['times 3 10'], 'times-10-100': ['times 40 10'] } });
  assert.match(progressOf(save).ask.text, /40 × 10/);
  const mixed = sanitize({ step: 'plus-10+times-10', kept: { 'times-10-100': ['times 40 10'], 'times-10': ['times 3 10'] } });
  assert.match(progressOf(mixed).ask.text, /3 × 10/);
});

test('a step where the question button was needed says so, and such a sum is not one done alone', () => {
  const save = sanitize({ recent: { 'plus-10': '1111111h', 'times-5': 'hh111111', 'minus-10': '11111111' } });
  assert.equal(save.recent['plus-10'], '1111111h');
  const rows = progressOf(save).tiles.flatMap((tile) => tile.details).flatMap((part) => part.rows ?? []);
  assert.deepEqual(rows.filter((row) => row.end).map((row) => [row.text, row.end]), [['Plus up to 10', 'with help'], ['Table of 5', 'with help']]);
  assert.deepEqual(progressOf(save).tiles.map(({ id, figure }) => [id, figure]), [['well', '2'], ['busy', '1']]);
});

/** Every text in what the page is given. */
const texts = (value) => (typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(texts));
const unsaid = (value) => texts(value).filter((text) => /progress\.|sums\.|undefined|\{/.test(text));

test('every step can be named on the page, in both languages of the game', () => {
  const recent = Object.fromEntries(STEPS.map(({ id }) => [id, '11111111']));
  const kept = Object.fromEntries(STEPS.map(({ id }) => [id, wrong(id, 1)]));
  for (const locale of ['nl', 'en']) {
    setLocale(locale);
    for (const save of [sanitize({ recent }), sanitize({ kept, rounds: Object.fromEntries(STEPS.map(({ id }) => [id, 1])) })]) {
      assert.deepEqual(unsaid(progressOf(save)), [], locale);
    }
    for (const [id, keys] of Object.entries(kept)) {
      assert.deepEqual(unsaid(progressOf(sanitize({ kept: { [id]: keys } })).ask), [], `${locale} ${id}`);
    }
  }
  setLocale('en');
});

test('the words of the page itself are in all sixteen languages, none left in English', () => {
  const words = () => ['well', 'wellHelp', 'busy', 'stamp', 'helped', 'back', 'backHelp', 'askSum', 'askTip', 'askAny', 'askMore']
    .map((key) => t(`progress.${key}`, { sum: '', tip: '' }));
  setLocale('en');
  const english = words();
  for (const { id } of LOCALES) {
    if (id === 'en') continue;
    setLocale(id);
    words().forEach((word, i) => assert.ok(word && !word.startsWith('progress.') && word !== english[i], `${id}: ${english[i]}`));
  }
  setLocale('en');
});

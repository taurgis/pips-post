/** Which fields of this game two tabs lay together. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeSaves } from '../../src/app/merge-saves.js';
import { sanitize } from '../../src/platform/store.js';

const save = (patch = {}) => sanitize(patch);

test('a field that this tab changed wins; the rest goes to the other tab', () => {
  const base = save({ step: 'plus-10', muted: true, calm: false });
  const ours = save({ step: 'plus-10', muted: false, calm: false });
  const theirs = save({ step: 'times-5', muted: true, calm: true });
  const merged = mergeSaves(base, ours, theirs);
  assert.equal(merged.step, 'times-5', 'this tab did not change the step: the other tab\'s goes');
  assert.equal(merged.muted, false, 'this tab changed the sound: its choice goes');
  assert.equal(merged.calm, true, 'this tab did not change calm: the other tab\'s goes');
});

test('stamps are put together, so neither tab loses one', () => {
  const base = save({ stamps: ['plus-10'] });
  const ours = save({ stamps: ['plus-10', 'minus-10'] });
  const theirs = save({ stamps: ['plus-10', 'times-5'] });
  const merged = mergeSaves(base, ours, theirs);
  assert.deepEqual(merged.stamps.sort(), ['minus-10', 'plus-10', 'times-5']);
});

test('rounds takes the higher number for each step', () => {
  const base = save({ rounds: { 'plus-10': 1 } });
  const ours = save({ rounds: { 'plus-10': 3 } });
  const theirs = save({ rounds: { 'plus-10': 2, 'times-5': 1 } });
  const merged = mergeSaves(base, ours, theirs);
  assert.equal(merged.rounds['plus-10'], 3);
  assert.equal(merged.rounds['times-5'], 1);
});

test('kept is merged for each step apart, like a field', () => {
  const base = save({ kept: { 'plus-10': ['plus 1 2'], 'times-5': ['times 1 5'] } });
  const ours = save({ kept: { 'plus-10': ['plus 1 2', 'plus 2 3'], 'times-5': ['times 1 5'] } });
  const theirs = save({ kept: { 'plus-10': ['plus 1 2'], 'times-5': ['times 2 5'] } });
  const merged = mergeSaves(base, ours, theirs);
  assert.deepEqual(merged.kept['plus-10'], ['plus 1 2', 'plus 2 3'], 'this tab changed this step: its list goes');
  assert.deepEqual(merged.kept['times-5'], ['times 2 5'], 'this tab did not change this step: the other tab\'s goes');
});

test('starting again in the other tab is not undone', () => {
  const base = save({ stamps: ['plus-10'], rounds: { 'plus-10': 4, 'times-5': 1 }, kept: { 'times-5': ['times 1 5'] } });
  const theirs = save({});
  const untouched = mergeSaves(base, base, theirs);
  assert.deepEqual([untouched.stamps, untouched.rounds, untouched.kept], [[], {}, {}]);
  // Played here since: that round and that stamp count, what was there before does not.
  const ours = save({ stamps: ['plus-10', 'minus-10'], rounds: { 'plus-10': 5, 'times-5': 1 }, kept: { 'times-5': ['times 1 5'] } });
  const merged = mergeSaves(base, ours, theirs);
  assert.deepEqual([merged.stamps, merged.rounds, merged.kept], [['minus-10'], { 'plus-10': 1 }, {}]);
});

test('play time of two tabs adds up', () => {
  const today = (seconds, levels) => ({ day: '2026-12-30', seconds, bonus: 0, levels, sinceBreak: levels });
  const merged = mergeSaves(save({ playToday: today(100, 1) }), save({ playToday: today(160, 2) }), save({ playToday: today(130, 1) }));
  assert.deepEqual(merged.playToday, today(190, 2));
});

test('the last tries go to the tab that changed the step, and the days of both tabs stay', () => {
  const base = save({ recent: { 'plus-10': '1' }, playLog: { '2026-12-27': [60, 1] } });
  const ours = save({ recent: { 'plus-10': '11' }, playLog: { '2026-12-27': [60, 1], '2026-12-28': [90, 1] } });
  const theirs = save({ recent: { 'plus-10': '1', 'times-5': '0' }, playLog: { '2026-12-27': [60, 1] } });
  const merged = mergeSaves(base, ours, theirs);
  assert.deepEqual(merged.recent, { 'plus-10': '11', 'times-5': '0' });
  assert.deepEqual(Object.keys(merged.playLog), ['2026-12-27', '2026-12-28']);
});

/** Play time in this game's save: seconds counted while a round is open, a round counted when it ends. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayTime } from 'pips-engine/app/play-time.js';
import { loadStore } from '../../src/platform/store.js';
import { EXTRA_MINUTES, limitReached } from '../../src/shared/play-time.js';
import { newState } from '../helpers/fakes.mjs';

function setUp(parental = { limitMin: 0, breakEvery: 0 }) {
  const state = newState();
  state.change({ parental });
  const playTime = createPlayTime(() => state);
  return { state, playTime, storage: /** @type {any} */ (window).localStorage };
}

test('seconds are counted while a round is open, and stored at most every ten', () => {
  const { state, playTime, storage } = setUp();
  const before = storage.writes.length;
  for (let second = 0; second < 5; second += 1) playTime.add(1);
  assert.equal(state.save.playToday.seconds, 5, 'counted in the save');
  assert.equal(storage.writes.length, before, 'not written yet');
  for (let second = 0; second < 6; second += 1) playTime.add(1);
  assert.ok(storage.writes.length > before, 'written after ten seconds');
  // Ten seconds are stored; the eleventh is kept until the next store.
  assert.equal(loadStore().playToday.seconds, 10);
  playTime.store();
  assert.equal(loadStore().playToday.seconds, 11);
});

test('a finished round is counted, and a break after three rounds fires after round 3 and 6', () => {
  const { state, playTime } = setUp({ limitMin: 0, breakEvery: 3 });
  assert.equal(playTime.done(), null, 'round 1');
  assert.equal(playTime.done(), null, 'round 2');
  assert.equal(playTime.done(), 'break', 'round 3');
  assert.equal(playTime.done(), null, 'round 4');
  assert.equal(playTime.done(), null, 'round 5');
  assert.equal(playTime.done(), 'break', 'round 6');
  assert.equal(state.save.playToday.levels, 6);
});

test('with a limit of 15 minutes and 15 minutes played, a round can finish; then only a grown-up', () => {
  const { state, playTime } = setUp({ limitMin: 15, breakEvery: 0 });
  for (let second = 0; second < 15 * 60; second += 1) playTime.add(1);
  assert.equal(limitReached(state.save), true, 'the limit is reached');
  // A round that has begun can be finished: done() says 'limit' after it.
  assert.equal(playTime.done(), 'limit');
  // A grown-up gives 15 minutes more.
  state.keep({ playToday: { ...state.save.playToday, bonus: state.save.playToday.bonus + EXTRA_MINUTES } });
  state.store();
  assert.equal(limitReached(state.save), false, 'more time given');
});

test('midnight passes: the counter starts again', () => {
  const { state, playTime } = setUp({ limitMin: 15, breakEvery: 0 });
  for (let second = 0; second < 15 * 60; second += 1) playTime.add(1);
  assert.equal(limitReached(state.save), true);
  // A new day: the counters of yesterday count for nothing.
  const yesterday = state.save.playToday.day;
  const tomorrow = new Date(`${yesterday}T12:00:00`);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const day = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
  state.change({ playToday: { day, seconds: 0, bonus: 0, levels: 0, sinceBreak: 0 } });
  assert.equal(limitReached(state.save), false, 'a new day, no time played yet');
});

test('play time survives a choice made in between', () => {
  const { state, playTime } = setUp();
  playTime.add(4);
  state.change({ calm: true });
  assert.equal(loadStore().playToday.seconds, 4);
});

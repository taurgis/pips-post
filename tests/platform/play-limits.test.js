/** The play limits of pips-engine, as this game uses them: a round counts as a level. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayLimits, levelLimits } from 'pips-engine/platform/play-limits.js';
import { EXTRA_MINUTES, limitReached, today } from '../../src/shared/play-time.js';

const save = (parental = { limitMin: 0, breakEvery: 0 }, playToday) => ({ parental, playToday });

test('seconds are added, at most five per step', () => {
  const playToday = levelLimits.add(save(), 3);
  assert.equal(playToday.seconds, 3);
  const capped = levelLimits.add(save(), 100);
  assert.equal(capped.seconds, 5, 'a sleeping device does not use up the day');
});

test('a finished level is counted, and a break after three levels fires after 3 and 6', () => {
  const s = save({ limitMin: 0, breakEvery: 3 });
  assert.equal(levelLimits.finish(s).rest, null);
  assert.equal(levelLimits.finish({ ...s, playToday: levelLimits.finish(s).playToday }).rest, null);
  const third = levelLimits.finish({ ...s, playToday: { day: today(s).day, seconds: 0, bonus: 0, levels: 2, sinceBreak: 2 } });
  assert.equal(third.rest, 'break');
  assert.equal(third.playToday.sinceBreak, 0, 'the count starts again');
});

test('the limit is reached after the set minutes, and more time adds fifteen', () => {
  const s = save({ limitMin: 15, breakEvery: 0 }, { day: today(save()).day, seconds: 15 * 60, bonus: 0, levels: 1, sinceBreak: 1 });
  assert.equal(limitReached(s), true);
  const more = levelLimits.more(s);
  assert.equal(more.bonus, EXTRA_MINUTES);
  assert.equal(limitReached({ ...s, playToday: more }), false);
});

test('another day counts for nothing', () => {
  const s = save({ limitMin: 15, breakEvery: 0 }, { day: '2000-01-01', seconds: 15 * 60, bonus: 0, levels: 5, sinceBreak: 5 });
  assert.equal(limitReached(s), false, 'yesterday is gone');
  assert.equal(today(s).seconds, 0);
});

test('a game can count something else than levels', () => {
  const days = createPlayLimits({ counts: 'days' });
  const playToday = days.finish(save()).playToday;
  assert.equal(playToday.days, 1);
  assert.equal(playToday.levels, undefined);
});

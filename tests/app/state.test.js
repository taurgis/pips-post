/**
 * The state as this game wires it: its store, its preferences, what a round brings and its two tabs.
 * The rules of the state itself are tested in pips-engine.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';
import { createState } from '../../src/app/state.js';
import { loadStore, resetProgress } from '../../src/platform/store.js';

function openTab() {
  const seen = { muted: [], calm: [], quality: [], applied: 0, takenOver: 0 };
  const parts = {
    audio: { setVolumes() {}, setMuted: (muted) => seen.muted.push(muted) },
    board: { setCalm: (calm) => seen.calm.push(calm), setExtraClear() {}, setQuality: (quality) => seen.quality.push(quality) },
  };
  const state = createState(parts, { onApplied: () => { seen.applied += 1; }, onTakenOver: () => { seen.takenOver += 1; } });
  return { state, seen };
}

function setUp() {
  const browser = installBrowser();
  return { browser, ...openTab() };
}

const today = (seconds) => ({ day: '2026-12-30', seconds, bonus: 0, levels: 0, sinceBreak: 0 });

test('change stores the fields and applies them at once', () => {
  const { browser, state, seen } = setUp();
  state.change({ muted: false, soundChosen: true, calm: true, leftHanded: true, quality: 'saver' });
  assert.equal(loadStore().calm, true);
  assert.deepEqual([seen.muted.at(-1), seen.calm.at(-1), seen.quality.at(-1), seen.applied], [false, true, 'saver', 1]);
  assert.ok(browser.document.documentElement.classList.contains('calm'));
  assert.ok(browser.document.documentElement.classList.contains('left-handed'));
});

test('a round counts, a stamp once', () => {
  const { state } = setUp();
  state.finished('plus-10', true);
  state.finished('plus-10', true);
  assert.equal(loadStore().rounds['plus-10'], 2);
  assert.deepEqual(loadStore().stamps, ['plus-10']);
});

test('two tabs: stamps of both stay, and the other tab hears of them', () => {
  const { browser, state: here, seen } = setUp();
  const { state: there } = openTab();
  here.finished('plus-10', true);
  there.finished('times-5', true);
  assert.deepEqual([...loadStore().stamps].sort(), ['plus-10', 'times-5']);
  browser.window.dispatch('storage', { key: 'pip-post.v1' });
  assert.deepEqual([...here.save.stamps].sort(), ['plus-10', 'times-5']);
  assert.ok(seen.takenOver > 0);
});

test('two tabs: starting again in one stays so, and what is played in the other after counts', () => {
  const { state: here } = setUp();
  here.finished('plus-10', true);
  const { state: there } = openTab();
  there.replace(resetProgress(there.save));
  here.keepSums('times-5', ['times 7 5']);
  assert.deepEqual([loadStore().stamps, loadStore().rounds], [[], {}]);
  assert.deepEqual(loadStore().kept, { 'times-5': ['times 7 5'] });
});

test('two tabs: the play time of both adds up', () => {
  const { state: here } = setUp();
  const { state: there } = openTab();
  here.keep({ playToday: today(60) });
  there.keep({ playToday: today(90) });
  here.store();
  there.store();
  assert.equal(loadStore().playToday.seconds, 150);
});

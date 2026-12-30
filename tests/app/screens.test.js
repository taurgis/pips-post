/** The screens: which is open, and what Play, Choose and a valid address do. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScreens } from '../../src/app/screens.js';
import { createState } from '../../src/app/state.js';
import { localDay } from '../../src/shared/play-time.js';
import { createStore } from '../../src/platform/store.js';
import { memory } from '../helpers/fakes.mjs';

function setUp() {
  const calls = [];
  const note = (who, names) => Object.fromEntries(names.map((name) => [name, (...args) => { calls.push([`${who}.${name}`, ...args]); }]));
  const home = { ...note('home', ['show', 'hide']), room: () => ({ left: 0, top: 0, right: 100, bottom: 100 }) };
  const play = { ...note('play', ['show', 'hide']), room: () => ({ left: 0, top: 0, right: 100, bottom: 100 }) };
  const street = { ...note('street', ['home', 'fit']) };
  /** What waits for a grown-up to give more time. */
  const asked = [];
  const audio = { scene: (name) => calls.push(['audio.scene', name]) };
  let chooseCount = 0;
  const choose = () => { chooseCount += 1; calls.push(['choose']); };
  const state = createState(createStore(memory()));
  const started = [];
  const game = { start: (step, way) => { started.push([step, way]); calls.push(['game.start', step, way]); }, leave: () => calls.push(['game.leave']) };
  const tired = (again) => { asked.push(again); };
  const screens = createScreens({ home, play, choose, game, street, state, audio, tired, onRoom: () => calls.push(['onRoom']) });
  /** Fifteen minutes a day, and they are used. */
  const useUp = () => state.change({
    parental: { limitMin: 15, breakEvery: 0 },
    playToday: { day: localDay(), seconds: 900, bonus: 0, levels: 0, sinceBreak: 0 },
  });
  return { screens, calls, started, asked, useUp, choose: () => chooseCount, state };
}

test('the start screen opens with no valid step in the address', () => {
  const { screens, calls } = setUp();
  screens.showHome();
  assert.equal(screens.open, 'home');
  assert.deepEqual(calls, [
    ['game.leave'],
    ['play.hide'],
    ['home.show'],
    ['street.home'],
    ['audio.scene', 'menu'],
    ['street.fit', { left: 0, top: 0, right: 100, bottom: 100 }],
    ['onRoom'],
  ]);
});

test('Play on a first visit opens Choose', () => {
  const { screens, choose } = setUp();
  screens.play();
  assert.equal(choose(), 1);
  assert.equal(screens.open, 'home');
});

test('Play on a later visit starts the last step', () => {
  const { screens, started, state } = setUp();
  state.chose('times-5', 'type');
  screens.play();
  assert.deepEqual(started, [['times-5', 'type']]);
  assert.equal(screens.open, 'play');
});

test('a valid address starts its round at once', () => {
  const { screens, started } = setUp();
  screens.start('plus-10', 'pick');
  assert.deepEqual(started, [['plus-10', 'pick']]);
  assert.equal(screens.open, 'play');
});

test('a picked step starts its round', () => {
  const { screens, started } = setUp();
  screens.picked('minus-10', 'type');
  assert.deepEqual(started, [['minus-10', 'type']]);
  assert.equal(screens.open, 'play');
});

test('the round screen plays the music of the area of the step', () => {
  const { screens, calls } = setUp();
  for (const [step, area] of [['plus-10', 'village'], ['times-5', 'town']]) {
    screens.picked(step, 'pick');
    assert.deepEqual(calls.filter(([name]) => name === 'audio.scene').at(-1), ['audio.scene', area]);
  }
});

test('the start screen plays the menu music', () => {
  const { screens, calls } = setUp();
  screens.showHome();
  assert.ok(calls.some(([name, arg]) => name === 'audio.scene' && arg === 'menu'));
});

test('fit asks the open screen for its room', () => {
  const { screens, calls, state } = setUp();
  state.chose('plus-10', 'pick');
  screens.play();
  calls.length = 0;
  screens.fit();
  const fitCall = calls.find(([name]) => name === 'street.fit');
  assert.ok(fitCall);
});

test('with the day used up no way leads to a round, until a grown-up gives time', () => {
  const { screens, started, asked, useUp, choose, state } = setUp();
  screens.showHome();
  state.chose('plus-10', 'pick');
  useUp();
  screens.play();
  screens.picked('times-5', 'type');
  screens.start('plus-20', 'pick');
  assert.deepEqual([started, choose(), asked.length], [[], 0, 3]);
  assert.equal(screens.open, 'home');
  state.change({ playToday: { ...state.get().playToday, bonus: 15 } });
  asked[1]();
  assert.deepEqual(started, [['times-5', 'type']], 'the round that was asked for');
});

test('refused at the start, the start screen is drawn behind the card', () => {
  const { screens, calls, useUp } = setUp();
  useUp();
  screens.start('plus-20', 'pick');
  assert.ok(calls.some(([name]) => name === 'home.show'));
  assert.ok(calls.some(([name]) => name === 'street.home'));
});

test('the start screen that is open already is not drawn anew', () => {
  const { screens, calls } = setUp();
  screens.showHome();
  calls.length = 0;
  screens.showHome();
  assert.deepEqual(calls.map(([name]) => name), ['street.fit', 'onRoom']);
});

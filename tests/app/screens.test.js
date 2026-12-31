/** The screens: which is open, and what Play, Choose and a valid address do. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScreens } from '../../src/app/screens.js';
import { localDay } from '../../src/shared/play-time.js';
import { newState } from '../helpers/fakes.mjs';

/** @param {{ onHome?: () => void }} [more] */
function setUp(more = {}) {
  const calls = [];
  /** What lies on the device's back button, the top one last. */
  const layers = [];
  const onLayer = (kind, onBack) => {
    const entry = { kind, onBack };
    layers.push(entry);
    return () => { if (layers.includes(entry)) layers.splice(layers.indexOf(entry), 1); };
  };
  const note = (who, names) => Object.fromEntries(names.map((name) => [name, (...args) => { calls.push([`${who}.${name}`, ...args]); }]));
  const home = { ...note('home', ['show', 'hide']), room: () => ({ left: 0, top: 0, right: 100, bottom: 100 }) };
  const play = { ...note('play', ['show', 'hide']), room: () => ({ left: 0, top: 0, right: 100, bottom: 100 }) };
  const street = { ...note('street', ['home', 'fit']) };
  /** What waits for a grown-up to give more time. */
  const asked = [];
  const audio = { scene: (name) => calls.push(['audio.scene', name]) };
  let chooseCount = 0;
  const choose = () => { chooseCount += 1; calls.push(['choose']); };
  const state = newState();
  const started = [];
  const game = { start: (step, way) => { started.push([step, way]); calls.push(['game.start', step, way]); }, leave: () => calls.push(['game.leave']) };
  const tired = (again) => { asked.push(again); };
  const screens = createScreens({ home, play, choose, game, street, state, audio, tired, onLayer, onRoom: () => calls.push(['onRoom']), ...more });
  /** Fifteen minutes a day, and they are used. */
  const useUp = () => state.change({
    parental: { limitMin: 15, breakEvery: 0 },
    playToday: { day: localDay(), seconds: 900, bonus: 0, levels: 0, sinceBreak: 0 },
  });
  return { screens, calls, layers, started, asked, useUp, choose: () => chooseCount, state };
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

test('each time the start screen comes it is said, also on the way back from a round', () => {
  let told = 0;
  const { screens, layers, state } = setUp({ onHome: () => { told += 1; } });
  screens.showHome();
  assert.equal(told, 1);
  state.chose('times-5', 'type');
  screens.play();
  layers.at(-1).onBack();
  assert.equal(screens.open, 'home');
  assert.equal(told, 2);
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
  state.change({ playToday: { ...state.save.playToday, bonus: 15 } });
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

test('a round lies on the back button once, and going home takes it off', () => {
  const { screens, layers } = setUp();
  screens.showHome();
  assert.equal(layers.length, 0, 'the start screen is not on it: back leaves the app');
  screens.picked('plus-10', 'pick');
  screens.picked('minus-10', 'type');
  assert.deepEqual(layers.map((each) => each.kind), ['round']);
  screens.showHome();
  assert.equal(layers.length, 0);
});

test('back in a round opens the start screen, and the next round is on the button again', () => {
  const { screens, layers, calls } = setUp();
  screens.picked('plus-10', 'pick');
  layers.pop().onBack();
  assert.equal(screens.open, 'home');
  assert.ok(calls.some(([name]) => name === 'game.leave'));
  screens.picked('plus-10', 'pick');
  assert.equal(layers.length, 1);
});

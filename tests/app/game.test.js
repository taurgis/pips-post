/** A round as the game plays it, with a screen and a street that only write down what they are asked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../src/app/game.js';
import { createState } from '../../src/app/state.js';
import { SOUNDS } from '../../src/audio/effects.js';
import { STEPS } from '../../src/core/steps.js';
import { createStore } from '../../src/platform/store.js';
import { dice, memory } from '../helpers/fakes.mjs';

function setUp(seed = 5) {
  const said = [];
  const note = (who, names) => Object.fromEntries(names.map((name) => [name, (...args) => { said.push([`${who}.${name}`, ...args]); }]));
  let arrive = null;
  const street = { ...note('street', ['next', 'type', 'shake', 'cheer', 'hurry']), bring(place, done) { said.push(['street.bring', place]); arrive = done; } };
  const ui = note('ui', ['ask', 'type', 'right', 'wrong', 'help', 'end', 'setStep']);
  const state = createState(createStore(/** @type {any} */ (memory())));
  const heard = [];
  const game = createGame(/** @type {any} */ ({ ui, street, state, dice: dice(seed), sfx: (name) => { heard.push(name); } }));
  return {
    game, heard, said, state,
    letter: () => { const { round } = game.now(); return round.letters[round.at]; },
    /** Pip is back. */
    arrive() { const done = arrive; arrive = null; done(); },
    names: () => said.map(([name]) => name),
  };
}

const right = ({ game, letter }) => {
  const { sum, options } = letter();
  if (options) game.answer(sum.answer, options.indexOf(sum.answer));
  else for (const key of [...String(sum.answer), 'ok']) game.key(key);
};

test('every step can be played to the end, both ways', () => {
  for (const { id } of STEPS) {
    for (const way of /** @type {const} */ (['pick', 'type'])) {
      const play = setUp();
      play.game.start(id, way);
      for (let i = 0; i < 8; i += 1) {
        right(play);
        play.arrive();
      }
      assert.equal(play.said.at(-1)[0], 'ui.end', `${id} ${way}`);
      assert.equal(play.said.at(-1)[1].first, 8);
      assert.equal(play.state.get().rounds[id], 1);
      // A stamp is only for typing.
      assert.deepEqual(play.state.get().stamps, way === 'type' ? [id] : []);
    }
  }
});

test('right, wrong, a letter in the box and the end of a round each have a sound of the book', () => {
  const play = setUp();
  play.game.start('plus-10', 'type');
  for (const key of '99') play.game.key(key);
  play.game.key('ok');
  assert.deepEqual(play.heard, ['key', 'key', 'wrong']);
  play.heard.length = 0;
  while (play.said.at(-1)[0] !== 'ui.end') {
    right(play);
    play.arrive();
  }
  assert.deepEqual(play.heard.slice(-3), ['right', 'letter', 'done']);
  assert.ok(play.heard.every((name) => name in SOUNDS));
});

test('after a good round the next step is offered, and it can be taken', () => {
  const play = setUp();
  play.game.start('plus-10', 'pick');
  for (let i = 0; i < 8; i += 1) {
    right(play);
    play.arrive();
  }
  assert.equal(play.said.at(-1)[3], 'minus-10');
  play.game.next();
  assert.equal(play.game.now().round.step, 'minus-10');
  assert.equal(play.game.now().round.way, 'pick');
});

test('after a round with two mistakes, and after the last step, no next step is offered', () => {
  const hard = setUp();
  hard.game.start('plus-10', 'pick');
  for (let i = 0; hard.said.at(-1)[0] !== 'ui.end'; i += 1) {
    const { sum, options } = hard.letter();
    const other = options.findIndex((n) => n !== sum.answer);
    if (i < 2) hard.game.answer(options[other], other);
    right(hard);
    hard.arrive();
  }
  assert.equal(hard.said.at(-1)[1].first, 6);
  assert.equal(hard.said.at(-1)[3], null);
  const last = setUp();
  last.game.start('minus-1000', 'pick');
  for (let i = 0; i < 8; i += 1) {
    right(last);
    last.arrive();
  }
  assert.equal(last.said.at(-1)[3], null);
});

test('a mistake shows the picture, the second one tells, and the sum is kept', () => {
  const play = setUp();
  play.game.start('times-5', 'pick');
  const { sum, options } = play.letter();
  const [one, two] = options.map((n, i) => [n, i]).filter(([n]) => n !== sum.answer);
  play.game.answer(one[0], one[1]);
  assert.deepEqual(play.said.at(-1).slice(0, 4), ['ui.wrong', one[1], sum, false]);
  play.game.answer(two[0], two[1]);
  assert.equal(play.said.at(-1)[3], true);
  assert.equal(play.game.now().round.letters.length, 9);
  assert.equal(play.state.get().kept['times-5'].length, 1);
  assert.ok(!play.names().includes('street.bring'));
  right(play);
  assert.ok(play.names().includes('street.bring'));
});

test('while Pip is on his way a tap only makes him hurry', () => {
  const play = setUp();
  play.game.start('plus-10', 'pick');
  right(play);
  const at = play.game.now().round.at;
  play.game.answer(1, 0);
  play.game.house(1);
  play.game.key('5');
  play.game.help();
  assert.deepEqual(play.names().slice(-3), ['street.hurry', 'street.hurry', 'street.hurry']);
  assert.equal(play.game.now().round.at, at);
});

test('typing: no empty answer, no fifth digit, no zero in front, and wiping', () => {
  const play = setUp();
  play.game.start('plus-20', 'type');
  play.game.key('ok');
  assert.equal(play.game.now().round.misses, 0);
  for (const key of '012345') play.game.key(key);
  assert.equal(play.game.now().typed, '1234');
  play.game.key('wipe');
  assert.deepEqual(play.said.at(-1), ['street.type', '123']);
  play.game.answer(3, 0);
  play.game.house(0);
  assert.equal(play.game.now().typed, '123');
});

test('a finger on a house is an answer, and beside the houses it is nothing', () => {
  const play = setUp();
  play.game.start('plus-20', 'pick');
  play.game.house(-1);
  assert.equal(play.game.now().round.misses, 0);
  play.game.house(play.letter().options.indexOf(play.letter().sum.answer));
  assert.equal(play.game.now().waiting, true);
});

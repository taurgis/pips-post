/** A round as the game plays it, with a screen and a street that only write down what they are asked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../src/app/game.js';
import { SOUNDS } from '../../src/audio/effects.js';
import { STEPS } from '../../src/core/steps.js';
import { dice, newState } from '../helpers/fakes.mjs';

function setUp(seed = 5, playTime = undefined) {
  const said = [];
  const note = (who, names) => Object.fromEntries(names.map((name) => [name, (...args) => { said.push([`${who}.${name}`, ...args]); }]));
  let arrive = null;
  const street = { ...note('street', ['setArea', 'prepare', 'next', 'type', 'shake', 'cheer', 'hurry', 'poke']), bring(place, done) { said.push(['street.bring', place]); arrive = done; } };
  const ui = note('ui', ['ask', 'type', 'right', 'wrong', 'help', 'end', 'setStep']);
  const state = newState();
  const heard = [];
  const music = [];
  const game = createGame(/** @type {any} */ ({ ui, street, state, playTime, dice: dice(seed), sfx: (name) => { heard.push(name); }, music: (area) => { music.push(area); } }));
  return {
    game, heard, music, said, state,
    letter: () => { const { round } = game.now(); return round.letters[round.at]; },
    /** Pip is back. */
    arrive() { const done = arrive; arrive = null; done(); },
    /** The way Pip is on, to let him arrive later. */
    hold: () => arrive,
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
      assert.equal(play.state.save.rounds[id], 1);
      // A stamp is only for typing.
      assert.deepEqual(play.state.save.stamps, way === 'type' ? [id] : []);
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

test('the music is that of the area of the round, also after "Next step" into another area', () => {
  const play = setUp();
  // The last step of the Village, then the first of the Town.
  play.game.start('fill-20', 'pick');
  for (let i = 0; i < 8; i += 1) {
    right(play);
    play.arrive();
  }
  play.game.next();
  assert.deepEqual(play.music, ['village', 'town']);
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
  assert.equal(play.state.save.kept['times-5'].length, 1);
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

test('keys 1 to 3 pick the first, second and third answer', () => {
  const play = setUp();
  play.game.start('plus-10', 'pick');
  // Key 1 picks the first option.
  play.game.key('1');
  const lastSaid = play.said.at(-1);
  assert.ok(lastSaid[0] === 'ui.right' || lastSaid[0] === 'ui.wrong');
  assert.equal(lastSaid[1], 0, 'place 0 was given');
  if (lastSaid[0] === 'ui.wrong') {
    // The first was wrong; key 2 picks the second option.
    play.game.key('2');
    assert.equal(play.said.at(-1)[1], 1, 'place 1 was given');
  }
});

test('a tried answer is not taken twice by a number key', () => {
  const play = setUp();
  play.game.start('plus-10', 'pick');
  const { sum, options } = play.letter();
  // Find a wrong answer and its place.
  const wrongPlace = options.findIndex((n) => n !== sum.answer);
  const wrongValue = options[wrongPlace];
  // Answer wrong via the button first.
  play.game.answer(wrongValue, wrongPlace);
  assert.equal(play.said.at(-1)[0], 'ui.wrong');
  // Now the number key for that same place does nothing.
  const before = play.said.length;
  play.game.key(String(wrongPlace + 1));
  assert.deepEqual(play.said.slice(before), [['street.poke', wrongPlace, false]], 'the tried place is ignored, its house says no again');
  // But a different place still works.
  const otherPlace = [0, 1, 2].find((p) => p !== wrongPlace);
  play.game.key(String(otherPlace + 1));
  assert.equal(play.said.at(-1)[1], otherPlace, 'the other place was given');
});

test('a picked house hears whether it was the one, before anything else happens on the street', () => {
  for (const wanted of [true, false]) {
    const play = setUp();
    play.game.start('plus-10', 'pick');
    const { sum, options } = play.letter();
    const place = options.findIndex((n) => (n === sum.answer) === wanted);
    const before = play.said.length;
    play.game.house(place);
    assert.deepEqual(play.said.slice(before).find(([name]) => name.startsWith('street.')), ['street.poke', place, wanted]);
  }
});

test('the one house hears it too when the answer is typed', () => {
  const play = setUp();
  play.game.start('plus-10', 'type');
  const before = play.said.length;
  for (const key of [...String(play.letter().sum.answer), 'ok']) play.game.key(key);
  assert.deepEqual(play.said.slice(before).find(([name]) => name === 'street.poke'), ['street.poke', 0, true]);
});

test('what Pip brings for a round that was left is ignored', () => {
  const play = setUp();
  play.game.start('plus-10', 'type');
  right(play);
  play.game.leave();
  play.said.length = 0;
  play.arrive();
  assert.deepEqual(play.names(), []);
  // Also when another round was started in between.
  play.game.start('plus-10', 'type');
  right(play);
  const old = play.hold();
  play.game.start('minus-10', 'type');
  play.game.key('4');
  play.said.length = 0;
  old();
  assert.deepEqual(play.names(), []);
  assert.equal(play.game.now().typed, '4');
});

test('a last letter that was right counts, also when the child leaves before Pip is there', () => {
  const play = setUp();
  play.game.start('plus-10', 'type');
  for (let i = 0; i < 8; i += 1) {
    right(play);
    if (i < 7) play.arrive();
  }
  play.game.leave();
  play.arrive();
  assert.equal(play.state.save.rounds['plus-10'], 1);
  assert.deepEqual(play.state.save.stamps, ['plus-10']);
  assert.ok(!play.names().includes('ui.end'));
});

test('Pip does not cheer when the round used up the day', () => {
  for (const rest of [null, 'break', 'limit']) {
    const play = setUp(5, { done: () => rest });
    play.game.start('plus-10', 'pick');
    for (let i = 0; i < 8; i += 1) {
      right(play);
      play.arrive();
    }
    assert.deepEqual(play.said.find(([name]) => name === 'street.cheer'), ['street.cheer', rest === 'limit'], String(rest));
    assert.equal(play.said.at(-1)[4], rest);
  }
});

test('a mix is played to the end: no next step, no stamp, and no step counts a round', () => {
  const play = setUp();
  play.game.start('plus-20+times-5', 'type');
  assert.deepEqual(play.said.find(([name]) => name === 'street.setArea'), ['street.setArea', 'town']);
  for (let i = 0; i < 8; i += 1) {
    right(play);
    play.arrive();
  }
  const [name, result, , next] = play.said.at(-1);
  assert.deepEqual([name, result.first, next], ['ui.end', 8, null]);
  assert.deepEqual([play.state.save.step, play.state.save.rounds, play.state.save.stamps], ['plus-20+times-5', {}, []]);
  play.game.again();
  assert.equal(play.game.now().round.step, 'plus-20+times-5');
});

/** Plays the round that is on to its card. */
function playOut(play) {
  while (!play.game.now().round.over) {
    right(play);
    play.arrive();
  }
  return play.said.at(-1);
}

test('rounds in a row: one card after each, one button to go on, and the whole row on the last', () => {
  const play = setUp();
  play.state.change({ inARow: 3 });
  play.game.start('plus-10', 'pick');
  // A mistake in the first round, so that the count of the row is not just the most there can be.
  const { sum, options } = play.letter();
  const wrong = options.find((option) => option !== sum.answer);
  play.game.answer(wrong, options.indexOf(wrong));
  const [name, first, , none] = playOut(play);
  assert.deepEqual([name, first.turn, first.turns, first.first, first.of, none], ['ui.end', 1, 3, 7, 8, null]);
  play.game.further();
  assert.deepEqual(play.said.findLast(([who]) => who === 'ui.ask')[2], { at: 0, of: 8, turn: 2, turns: 3 });
  const [, second, , still] = playOut(play);
  assert.deepEqual([second.turn, second.first, second.of, still], [2, 8, 8, null]);
  play.game.further();
  const [, card, , following] = playOut(play);
  assert.deepEqual([card.turn, card.first, card.of, card.ready, following], [3, 23, 24, true, 'minus-10']);
  assert.equal(play.state.save.rounds['plus-10'], 3);
  // There is no fourth round, and "once more" is a new row.
  const asked = play.said.length;
  play.game.further();
  assert.equal(play.said.length, asked);
  play.game.again();
  assert.deepEqual(play.said.findLast(([who]) => who === 'ui.ask')[2], { at: 0, of: 8, turn: 1, turns: 3 });
});

test('the number picked with the step is remembered, and going on does nothing during a round', () => {
  const play = setUp();
  play.game.start('plus-10', 'pick', 5);
  assert.equal(play.state.save.inARow, 5);
  const asked = play.said.length;
  play.game.further();
  assert.equal(play.said.length, asked);
});

test('only the first try of a letter counts for how a step goes', () => {
  const play = setUp();
  play.game.start('plus-10', 'pick');
  const { sum, options } = play.letter();
  const missed = options.findIndex((value) => value !== sum.answer);
  play.game.answer(options[missed], missed);
  assert.equal(play.state.save.recent['plus-10'], '0');
  right(play);
  play.arrive();
  assert.equal(play.state.save.recent['plus-10'], '0', 'the second try says nothing');
  right(play);
  play.arrive();
  assert.equal(play.state.save.recent['plus-10'], '01');
});

test('the line about a break is offered again when the child left before it was shown', () => {
  // As limits.finish does: at the second round the break is due, and counting starts again.
  const playTime = {
    done() {
      const sinceBreak = play.state.save.playToday.sinceBreak + 1;
      const due = sinceBreak >= 2;
      play.state.change({ playToday: { ...play.state.save.playToday, sinceBreak: due ? 0 : sinceBreak } });
      return due ? 'break' : null;
    },
  };
  const play = setUp(5, playTime);
  play.state.change({ parental: { limitMin: 0, breakEvery: 2 } });
  const ends = () => play.said.filter(([name]) => name === 'ui.end').map((call) => call.at(-1));
  const round = (leave) => {
    play.game.start('plus-10', 'pick');
    for (let i = 0; i < 8; i += 1) {
      right(play);
      if (leave && i === 7) play.game.leave();
      play.arrive();
    }
  };
  round(false);
  // Home at once after the last answer of the round with the break.
  round(true);
  assert.deepEqual(ends(), [null]);
  round(false);
  assert.deepEqual(ends(), [null, 'break']);
  round(false);
  assert.deepEqual(ends(), [null, 'break', null]);
});

test('a sum solved with the question button is kept as such, and costs the stamp alone', () => {
  const play = setUp();
  play.game.start('plus-10', 'type');
  for (let i = 0; i < 8; i += 1) {
    if (i === 3) play.game.help();
    right(play);
    play.arrive();
  }
  assert.equal(play.state.save.recent['plus-10'], '111h1111');
  assert.deepEqual(play.state.save.stamps, []);
  const [, card] = play.said.find(([name]) => name === 'ui.end');
  assert.equal(card.first, 8);
});

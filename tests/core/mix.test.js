/** A round of several steps mixed (src/core/steps.js and round.js). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer, LETTERS, outcome, startRound } from '../../src/core/round.js';
import { AREAS, areaOf, keyOf, practiceOf, stepAfter, STEPS, stepsOf } from '../../src/core/steps.js';
import { dice } from '../helpers/fakes.mjs';

const count = (list) => Object.values(list.reduce((sums, id) => ({ ...sums, [id]: (sums[id] ?? 0) + 1 }), {}));

test('a mix is written in the order of the steps, and read back', () => {
  assert.equal(practiceOf(['times-5', 'plus-20', 'nothing', 'times-5']), 'plus-20+times-5');
  assert.deepEqual(stepsOf('plus-20+times-5').map(({ id }) => id), ['plus-20', 'times-5']);
  for (const odd of ['', 'x', 'times-5+plus-20', 'plus-20+', 'plus-20+plus-20', null, 7]) assert.deepEqual(stepsOf(odd), []);
  assert.equal(areaOf('plus-20+times-5'), 'town');
  assert.equal(areaOf('plus-10+minus-1000'), 'city');
  assert.equal(stepAfter('plus-20+times-5'), null);
});

test('every area has a ready-made mix of its own steps', () => {
  for (const { id, mix } of AREAS) {
    const steps = stepsOf(mix);
    assert.ok(steps.length > 1 && steps.every(({ area }) => area === id), id);
  }
});

test('every pair, and all steps together: eight different sums, shared evenly, never three of a step in a row', () => {
  const mixes = STEPS.flatMap(({ id }, i) => STEPS.slice(i + 1).map((other) => [id, other.id]));
  mixes.push(STEPS.slice(0, 3).map(({ id }) => id), STEPS.map(({ id }) => id));
  for (const [n, ids] of mixes.entries()) {
    const { letters } = startRound(practiceOf(ids), { way: 'pick', dice: dice(n + 1) });
    const steps = letters.map(({ step }) => step);
    assert.equal(new Set(letters.map(({ sum }) => keyOf(sum))).size, LETTERS);
    assert.ok(steps.every((id) => ids.includes(id)));
    const shares = count(steps);
    assert.equal(shares.length, Math.min(ids.length, LETTERS));
    assert.ok(Math.max(...shares) - Math.min(...shares) <= 1, `${ids} ${shares}`);
    assert.ok(!steps.some((id, i) => i > 1 && id === steps[i - 1] && id === steps[i - 2]), `${steps}`);
  }
});

test('a mistake in a mix is kept with its own step, and sums kept there come back in a mix', () => {
  const roll = dice(4);
  const kept = { 'plus-20': ['plus 8 6', 'plus 9 5', 'plus 7 7'], 'times-5': ['times 7 5'], 'minus-10': ['minus 9 4'] };
  let round = startRound('plus-20+times-5', { way: 'type', dice: roll, kept });
  const asked = round.letters.map(({ sum }) => keyOf(sum));
  for (const key of ['plus 8 6', 'plus 9 5', 'times 7 5']) assert.ok(asked.includes(key), key);
  assert.equal(round.kept['minus-10'], undefined);
  const { sum, step } = round.letters[0];
  const other = step === 'plus-20' ? 'times-5' : 'plus-20';
  round = answer(round, sum.answer + 1, roll).round;
  assert.equal(round.kept[step].at(-1), keyOf(sum));
  assert.deepEqual(round.kept[other], kept[other]);
  assert.equal(round.letters.at(-1).step, step);
});

test('a mix gives no stamp: eight mixed sums say too little about one step', () => {
  const roll = dice(2);
  let round = startRound('plus-20+times-5', { way: 'type', dice: roll });
  while (!round.over) round = answer(round, round.letters[round.at].sum.answer, roll).round;
  assert.deepEqual(outcome(round), { first: 8, of: 8, stamp: false, ready: true });
});

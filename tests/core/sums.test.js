/** The sums, the three answers, the pictures, the tips and the round (src/core/). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { choices } from '../../src/core/choices.js';
import { hint } from '../../src/core/hint.js';
import { picture } from '../../src/core/picture.js';
import { answer, LETTERS, MOST_BACK, MOST_KEPT, outcome, startRound } from '../../src/core/round.js';
import { AREAS, keyOf, STEPS, sumOf } from '../../src/core/steps.js';
import { setLocale, t } from '../../src/i18n/index.js';
import { SIGNS, stepName, sumText } from '../../src/i18n/sums.js';
import messages from '../../src/i18n/sums-messages.js';
import { dice } from '../helpers/fakes.mjs';

const each = (run) => {
  for (const step of STEPS) {
    const roll = dice(7);
    for (let i = 0; i < 3000; i++) run(step.sum(roll), step, roll);
  }
};
const RIGHT = { plus: (a, b) => a + b, minus: (a, b) => a - b, times: (a, b) => a * b, divide: (a, b) => a / b, rest: (a, b) => a % b };

test('every sum is right and stays within its step', () =>
  each((sum, step) => {
    assert.equal(sum.answer, RIGHT[sum.op](sum.a, sum.b));
    assert.ok(Number.isInteger(sum.answer) && sum.answer >= 0);
    assert.ok(Math.max(sum.a, sum.b, sum.answer) <= step.most, `${step.id} ${keyOf(sum)}`);
    assert.ok(step.most <= AREAS.find((area) => area.id === step.area).most);
    if (sum.op === 'rest') assert.equal(sum.whole * sum.b + sum.answer, sum.a);
    assert.deepEqual(sumOf(keyOf(sum)), sum);
  }));

test('a save with something else in it gives no sum', () => {
  for (const key of ['', 'plus', 'minus 3 5', 'divide 7 2', 'divide 7 0', 'rest 7 0', 'times 2 2; x', 'power 2 2']) assert.equal(sumOf(key), null);
});

test('three different answers, one of them right', () =>
  each((sum, step, roll) => {
    const three = choices(sum, roll);
    assert.equal(new Set(three).size, 3);
    assert.ok(three.includes(sum.answer) && three.every((n) => Number.isInteger(n) && n >= 0));
    assert.deepEqual(
      three,
      [...three].sort((x, y) => x - y),
    );
  }));

test('the place says nothing about the answer', () => {
  for (const step of STEPS) {
    const roll = dice(11);
    const at = [0, 0, 0];
    for (let i = 0; i < 6000; i++) {
      const sum = step.sum(roll);
      at[choices(sum, roll).indexOf(sum.answer)]++;
    }
    // Under an answer of 0 or 1 there is too little, so minus up to 10 leans to the left.
    const least = step.id === 'minus-10' ? 0.15 : 0.24;
    for (const n of at) assert.ok(n / 6000 > least && n / 6000 < 0.5, `${step.id} ${at}`);
  }
});

test('the picture holds as many as the sum says', () =>
  each((sum) => {
    const p = picture(sum);
    if (p.kind === 'line') {
      assert.equal(p.jumps[0].from, sum.a);
      assert.equal(p.jumps.at(-1).to, sum.answer);
      assert.ok(p.jumps.length <= 3);
      p.jumps.forEach((jump, i) => {
        assert.notEqual(jump.from, jump.to);
        if (i) assert.equal(jump.from, p.jumps[i - 1].to);
      });
      return;
    }
    const count = (look) => p.things.filter((thing) => !look || thing.look === look).reduce((n, thing) => n + { one: 1, ten: 10, hundred: 100 }[thing.size], 0);
    if (sum.op === 'minus') {
      assert.equal(count('first'), sum.answer);
      assert.equal(count('gone'), sum.b);
    } else assert.equal(count(), { plus: sum.answer, times: sum.answer, divide: sum.a, rest: sum.a }[sum.op]);
    if (sum.op === 'rest') assert.equal(count('left'), sum.answer);
    // Nothing lies on anything else.
    assert.equal(new Set(p.things.map((thing) => `${thing.x} ${thing.y}`)).size, p.things.length);
  }));

test('every sum has a tip, in every language that has texts', () => {
  const named = Object.keys(messages);
  each((sum) => {
    const { key, vars } = hint(sum);
    for (const lang of named) {
      setLocale(lang);
      const text = t(`sums.${key}`, vars);
      assert.ok(text !== `sums.${key}` && !/undefined|\{/.test(text), `${lang} ${key} ${text}`);
      assert.ok(sumText(sum).endsWith(sum.op === 'rest' ? t('sums.sum.rest') : '='));
    }
  });
});

test('every language has the same texts, signs of its own, and a name for every step', () => {
  const keys = (tree, at = '') => Object.entries(tree).flatMap(([k, v]) => (typeof v === 'string' ? [at + k] : keys(v, `${at}${k}.`))).sort();
  for (const lang of Object.keys(messages)) {
    assert.deepEqual(keys(messages[lang]), keys(messages.en), lang);
    assert.ok(SIGNS[lang], lang);
    setLocale(lang);
    for (const step of STEPS) assert.ok(!stepName(step.id).startsWith('sums.'), `${lang} ${step.id}`);
  }
});

const play = (round, roll, wrongAt = () => 0) => {
  const asked = [];
  for (let n = 0; !round.over; n++) {
    assert.ok(n < 40, 'a round ends');
    const { sum } = round.letters[round.at];
    asked.push(keyOf(sum));
    for (let w = 0; w < wrongAt(n); w++) {
      const out = answer(round, sum.answer + 1 + w, roll);
      assert.equal(out.what, w === 0 ? 'hint' : 'told');
      assert.equal(out.round.at, round.at, 'nobody is sent on without the answer');
      round = out.round;
    }
    const out = answer(round, sum.answer, roll);
    assert.equal(out.what, 'right');
    round = out.round;
  }
  return { round, asked };
};

test('eight different sums, and a round without mistakes', () => {
  for (const step of STEPS)
    for (const way of ['pick', 'type']) {
      const roll = dice(5);
      const { round, asked } = play(startRound(step.id, { way, dice: roll }), roll);
      assert.equal(new Set(asked).size, LETTERS);
      assert.deepEqual(outcome(round), { first: 8, of: 8, stamp: way === 'type', ready: true });
      assert.deepEqual(round.kept, { [step.id]: [] });
    }
});

test('a sum that went wrong comes back once at the end, three at most', () => {
  const roll = dice(9);
  const one = play(startRound('plus-20', { way: 'pick', dice: roll }), roll, (n) => (n === 2 ? 2 : 0));
  assert.equal(one.asked.length, 9);
  assert.equal(one.asked[8], one.asked[2]);
  assert.equal(outcome(one.round).first, 7);
  assert.deepEqual(one.round.kept, { 'plus-20': [one.asked[2]] });
  const all = play(startRound('times-all', { way: 'type', dice: roll }), roll, () => 1);
  assert.equal(all.asked.length, LETTERS + MOST_BACK);
  assert.equal(outcome(all.round).first, 0);
});

test('what went wrong before is asked again, and goes when it is right at once', () => {
  const roll = dice(3);
  const kept = ['times 7 8', 'times 6 7', 'times 9 6', 'times 4 8'];
  const { round, asked } = play(startRound('times-all', { way: 'type', dice: roll, kept: { 'times-all': kept } }), roll);
  for (const key of kept.slice(0, 3)) assert.ok(asked.includes(key));
  assert.ok(round.kept['times-all'].every((key) => key === 'times 4 8'));
  let long = startRound('times-all', { way: 'type', dice: roll, kept: { 'times-all': Array.from({ length: MOST_KEPT }, (_, i) => `times ${i + 1} 3`) } });
  long = answer(long, -1, roll).round;
  assert.equal(long.kept['times-all'].length, MOST_KEPT);
});

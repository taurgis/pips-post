/**
 * The help after a mistake (hint.js, picture.js) worked out again from the sum alone: every number that a tip
 * says is right for that very sum, and says the same as the picture beside it.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hint } from '../../src/core/hint.js';
import { picture } from '../../src/core/picture.js';
import { keyOf, STEPS, sumOf } from '../../src/core/steps.js';
import { setLocale } from '../../src/i18n/index.js';
import { tipSpoken, tipText } from '../../src/i18n/sums.js';
import messages from '../../src/i18n/sums-messages.js';
import { dice } from '../helpers/fakes.mjs';

/** Nearly every sum there is, each once. */
const sums = new Map();
for (const step of STEPS) {
  const roll = dice(29);
  for (let i = 0; i < 6000; i++) {
    const sum = step.sum(roll);
    sums.set(keyOf(sum), sum);
  }
}

const count = (p, look) => p.things.filter((thing) => thing.look === look).length;
/** The number of things on each row, those left over not counted. */
const rows = (p) => {
  const on = new Map();
  for (const { y, look } of p.things) if (look !== 'left') on.set(y, (on.get(y) ?? 0) + 1);
  return [...on.values()];
};
const blocks = (p) => ['hundred', 'ten'].map((size) => p.things.filter((thing) => thing.size === size).length);
const byLine = (p) => p.jumps.map((jump) => Math.abs(jump.to - jump.from));

/** For each tip: whether it is true of the sum, `v` its numbers and `p` the picture. No tip is left out. */
const TRUE = {
  countOn: ({ a, b, answer }, v, p) => v.a === a && v.b === b && a + b === answer && count(p, 'first') === a && count(p, 'second') === b,
  takeAway: ({ a, b, answer }, v, p) => v.a === a && v.b === b && count(p, 'first') === answer && count(p, 'gone') === b,
  makeTen: ({ a, b, answer }, v) => v.a === a && a + v.more === 10 && 10 + v.then === answer && v.more + v.then === b,
  backToTen: ({ a, b, answer }, v) => a - v.less === 10 && 10 - v.then === answer && v.less + v.then === b,
  countTo: ({ a, b, answer }, v, p) => v.a === a && v.b === b && count(p, 'first') === a && count(p, 'gone') === answer,
  firstToTen: ({ a, b, answer }, v, p) => a + v.more === 10 && v.b === b && b > 10 && count(p, 'gone') === answer,
  jumpOn: ({ a, b, answer }, v, p) => v.a === a && v.b === b && a + b === answer && byLine(p).join() === String(b),
  jumpBack: ({ a, b, answer }, v, p) => v.a === a && v.b === b && a - b === answer && byLine(p).join() === String(b),
  onByTen: ({ a, answer }, v, p) => v.stop % 10 === 0 && a + v.first === v.stop && v.stop + v.then === answer && byLine(p).join() === `${v.first},${v.then}`,
  backByTen: ({ a, answer }, v, p) => v.stop % 10 === 0 && a - v.first === v.stop && v.stop - v.then === answer && byLine(p).join() === `${v.first},${v.then}`,
  tensFirst: ({ b }, v, p) => v.b === b && v.big + v.small === b && v.big % 10 === 0 && v.small < 10 && byLine(p)[0] === v.big,
  hundredsFirst: ({ b }, v, p) => v.b === b && v.big + v.small === b && v.big % 100 === 0 && v.small < 100 && v.small % 10 === 0 && byLine(p)[0] === v.big,
  rows: ({ a, b }, v, p) => v.a === a && v.b === b && a > 1 && rows(p).length === a && rows(p).every((n) => n === b),
  oneRow: ({ a, b }, v, p) => a === 1 && v.b === b && rows(p).join() === String(b),
  oneTen: ({ a, b }, v, p) => a === 1 && b === 10 && blocks(p).join() === '0,1',
  tens: ({ a, b }, v, p) => a > 1 && b === 10 && v.a === a && blocks(p).join() === `0,${a}`,
  hundreds: ({ a, b }, v, p) => a > 1 && b === 100 && v.a === a && blocks(p).join() === `${a},0`,
  tensGrow: ({ a, b }, v, p) => b === 10 && a % 10 === 0 && blocks(p).join() === `${a / 10},0`,
  allGrow: ({ a, b }, v, p) => b === 10 && a > 10 && a % 10 > 0 && blocks(p).join() === `${Math.floor(a / 10)},${a % 10}`,
  tensIn: ({ a, b, answer }, v, p) => b === 10 && v.a === a && blocks(p)[0] * 10 + blocks(p)[1] === answer,
  hundredsIn: ({ a, b, answer }, v, p) => b === 100 && v.a === a && blocks(p).join() === `${answer},0`,
  noRows: ({ op, a, b, answer }, v, p) => op === 'times' && a === 0 && answer === 0 && v.b === b && p.things.length === b && count(p, 'gone') === b,
  noneIn: ({ op, a, b, answer }, v, p) => op === 'divide' && a === 0 && answer === 0 && v.b === b && p.things.length === b && count(p, 'gone') === b,
  rowsIn: ({ a, b, answer }, v, p) => v.a === a && v.b === b && rows(p).length === answer && rows(p).every((n) => n === b),
  left: ({ op, a, b, answer, whole, left }, v, p) => {
    const [times, over] = op === 'rest' ? [whole, answer] : [answer, left];
    return v.a === a && v.b === b && rows(p).length === times && rows(p).every((n) => n === b) && count(p, 'left') === over && times * b + over === a;
  },
};

test('every tip is true of its own sum and says what the picture shows', () => {
  const seen = new Set();
  for (const sum of sums.values()) {
    const { key, vars } = hint(sum);
    const name = key.replace('hint.', '');
    seen.add(name);
    assert.ok(TRUE[name]?.(sum, vars, picture(sum)), `${keyOf(sum)}: ${name} ${JSON.stringify(vars)}`);
  }
  assert.deepEqual([...seen].sort(), Object.keys(messages.en.hint).sort(), 'every tip is used, and every one was checked');
});

test('a line stops at the ten in between, never at another number', () => {
  for (const sum of sums.values()) {
    const p = picture(sum);
    if (p.kind !== 'line' || p.jumps.length < 2) continue;
    const unit = sum.a % 10 === 0 && sum.b % 10 === 0 ? 100 : 10;
    const [last, before] = [p.jumps.at(-1), p.jumps.at(-2)];
    // The large part first keeps the ones of the first number (47, 67); a stop after that is a whole ten.
    const large = Math.abs(before.to - before.from) % unit === 0 && before.from === sum.a;
    assert.ok(large || last.from % unit === 0, keyOf(sum));
  }
});

test('in every language a tip names the same numbers, and never "1 tens"', () => {
  const holes = (text) => [...new Set(text.match(/\{(?!times)\w+\}/g) ?? [])].sort().join();
  for (const [lang, { hint: tips }] of Object.entries(messages)) {
    for (const key of Object.keys(messages.en.hint)) assert.equal(holes(tips[key]), holes(messages.en.hint[key]), `${lang} ${key}`);
    setLocale(lang);
    for (const sum of sums.values()) {
      const tip = hint(sum);
      for (const text of [tipText(tip), tipSpoken(tip)]) assert.doesNotMatch(text, /\b1 (tens|hundreds|rows|tientallen|honderdtallen|rijen)\b|\b0\b/, text);
    }
  }
});

test('the tips as a child in Flanders reads them', () => {
  setLocale('nl');
  const tip = (key) => tipText(hint(sumOf(key)));
  assert.equal(tip('plus 8 6'), 'Maak eerst 10: 8 en nog 2. Dan nog 4 erbij.');
  assert.equal(tip('minus 13 7'), 'Ga eerst terug naar 10: dat is 3 eraf. Dan nog 4 eraf.');
  assert.equal(tip('plus 29 7'), 'Spring eerst naar 30: dat is 1. Dan nog 6 erbij.');
  assert.equal(tip('minus 610 60'), 'Spring eerst terug naar 600: dat is 10 eraf. Dan nog 50 eraf.');
  assert.equal(tip('plus 47 28'), '28 is 20 en 8. Eerst de tientallen, dan de eenheden.');
  assert.equal(tip('minus 640 150'), '150 is 100 en 50. Eerst de honderdtallen, dan de tientallen.');
  assert.equal(tip('plus 710 200'), 'Begin bij 710 en spring 200 verder.');
  assert.equal(tip('times 1 10'), 'Dat is 1 tiental.');
  assert.equal(tip('times 23 10'), 'Elk tiental wordt een honderdtal, elke eenheid een tiental.');
});

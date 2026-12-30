/** What a voice reads of a sum: words and never signs, and never the answer before it is given. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../../src/core/steps.js';
import { hint } from '../../src/core/hint.js';
import { setLocale } from '../../src/i18n/index.js';
import { SIGNS, sumSpoken, tipSpoken, toldSpoken } from '../../src/i18n/sums.js';

// A colon is a sign only with a space before it: "10 first:" is a pause, and a voice takes it so. A "?"
// that stands alone is the open place of a sum.
const SIGN = new RegExp(`[${[...new Set(Object.values(SIGNS).flatMap(Object.values))].join('').replace(':', '')}={}]|\\s:|(^|\\s)\\?`);

function sumsOf(step) {
  let seed = 5;
  const dice = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 200 }, () => step.sum(dice));
}

for (const locale of ['en', 'nl']) {
  test(`${locale}: the sum, the tip and the answer that is given away are read in words`, () => {
    setLocale(locale);
    for (const step of STEPS) {
      for (const sum of sumsOf(step)) {
        for (const said of [sumSpoken(sum), toldSpoken(sum), tipSpoken(hint(sum))]) {
          assert.doesNotMatch(said, SIGN, `${step.id}: ${said}`);
          assert.doesNotMatch(said, /sums\./, `${step.id}: a sentence is missing`);
        }
      }
    }
  });
}

test('the answer is not read before it is given', () => {
  setLocale('en');
  assert.equal(sumSpoken({ op: 'times', a: 7, b: 8, answer: 56 }), '7 times 8');
  assert.equal(sumSpoken({ op: 'rest', a: 17, b: 5, whole: 3, answer: 2 }), '17 divided by 5 is 3. How many are left over?');
  assert.equal(toldSpoken({ op: 'times', a: 7, b: 8, answer: 56 }), '7 times 8 is 56. You can fill it in.');
  assert.equal(sumSpoken({ op: 'fill', a: 7, b: 10, answer: 3 }), '7 plus how many is 10?');
  assert.equal(toldSpoken({ op: 'fill', a: 7, b: 10, answer: 3 }), '7 plus 3 is 10. You can fill it in.');
  assert.equal(sumSpoken({ op: 'whole', a: 17, b: 5, answer: 3, left: 2 }), '17 divided by 5 is how many, with 2 left over?');
  assert.equal(toldSpoken({ op: 'whole', a: 17, b: 5, answer: 3, left: 2 }), '17 divided by 5 is 3, and 2 left over. You can fill it in.');
  setLocale('nl');
  assert.equal(toldSpoken({ op: 'rest', a: 17, b: 5, whole: 3, answer: 2 }), '17 gedeeld door 5 is 3, rest 2. Vul het maar in.');
});

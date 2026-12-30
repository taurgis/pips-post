/** The drawing of a sum: every thing of the picture is drawn, and nothing but our own numbers goes into it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { picture } from '../../src/core/picture.js';
import { STEPS } from '../../src/core/steps.js';
import { drawPicture } from '../../src/ui/play/picture.js';
import { dice } from '../helpers/fakes.mjs';

test('every sum of every step gives a whole drawing', () => {
  const roll = dice(3);
  for (const step of STEPS) {
    for (let i = 0; i < 200; i += 1) {
      const drawn = drawPicture(picture(step.sum(roll)));
      assert.match(drawn, /^<svg(?: class="is-high")? viewBox="[-\d. ]+" aria-hidden="true">.+<\/svg>$/s);
      assert.doesNotMatch(drawn, /NaN|undefined|Infinity/);
    }
  }
});

test('what is taken away is a dashed ring, what is left over a diamond', () => {
  const minus = drawPicture(picture({ op: 'minus', a: 8, b: 3, answer: 5 }));
  assert.equal(minus.match(/stroke-dasharray/g).length, 3);
  const rest = drawPicture(picture({ op: 'rest', a: 17, b: 5, answer: 2, whole: 3 }));
  assert.equal(rest.match(/<path/g).length, 2);
  const whole = drawPicture(picture({ op: 'whole', a: 17, b: 5, answer: 3, left: 2 }));
  assert.equal(whole, rest);
  const fill = drawPicture(picture({ op: 'fill', a: 7, b: 10, answer: 3 }));
  assert.equal(fill.match(/stroke-dasharray/g).length, 3);
});

test('on the line the answer is a question mark', () => {
  const line = drawPicture(picture({ op: 'plus', a: 47, b: 28, answer: 75 }));
  assert.ok(line.includes('>?<') && !line.includes('>75<'));
});

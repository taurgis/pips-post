/** The screen to choose a step: an example sum for every step, and every step in exactly one area. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, STEPS } from '../../src/core/steps.js';
import { setLocale } from '../../src/i18n/index.js';
import { SIGNS } from '../../src/i18n/sums.js';
import { exampleOf } from '../../src/ui/choose/examples.js';

test('every step has an example sum with a sign of its language, and an equals sign only where the open place is elsewhere', () => {
  for (const lang of ['en', 'nl']) {
    setLocale(lang);
    const signs = Object.values(SIGNS[lang]);
    for (const step of STEPS) {
      const text = exampleOf(step.id);
      assert.ok(signs.some((sign) => text.includes(sign)), `${lang} ${step.id}: ${text}`);
      // Only where the open place is not at the end, the whole sum stands there.
      assert.equal(text.includes('='), step.id.startsWith('fill-'), `${lang} ${step.id}: ${text}`);
    }
  }
});

test('every step appears in exactly one area', () => {
  const seen = AREAS.flatMap((area) => STEPS.filter((step) => step.area === area.id).map((step) => step.id));
  assert.equal(seen.length, STEPS.length);
  assert.equal(new Set(seen).size, STEPS.length);
});

test('the example of an easy step has no bridge, the one of the hard step beside it has', () => {
  setLocale('en');
  const bridged = (id) => {
    const text = exampleOf(id);
    const [a, b] = text.match(/\d+/g).map(Number);
    const unit = id.includes('1000') ? 10 : 1;
    const [x, y] = [(a / unit) % 10, (b / unit) % 10];
    return text.includes('+') ? x + y > 9 : x < y;
  };
  for (const { id } of STEPS.filter((step) => step.id.endsWith('-easy'))) {
    assert.equal(bridged(id), false, id);
    assert.equal(bridged(id.replace('-easy', '')), true, id);
  }
});

/** The screen to choose a step: an example sum for every step, and every step in exactly one area. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, STEPS } from '../../src/core/steps.js';
import { setLocale } from '../../src/i18n/index.js';
import { SIGNS } from '../../src/i18n/sums.js';
import { exampleOf } from '../../src/ui/choose/examples.js';

test('every step has an example sum with a sign of its language, and no equals sign', () => {
  for (const lang of ['en', 'nl']) {
    setLocale(lang);
    const signs = Object.values(SIGNS[lang]);
    for (const step of STEPS) {
      const text = exampleOf(step.id);
      assert.ok(signs.some((sign) => text.includes(sign)), `${lang} ${step.id}: ${text}`);
      assert.ok(!text.includes('='), `${lang} ${step.id}: ${text}`);
    }
  }
});

test('every step appears in exactly one area', () => {
  const seen = AREAS.flatMap((area) => STEPS.filter((step) => step.area === area.id).map((step) => step.id));
  assert.equal(seen.length, STEPS.length);
  assert.equal(new Set(seen).size, STEPS.length);
});

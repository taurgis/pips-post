/** Every sound has a plan that can be played, and none is loud or long. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createEffects, planLength } from 'pips-engine/audio/effects.js';
import { SOUNDS } from '../../src/audio/effects.js';
import { THEMES, themeForScene } from '../../src/audio/themes.js';
import { dice } from '../helpers/fakes.mjs';

test('every sound can be planned in every theme', () => {
  const { effectPlan } = createEffects(SOUNDS);
  for (const theme of Object.values(THEMES)) {
    for (const name of Object.keys(SOUNDS)) {
      const plan = effectPlan(name, theme, dice(4));
      assert.ok(plan.length > 0, name);
      for (const step of plan) assert.ok((step.vel ?? step.peak) <= 0.55, name);
      assert.ok(planLength(plan) < 4, `${name} ${planLength(plan)}`);
    }
  }
});

test('each scene has a theme', () => {
  assert.deepEqual(['menu', 'village', 'town', 'city'].map(themeForScene), ['menu', 'village', 'town', 'street']);
  assert.equal(themeForScene('toString'), 'menu');
});

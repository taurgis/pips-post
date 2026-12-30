/** Music, effects and Pip each have their turn. */
import { createEffects } from 'pips-engine/audio/effects.js';
import { turnRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';
import { SOUNDS } from '../../src/audio/effects.js';
import { THEMES } from '../../src/audio/themes.js';

turnRules({
  effectPlan: createEffects(SOUNDS).effectPlan,
  createAudio, themes: THEMES, effects: ['right', 'done', 'stamp'], quiet: ['letter'],
  lines: { short: 'Zes huizen verder.', long: 'Hallo daar, kijk eens goed hoeveel brieven er nog in de tas zitten!', read: 'Acht plus zes.' },
  after: 'done',
});

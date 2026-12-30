/** The built instruments: the same everywhere, small enough, and never in the way of a tap. */
import { instrumentRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';
import { THEMES } from '../../src/audio/themes.js';

instrumentRules({ themes: THEMES, createAudio, moving: [['button'], ['letter'], ['key']] });

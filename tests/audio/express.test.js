/** The music says where the child is: the themes keep their own colour. */
import { expressRules } from 'pips-engine/testing/sound-rules.js';
import { THEMES } from '../../src/audio/themes.js';

expressRules({ themes: THEMES });

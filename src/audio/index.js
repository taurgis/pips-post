/** @file Everything you hear, made by code (`createSound` of pips-engine). Silent until the first tap, and while muted. */

import { createSound } from 'pips-engine/audio/sound.js';
import { SOUNDS } from './effects.js';
import { THEMES, themeForScene } from './themes.js';

/** Where the volume sliders start. */
const VOLUMES = { master: 1, music: 1, sfx: 0.8 };

/** @param {Object} [env] stand-ins for a test */
export const createAudio = (env = {}) => createSound({ themes: THEMES, themeForScene, sounds: SOUNDS, volumes: VOLUMES, env });

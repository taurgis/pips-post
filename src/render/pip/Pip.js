/** @file Pip is the fox of pips-engine. He walks with his own steps (`travel`), the same at any picture rate (`steady`). */

import { createPip as createFox } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';

export const createPip = (options = {}) => createFox({ steady: true, travel: TRAVEL, ...options });

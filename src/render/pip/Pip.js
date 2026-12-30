/** @file Pip is the fox of pips-engine. He walks with his own steps (`travel`), the same at any picture rate (`steady`), and posts letters. */

import { createPip as createFox } from 'pips-engine/fox/Pip.js';
import { travelWith } from 'pips-engine/fox/travel-moves.js';
import { postingSheet } from './posting.js';

const TRAVEL = travelWith({ post: postingSheet });

export const createPip = (options = {}) => createFox({ steady: true, travel: TRAVEL, ...options });

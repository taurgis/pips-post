/** @file Which look each area has. The City keeps the Village's until its own has been approved. */

import { town } from './town.js';
import { village } from './village.js';

export const PLACE_OF = { village, town, city: village };

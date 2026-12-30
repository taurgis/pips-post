/** @file Which look each area has. The Town and the City keep the Village's until their own has been approved. */

import { village } from './village.js';

export const PLACE_OF = { village, town: village, city: village };

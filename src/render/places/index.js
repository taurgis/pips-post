/** @file Which look each area has. */

import { city } from './city.js';
import { town } from './town.js';
import { village } from './village.js';
import { christmas } from './villages/christmas.js';
import { farm } from './villages/farm.js';
import { ghostVillage } from './villages/ghost.js';

export const PLACE_OF = { village, town, city };

/** The Village has more than one look. */
export const VILLAGES = { meadow: village, ghost: ghostVillage, farm, christmas };

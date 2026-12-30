/** @file Which look each area has. */

import { city } from './city.js';
import { town } from './town.js';
import { village } from './village.js';
import { beach } from './villages/beach.js';
import { castle } from './villages/castle.js';
import { christmas } from './villages/christmas.js';
import { circus } from './villages/circus.js';
import { desert } from './villages/desert.js';
import { farm } from './villages/farm.js';
import { ghostVillage } from './villages/ghost.js';
import { igloos } from './villages/igloos.js';
import { lanterns } from './villages/lanterns.js';
import { moon } from './villages/moon.js';
import { mountains } from './villages/mountains.js';
import { mushrooms } from './villages/mushrooms.js';
import { pirates } from './villages/pirates.js';
import { sweets } from './villages/sweets.js';
import { treehuts } from './villages/treehuts.js';

export const PLACE_OF = { village, town, city };

/** The Village has more than one look. */
export const VILLAGES = {
  meadow: village, ghost: ghostVillage, farm, christmas, beach, mountains, igloos, desert,
  treehuts, mushrooms, sweets, castle, pirates, moon, circus, lanterns,
};

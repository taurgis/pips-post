/** @file Which look each area has. */

import { city } from './city.js';
import { town } from './town.js';
import { TOWN_LOOKS } from './town-looks.js';
import { CITY_LOOKS } from './city-looks.js';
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

/** The Town along its canal and in its other looks. */
export const TOWNS = { canal: town, ...TOWN_LOOKS };

/** The City with its tram and in its other looks. */
export const CITIES = { tram: city, ...CITY_LOOKS };

/** The looks of each area. */
export const LOOKS = { village: VILLAGES, town: TOWNS, city: CITIES };

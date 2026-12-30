/**
 * @file The shapes a village street can have: where its three houses stand and how its path runs. A shape
 * says nothing about the village, so every village can have every shape.
 */

import { LAYOUTS } from './layouts.js';
import { kept, WAYS } from './ways.js';

/** @typedef {{ spots: import('./layouts.js').Spot[], way: import('./ways.js').Way }} Shape */

/** @type {Record<string, Shape>} */
export const SHAPES = {
  row: { spots: LAYOUTS.row, way: WAYS.straight },
  square: { spots: LAYOUTS.square, way: WAYS.square },
  bend: { spots: LAYOUTS.bay, way: WAYS.bay },
  winding: { spots: LAYOUTS.humps, way: WAYS.waves },
  slant: { spots: LAYOUTS.away, way: WAYS.away },
  slope: { spots: LAYOUTS.up, way: WAYS.up },
  hill: { spots: LAYOUTS.knoll, way: WAYS.round },
  zigzag: { spots: LAYOUTS.down, way: WAYS.zigzag },
};

/**
 * The same shapes in the Town and the City. Their houses stand against each other, so none is turned, and
 * no way goes further forward than where the water or the road begins.
 * @type {Record<string, Shape>}
 */
export const BLOCKS = Object.fromEntries(Object.entries(SHAPES).map(([name, { spots, way }]) => [name, {
  // With no turn to see, a house that stands back stands twice as far back.
  spots: spots.map((spot) => ({ y: spot.y, z: spot.z < 0 ? spot.z * 2 : spot.z, turn: 0 })),
  // The straight way and the square are never too wide; they stay themselves, so that a ground knows them.
  way: name === 'square' || name === 'row' ? way : kept(way, 3.25),
}]));

/** The shapes of each area. */
export const STREETS = { village: SHAPES, town: BLOCKS, city: BLOCKS };

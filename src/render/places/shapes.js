/**
 * @file The shapes a village street can have: where its three houses stand and how its path runs. A shape
 * says nothing about the village, so every village can have every shape.
 */

import { LAYOUTS } from './layouts.js';
import { WAYS } from './ways.js';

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

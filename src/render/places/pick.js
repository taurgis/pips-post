/** @file Which look and which shape of street a new round gets: never the same look twice in a row, nor the same shape. */

import { VILLAGES } from './index.js';
import { SHAPES } from './shapes.js';

/**
 * @param {{ village: string, shape: string }} last what the round before of this area had
 * @param {() => number} dice from 0 up to 1
 * @param {object} [looks] those of the area, by name: its `village` is one of them
 */
export function pickLook(last, dice, looks = VILLAGES) {
  const other = (all, not) => {
    const rest = Object.keys(all).filter((name) => name !== not);
    return rest[Math.floor(dice() * rest.length)];
  };
  return { village: other(looks, last.village), shape: other(SHAPES, last.shape) };
}

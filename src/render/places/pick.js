/** @file Which village and which shape a new round gets: never the same village twice in a row, nor the same shape. */

import { VILLAGES } from './index.js';
import { SHAPES } from './shapes.js';

/**
 * @param {{ village: string, shape: string }} last what the round before had
 * @param {() => number} dice from 0 up to 1
 */
export function pickLook(last, dice) {
  const other = (all, not) => {
    const rest = Object.keys(all).filter((name) => name !== not);
    return rest[Math.floor(dice() * rest.length)];
  };
  return { village: other(VILLAGES, last.village), shape: other(SHAPES, last.shape) };
}

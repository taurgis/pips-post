/**
 * @file What a house does when a child taps it: in every village, the Town and the City its own move, its own
 * little things that fly up, and lights that go on. `lights` are where its windows and lamps are:
 * `[x, y, front, wide, high]`, or `[x, y, front, radius]` for a round one.
 */

import { city } from './city.js';
import { VILLAGES } from './index.js';
import { town } from './town.js';

/**
 * @typedef {Object} Tap
 * @property {string} move one of `MOVES` in scene/tap.js
 * @property {string} bits the shape of what flies up, one of `BITS` in scene/tap-fx.js
 * @property {string[]} colours of what flies up
 * @property {number} [pull] how hard it falls; under 0 it rises
 * @property {(kind: number) => number[][]} lights where the lit windows and lamps of one kind of house are
 */

const at = (...lights) => () => lights;

/** The windows of the City: two on the first floor, six above, and the shop or the window of a home. */
const cityLights = (kind) => [
  ...[-0.86, 0.86].map((x) => [x, 1.7, 0.66, 0.26, 0.46]),
  ...[2.38, 2.9].flatMap((y) => [-0.74, 0, 0.74].map((x) => [x, y, 0.66, 0.3, 0.28])),
  kind === 1 || kind === 4 ? [0.36, 0.52, 0.66, 0.9, 0.58] : [0.3, 0.6, 0.66, 0.5, 0.46],
];

/** @type {Record<string, Tap>} */
export const TAPS = {
  meadow: { move: 'hop', bits: 'flower', colours: ['#ff8fc0', '#ffd23a', '#ffffff'], lights: at([0.38, 0.62, 0.64, 0.36, 0.28]) },
  ghost: { move: 'shiver', bits: 'ghost', colours: ['#ffffff', '#e8e2ff'], pull: -1.5, lights: at([0.34, 0.66, 0.67, 0.2], [-0.27, 0.42, 0.71, 0.07]) },
  farm: { move: 'jelly', bits: 'leaf', colours: ['#ffffff', '#c98a4b', '#ffd88a'], lights: at([0.38, 0.66, 0.68, 0.34, 0.3]) },
  christmas: { move: 'wobble', bits: 'flake', colours: ['#7fc4ff', '#ffffff', '#ffd23a'], pull: 1.5, lights: at([0.38, 0.62, 0.66, 0.38, 0.34]) },
  beach: { move: 'hop', bits: 'ring', colours: ['#ffffff', '#7fd0ff'], pull: -2, lights: at([0.36, 0.66, 0.68, 0.32, 0.28], [-0.4, 0.66, 0.68, 0.09]) },
  mountains: { move: 'jelly', bits: 'round', colours: ['#ffffff', '#dfe4ec'], pull: -2.5, lights: at([0.36, 0.6, 0.66, 0.32, 0.28]) },
  igloos: { move: 'pop', bits: 'flake', colours: ['#ffffff', '#8fd0ff'], pull: 1.5, lights: at([0.34, 0.66, 0.63, 0.15], [-0.4, 0.42, 0.73, 0.22]) },
  desert: { move: 'wobble', bits: 'star', colours: ['#ffd23a', '#ff9a3c'], lights: at([0.36, 0.62, 0.65, 0.24, 0.28]) },
  treehuts: { move: 'sway', bits: 'leaf', colours: ['#5fb552', '#a8d85a', '#e8a23a'], lights: at([0.34, 0.98, 0.55, 0.14]) },
  mushrooms: { move: 'jelly', bits: 'round', colours: ['#fff6e2', '#ff9ac0', '#c9f07a'], pull: -1.5, lights: at([0.32, 0.66, 0.75, 0.13]) },
  sweets: { move: 'hop', bits: 'sprinkle', colours: ['#ffd23a', '#4fb4ff', '#ff6fa0'], lights: at([0.34, 0.64, 0.66, 0.15]) },
  castle: { move: 'pop', bits: 'star', colours: ['#ffd23a', '#6fb8ff'], lights: at([0.34, 0.66, 0.56, 0.16, 0.32]) },
  pirates: { move: 'sway', bits: 'coin', colours: ['#ffd23a', '#ffab00'], lights: at([0.22, 0.76, 0.66, 0.1], [0.6, 0.76, 0.66, 0.1]) },
  moon: { move: 'float', bits: 'star', colours: ['#fff7b0', '#ffffff', '#8fe0ff'], pull: 0, lights: at([0.3, 0.74, 0.74, 0.14]) },
  circus: { move: 'twist', bits: 'square', colours: ['#ff5a5a', '#ffd23a', '#4fb4ff'], lights: at([0.34, 0.66, 0.62, 0.11]) },
  lanterns: { move: 'sway', bits: 'lantern', colours: ['#e23a3a', '#ffb400'], pull: -2, lights: at([0.36, 0.66, 0.65, 0.36, 0.3], [-0.92, 1.04, 0.76, 0.11], [0.92, 1.04, 0.76, 0.11]) },
  town: { move: 'hop', bits: 'heart', colours: ['#ff5a6e', '#ff9ac0'], pull: -0.5, lights: at([0, 2.29, 0.67, 0.22, 0.22], [-0.84, 1.84, 0.67, 0.28, 0.52], [0.84, 1.84, 0.67, 0.28, 0.52], [0.28, 0.62, 0.67, 0.48, 0.44]) },
  city: { move: 'wobble', bits: 'note', colours: ['#ffd23a', '#ff6fa0', '#6fd0ff'], pull: -1, lights: cityLights },
};

const BY_PLACE = new Map([...Object.entries(VILLAGES), ['town', town], ['city', city]].map(([name, place]) => [place, TAPS[name]]));

/** @param {import('./village.js').Place} place */
export const tapOf = (place) => BY_PLACE.get(place);

/**
 * @file What a house does when it was the right one: in every village, the Town and the City three answers of
 * its own, a move and little things that fly up, while its lights go on. A wrong house does the same
 * everywhere (scene/tap.js). `lights` are where its windows and lamps are: `[x, y, front, wide, high]`, or
 * `[x, y, front, radius]` for a round one.
 */

import { CITIES, TOWNS, VILLAGES } from './index.js';

/**
 * @typedef {[move: string, bits: string, colours: string[], pull?: number]} Cheer one answer of a right house:
 *   a move of `MOVES` in scene/tap.js, a shape of `BITS` or of the engine's burst, its colours, and how hard
 *   it falls (under 0 it rises)
 */

/**
 * @typedef {Object} Tap
 * @property {Cheer[]} right three, taken in turns
 * @property {(kind: number) => number[][]} lights where the lit windows and lamps of one kind of house are
 * @property {number} [higher] how much higher the thought over a wrong house hangs: over the tall houses of
 *   the City it would else go under the help card on a phone, when the street has banks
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
  meadow: {
    right: [['hop', 'flower', ['#ff8fc0', '#ffd23a', '#ffffff']], ['bounce', 'butterfly', ['#ff8a3c', '#6fb8ff', '#ffd23a'], -0.8], ['sway', 'heart', ['#ff5a6e', '#ff9ac0'], -0.5]],
    lights: at([0.38, 0.62, 0.64, 0.36, 0.28]),
  },
  ghost: {
    right: [['float', 'ghost', ['#ffffff', '#e8e2ff'], -1.5], ['jelly', 'bat', ['#3a2f55', '#5b4a86'], -1.2], ['pop', 'star', ['#fff2bd', '#ffd23a']]],
    lights: at([0.34, 0.66, 0.67, 0.2], [-0.27, 0.42, 0.71, 0.07]),
  },
  farm: {
    right: [['jelly', 'leaf', ['#ffffff', '#c98a4b', '#ffd88a']], ['hop', 'heart', ['#ff5a6e', '#ff9ac0'], -0.5], ['bounce', 'flower', ['#ffd23a', '#ffffff']]],
    lights: at([0.38, 0.66, 0.68, 0.34, 0.3]),
  },
  christmas: {
    right: [['wobble', 'flake', ['#7fc4ff', '#ffffff', '#ffd23a'], 1.5], ['bounce', 'star', ['#ffd23a', '#e23a3a', '#3fae5a']], ['pop', 'heart', ['#e23a3a', '#ff8a8a'], -0.5]],
    lights: at([0.38, 0.62, 0.66, 0.38, 0.34]),
  },
  beach: {
    right: [['hop', 'ring', ['#ffffff', '#7fd0ff'], -2], ['sway', 'fish', ['#ff8a3c', '#3f8fd0'], -0.5], ['jelly', 'star', ['#ff7a5a', '#ffd23a']]],
    lights: at([0.36, 0.66, 0.68, 0.32, 0.28], [-0.4, 0.66, 0.68, 0.09]),
  },
  mountains: {
    right: [['jelly', 'round', ['#ffffff', '#dfe4ec'], -2.5], ['stretch', 'flake', ['#ffffff', '#8fd0ff'], 1.5], ['hop', 'flower', ['#ffffff', '#f4f0d8', '#6fb8ff']]],
    lights: at([0.36, 0.6, 0.66, 0.32, 0.28]),
  },
  igloos: {
    right: [['pop', 'flake', ['#ffffff', '#8fd0ff'], 1.5], ['jelly', 'heart', ['#5ab4ff', '#a8dcff'], -0.5], ['bounce', 'ring', ['#ffffff', '#8fd0ff'], -1.5]],
    lights: at([0.34, 0.66, 0.63, 0.15], [-0.4, 0.42, 0.73, 0.22]),
  },
  desert: {
    right: [['wobble', 'star', ['#ffd23a', '#ff9a3c']], ['hop', 'drop', ['#3fa8e0', '#8fd8ff']], ['stretch', 'flower', ['#ff5a9a', '#ffd23a']]],
    lights: at([0.36, 0.62, 0.65, 0.24, 0.28]),
  },
  treehuts: {
    right: [['sway', 'leaf', ['#5fb552', '#a8d85a', '#e8a23a']], ['bounce', 'butterfly', ['#ffd23a', '#ff6fa0'], -0.8], ['pop', 'note', ['#ffffff', '#ffd23a', '#ff8a3c'], -1]],
    lights: at([0.34, 0.98, 0.55, 0.14]),
  },
  mushrooms: {
    right: [['jelly', 'round', ['#fff6e2', '#ff9ac0', '#c9f07a'], -1.5], ['stretch', 'butterfly', ['#b48cff', '#6fd0ff'], -0.8], ['pop', 'flower', ['#ff9ac0', '#fff6e2']]],
    lights: at([0.32, 0.66, 0.75, 0.13]),
  },
  sweets: {
    right: [['hop', 'sprinkle', ['#ffd23a', '#4fb4ff', '#ff6fa0']], ['bounce', 'heart', ['#ff5a9a', '#ff9ac0'], -0.5], ['wobble', 'round', ['#ff6fa0', '#8fe08a', '#b48cff']]],
    lights: at([0.34, 0.64, 0.66, 0.15]),
  },
  castle: {
    right: [['pop', 'star', ['#ffd23a', '#6fb8ff']], ['stretch', 'square', ['#e23a3a', '#ffd23a', '#4f7fe0']], ['hop', 'coin', ['#ffd23a', '#ffab00']]],
    lights: at([0.34, 0.66, 0.56, 0.16, 0.32]),
  },
  pirates: {
    right: [['sway', 'coin', ['#ffd23a', '#ffab00']], ['bounce', 'fish', ['#ffffff', '#ff8a3c'], -0.5], ['jelly', 'star', ['#ffd23a', '#e23a3a']]],
    lights: at([0.22, 0.76, 0.66, 0.1], [0.6, 0.76, 0.66, 0.1]),
  },
  moon: {
    right: [['float', 'star', ['#fff7b0', '#ffffff', '#8fe0ff'], 0], ['stretch', 'moon', ['#ffe27a', '#fff7b0'], -0.5], ['pop', 'ring', ['#8fe0ff', '#b48cff'], -1]],
    lights: at([0.3, 0.74, 0.74, 0.14]),
  },
  circus: {
    right: [['bounce', 'square', ['#ff5a5a', '#ffd23a', '#4fb4ff']], ['sway', 'note', ['#ff5a5a', '#4fb4ff'], -1], ['pop', 'star', ['#ffd23a', '#ff6fa0', '#5fd36a']]],
    lights: at([0.34, 0.66, 0.62, 0.11]),
  },
  lanterns: {
    right: [['sway', 'lantern', ['#e23a3a', '#ffb400'], -2], ['bounce', 'flower', ['#ff9ac0', '#ffd8e8']], ['stretch', 'star', ['#ffb400', '#e23a3a']]],
    lights: at([0.36, 0.66, 0.65, 0.36, 0.3], [-0.92, 1.04, 0.76, 0.11], [0.92, 1.04, 0.76, 0.11]),
  },
  town: {
    right: [['hop', 'heart', ['#ff5a6e', '#ffd23a'], -0.5], ['bounce', 'note', ['#3f7fd0', '#ffb400'], -1], ['pop', 'flower', ['#ffffff', '#ffd23a']]],
    lights: at([0, 2.29, 0.67, 0.22, 0.22], [-0.84, 1.84, 0.67, 0.28, 0.52], [0.84, 1.84, 0.67, 0.28, 0.52], [0.28, 0.62, 0.67, 0.48, 0.44]),
  },
  city: {
    right: [['wobble', 'note', ['#ffd23a', '#ff6fa0', '#6fd0ff'], -1], ['stretch', 'star', ['#ffd23a', '#ffffff']], ['hop', 'square', ['#ff6fa0', '#6fd0ff', '#5fd36a']]],
    lights: cityLights,
    higher: 0.4,
  },
};

/** Every look of the Town answers as the Town does, and so the City. */
const BY_PLACE = new Map([
  ...Object.entries(VILLAGES).map(([name, place]) => /** @type {const} */ ([place, TAPS[name]])),
  ...Object.values(TOWNS).map((place) => /** @type {const} */ ([place, TAPS.town])),
  ...Object.values(CITIES).map((place) => /** @type {const} */ ([place, TAPS.city])),
]);

/** @param {import('./village.js').Place} place */
export const tapOf = (place) => BY_PLACE.get(place);

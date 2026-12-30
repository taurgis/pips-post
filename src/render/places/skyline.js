/**
 * @file The houses across the street, far off: narrow canal houses, each with a gable of its own. They are
 * flat pictures, as only their fronts are seen, with the haze of the distance painted into their colours.
 */

import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { paint } from 'pips-engine/look/geo.js';

const HAZE = new Color('#dcecef');
const CREAM = '#fff6df';
const GLASS = new Color('#3f6484');
const ROOF = '#8d7486';
/** So much of every colour is haze, and so much more at the foot. */
const AIR = 0.12;
const FOOT = 0.34;
/** Below this height the haze thickens. */
const LOW = 1.8;

/**
 * A flat piece that is as wide at every height as `levels` says.
 * @param {number[][]} levels `[height, half the width]` from the foot up @param {number} x of its middle
 * @param {number} z @param {string | Color} colour
 */
export function front(levels, x, z, colour) {
  const at = [];
  const index = [];
  for (let i = 1; i < levels.length; i += 1) {
    const [low, wide] = levels[i - 1];
    const [high, narrow] = levels[i];
    if (high === low) continue;
    const first = at.length / 3;
    at.push(x - wide, low, z, x + wide, low, z, x + narrow, high, z, x - narrow, high, z);
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(at, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(at.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  geometry.setIndex(index);
  const base = new Color(colour);
  return paint(geometry, (px, y, pz, nx, ny, nz, out) => {
    out.copy(base).lerp(HAZE, AIR + (FOOT - AIR) * Math.max(0, 1 - y / LOW));
  });
}

/** A plain upright piece. */
export const piece = (x, y, wide, high, z, colour) => front([[y - high / 2, wide / 2], [y + high / 2, wide / 2]], x, z, colour);

/** The shapes of the gables, above the eaves at `h`, for a house `w` wide. */
const GABLES = [
  // Stepped.
  (h, w) => [[h, w * 0.38], [h + 0.22, w * 0.38], [h + 0.22, w * 0.27], [h + 0.44, w * 0.27], [h + 0.44, w * 0.15], [h + 0.68, w * 0.15]],
  // A bell.
  (h, w) => [[h, w * 0.5], [h + 0.1, w * 0.36], [h + 0.3, w * 0.27], [h + 0.52, w * 0.25], [h + 0.66, w * 0.19], [h + 0.74, w * 0.09], [h + 0.76, 0]],
  // A neck with a small roof of its own.
  (h, w) => [[h, w * 0.5], [h + 0.07, w * 0.33], [h + 0.18, w * 0.23], [h + 0.62, w * 0.23], [h + 0.62, w * 0.3], [h + 0.84, 0]],
  // A point.
  (h, w) => [[h, w * 0.5], [h + 0.72, 0]],
  // A straight edge with a heavy moulding.
  (h, w) => [[h, w * 0.5], [h, w * 0.54], [h + 0.16, w * 0.54]],
];

/** A window in a cream frame, with a bar. */
const pane = (x, y, z, glass) => [
  piece(x, y, 0.3, 0.4, z + 0.01, CREAM),
  piece(x, y, 0.22, 0.32, z + 0.02, glass),
  piece(x, y, 0.035, 0.32, z + 0.03, CREAM),
];

/** One house. @param {number} x of its middle @param {number[]} look width, height to the eaves, gable, wall colour */
function house(x, z, [w, h, gable, wall]) {
  const half = w / 2 - 0.02;
  const top = GABLES[gable](h, w - 0.04);
  const outline = [[0, half], [h, half], ...top];
  const glass = new Color(wall).lerp(GLASS, 0.65);
  const across = w > 1.8 ? [-0.29, 0, 0.29] : [-0.22, 0.22];
  return [
    // The roof behind, then a cream edge, then the wall itself.
    ...(gable === 4 ? [] : [front([[h - 0.05, half], [h + 0.56, 0]], x, z - 0.02, ROOF)]),
    front(outline.map(([y, wide]) => [y > 0 ? y + 0.06 : 0, wide > 0 ? wide + 0.05 : 0]), x, z - 0.01, CREAM),
    front(outline, x, z, wall),
    ...[h - 0.34, h - 0.86, h - 1.38].filter((y) => y > 0.5).flatMap((y) => across.flatMap((at) => pane(x + at * w, y, z, glass))),
    ...(gable === 4 ? [] : [...pane(x, h + 0.2, z, glass), piece(x, h + 0.49, 0.08, 0.09, z + 0.01, '#6b4a3c')]),
    piece(x - w * 0.2, 0.26, 0.36, 0.52, z + 0.01, CREAM),
    piece(x - w * 0.2, 0.24, 0.26, 0.44, z + 0.02, '#7a5446'),
  ];
}

const BRICK = '#c9806b';
const OCHRE = '#dcae62';
const SAGE = '#8db396';
const BLUE = '#86a6c6';
const SAND = '#e6cf9f';
const ROSE = '#cf8f9b';
const LILAC = '#a89cc4';

/** From left to right: width, height to the eaves, gable and colour. */
const HOUSES = [
  [1.8, 1.7, 3, SAGE], [1.65, 1.95, 0, BRICK], [1.9, 1.45, 1, SAND], [1.7, 2.05, 2, BLUE],
  [2, 1.6, 4, ROSE], [1.65, 1.9, 1, OCHRE], [1.85, 1.4, 0, LILAC], [1.7, 2.1, 3, BRICK],
  [1.95, 1.55, 2, SAGE], [1.7, 1.85, 4, SAND], [1.8, 1.5, 0, BLUE],
];
const START = -9.4;

/** The whole row. @param {number} z where it stands */
export function skyline(z) {
  let left = START;
  return HOUSES.flatMap((look, i) => {
    const x = left + look[0] / 2;
    left += look[0];
    // Every other house stands a hair further forward, so that no two edges lie in one plane.
    return house(x, z + (i % 2) * 0.06, look);
  });
}

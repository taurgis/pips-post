/**
 * @file The City far off: tall buildings in shades of one pale blue, each with a top of its own, drawn flat
 * as the Town's canal houses are (`skyline.js`).
 */

import { front, piece } from './skyline.js';

const CREAM = '#f7f4e8';
const ROOF = '#6f86ad';

/** What stands on the walls, above `h`, for a building `w` wide: its shape and, on some, what is on top. */
const TOPS = [
  // A flat roof with an edge.
  (x, z, w, h) => [piece(x, h + 0.06, w + 0.06, 0.12, z + 0.01, CREAM)],
  // Two steps back, and a mast.
  (x, z, w, h) => [
    piece(x, h + 0.2, w * 0.68, 0.4, z, '#93abce'),
    piece(x, h + 0.52, w * 0.4, 0.24, z, '#93abce'),
    piece(x, h + 0.43, w * 0.72, 0.07, z + 0.01, CREAM),
    piece(x, h + 0.9, 0.05, 0.54, z, ROOF),
  ],
  // A dome.
  (x, z, w, h) => [
    front([[h, w * 0.34], [h + 0.2, w * 0.31], [h + 0.38, w * 0.22], [h + 0.48, w * 0.1], [h + 0.5, 0]], x, z, ROOF),
    piece(x, h + 0.04, w + 0.06, 0.1, z + 0.01, CREAM),
    piece(x, h + 0.62, 0.05, 0.26, z, ROOF),
  ],
  // A clock under a pointed roof.
  (x, z, w, h) => [
    front([[h, w * 0.5], [h + 0.9, 0]], x, z, ROOF),
    front([[h - 0.42, 0], [h - 0.3, 0.17], [h - 0.13, 0.17], [h - 0.01, 0]], x, z + 0.02, CREAM),
    piece(x, h - 0.19, 0.025, 0.13, z + 0.03, ROOF),
    piece(x + 0.045, h - 0.22, 0.09, 0.025, z + 0.03, ROOF),
  ],
  // A water tank on legs.
  (x, z, w, h) => [
    piece(x, h + 0.04, w + 0.06, 0.08, z + 0.01, CREAM),
    piece(x - w * 0.12, h + 0.2, 0.05, 0.24, z, ROOF),
    piece(x + w * 0.12, h + 0.2, 0.05, 0.24, z, ROOF),
    front([[h + 0.3, w * 0.2], [h + 0.62, w * 0.2], [h + 0.78, 0]], x, z, ROOF),
  ],
];

/** From left to right: width, height, top and shade of blue. */
const BUILDINGS = [
  [1.7, 2.2, 0, '#9db4d2'], [1.5, 2.9, 3, '#86a0c6'], [2.1, 1.7, 4, '#aec2dc'], [1.6, 2.4, 1, '#93abce'],
  [2.2, 1.5, 2, '#a6bad8'], [1.7, 2.7, 0, '#8ba5ca'], [1.6, 1.9, 4, '#b4c6df'], [2, 2.3, 2, '#9ab0d1'],
  [1.5, 3, 1, '#8aa3c8'], [2, 1.8, 0, '#a9bedb'], [1.8, 2.5, 3, '#93abce'],
];
const START = -9.6;

/** One building: walls with rows of windows, and its top. */
function building(x, z, [w, h, top, wall]) {
  const across = w > 1.8 ? [-0.3, -0.1, 0.1, 0.3] : [-0.27, 0, 0.27];
  const rows = [];
  for (let y = h - (top === 3 ? 0.72 : 0.3); y > 0.35; y -= 0.46) rows.push(y);
  return [
    front([[0, w / 2 - 0.02], [h, w / 2 - 0.02]], x, z, wall),
    ...TOPS[top](x, z, w, h),
    ...rows.flatMap((y) => across.map((at) => piece(x + at * w, y, 0.22, 0.27, z + 0.02, CREAM))),
  ];
}

/** The whole row. @param {number} z where it stands */
export function cityline(z) {
  let left = START;
  return BUILDINGS.flatMap((look, i) => {
    const x = left + look[0] / 2;
    left += look[0];
    // Every other one stands a hair further forward, so that no two edges lie in one plane.
    return building(x, z + (i % 2) * 0.06, look);
  });
}

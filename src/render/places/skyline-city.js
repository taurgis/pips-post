/**
 * @file The City far off: tall buildings in soft colours, each with a top of its own, drawn flat as the
 * Town's canal houses are (`skyline.js`), with the same haze.
 */

import { front, piece } from './skyline.js';

const CREAM = '#fff6df';

/** A wall and the deeper colour of the same for its roof. */
const BRICK = ['#d8937f', '#a5604f'];
const OCHRE = ['#e0b96a', '#a5803f'];
const SAGE = ['#90bba1', '#587f6b'];
const BLUE = ['#8cadd2', '#54719c'];
const ROSE = ['#d494a9', '#9b5a73'];
const LILAC = ['#ab9dcf', '#6f6197'];
const SAND = ['#e3cb98', '#a9895a'];
const TEAL = ['#84bbbf', '#4c7f86'];

/** What stands on the walls, above `h`, for a building `w` wide: its shape and, on some, what is on top. */
const TOPS = [
  // A flat roof with an edge.
  (x, z, w, h) => [piece(x, h + 0.06, w + 0.06, 0.12, z + 0.01, CREAM)],
  // Two steps back, and a mast.
  (x, z, w, h, [wall, roof]) => [
    piece(x, h + 0.2, w * 0.68, 0.4, z, wall),
    piece(x, h + 0.52, w * 0.4, 0.24, z, wall),
    piece(x, h + 0.43, w * 0.72, 0.07, z + 0.01, CREAM),
    piece(x, h + 0.9, 0.05, 0.54, z, roof),
  ],
  // A dome.
  (x, z, w, h, [, roof]) => [
    front([[h, w * 0.34], [h + 0.2, w * 0.31], [h + 0.38, w * 0.22], [h + 0.48, w * 0.1], [h + 0.5, 0]], x, z, roof),
    piece(x, h + 0.04, w + 0.06, 0.1, z + 0.01, CREAM),
    piece(x, h + 0.62, 0.05, 0.26, z, roof),
  ],
  // A clock under a pointed roof.
  (x, z, w, h, [, roof]) => [
    front([[h, w * 0.5], [h + 0.9, 0]], x, z, roof),
    front([[h - 0.42, 0], [h - 0.3, 0.17], [h - 0.13, 0.17], [h - 0.01, 0]], x, z + 0.02, CREAM),
    piece(x, h - 0.19, 0.025, 0.13, z + 0.03, roof),
    piece(x + 0.045, h - 0.22, 0.09, 0.025, z + 0.03, roof),
  ],
  // A water tank on legs.
  (x, z, w, h, [, roof]) => [
    piece(x, h + 0.04, w + 0.06, 0.08, z + 0.01, CREAM),
    piece(x - w * 0.12, h + 0.2, 0.05, 0.24, z, roof),
    piece(x + w * 0.12, h + 0.2, 0.05, 0.24, z, roof),
    front([[h + 0.3, w * 0.2], [h + 0.62, w * 0.2], [h + 0.78, 0]], x, z, roof),
  ],
];

/** From left to right: width, height, top and colours. */
const BUILDINGS = [
  [1.7, 2.2, 0, SAGE], [1.5, 2.9, 3, BRICK], [2.1, 1.7, 4, SAND], [1.6, 2.4, 1, BLUE],
  [2.2, 1.5, 2, ROSE], [1.7, 2.7, 0, OCHRE], [1.6, 1.9, 4, LILAC], [2, 2.3, 2, TEAL],
  [1.5, 3, 1, BRICK], [2, 1.8, 0, SAND], [1.8, 2.5, 3, BLUE],
];
const START = -9.6;

/** One building: walls with rows of windows, and its top. */
function building(x, z, [w, h, top, colours]) {
  const across = w > 1.8 ? [-0.3, -0.1, 0.1, 0.3] : [-0.27, 0, 0.27];
  const rows = [];
  for (let y = h - (top === 3 ? 0.72 : 0.3); y > 0.35; y -= 0.46) rows.push(y);
  return [
    front([[0, w / 2 - 0.02], [h, w / 2 - 0.02]], x, z, colours[0]),
    ...TOPS[top](x, z, w, h, colours),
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

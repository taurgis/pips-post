/** @file The Village far off: a sky with clouds, soft hills, a few small houses and a windmill, drawn flat. */

import { front, piece } from './skyline.js';

const CREAM = '#fff6df';
const DOOR = '#8a5a3c';

/** A round hill. @param {number} x of its top @param {number} wide half of it @param {number} high */
const hill = (x, z, wide, high, colour) => front(
  Array.from({ length: 9 }, (_, i) => {
    const half = 1 - i / 8;
    return [high * Math.cos((half * Math.PI) / 2) ** 2, wide * half];
  }),
  x, z, colour,
);

const cottage = (x, z, wall, roof) => [
  front([[0, 0.34], [0.5, 0.34]], x, z, wall),
  front([[0.46, 0.46], [0.9, 0]], x, z + 0.01, roof),
  piece(x - 0.12, 0.14, 0.14, 0.28, z + 0.02, DOOR),
  piece(x + 0.14, 0.28, 0.16, 0.16, z + 0.02, CREAM),
];

const windmill = (x, z) => [
  front([[0, 0.4], [1.2, 0.25]], x, z, '#d9937a'),
  front([[1.16, 0.32], [1.55, 0]], x, z + 0.01, '#7d6a86'),
  piece(x, 0.2, 0.22, 0.4, z + 0.02, DOOR),
  ...[0.5, 2.07, 3.64, 5.21].map((turn) => front([[0.1, 0.03], [0.28, 0.1], [0.9, 0.1]], 0, 0, CREAM)
    .rotateZ(turn).translate(x, 1.2, z + 0.03)),
  piece(x, 1.2, 0.12, 0.12, z + 0.04, DOOR),
];

const cloud = (x, y, z, size) => [[-0.55, 0, 0.62], [0, 0.18, 1], [0.6, 0.02, 0.7]].map(([dx, dy, s], i) => front(
  [[-0.2, 0.42], [-0.05, 0.52], [0.12, 0.46], [0.27, 0.3], [0.34, 0]].map(([h, half]) => [y + (dy + h * s) * size, half * s * size * 1.3]),
  x + dx * size, z + i * 0.01, '#ffffff',
));

/** All of it, from far to near. @param {number} z where the lawn ends */
export const faraway = (z) => [
  ...cloud(-1.2, 2.5, z - 1, 0.8),
  ...cloud(3.3, 2.9, z - 1, 0.9),
  ...cloud(-8, 2.8, z - 1, 1),
  ...cloud(8.6, 2.4, z - 1, 0.8),
  ...[[-10, 5, 2.1], [-3.6, 4.6, 2.3], [3.4, 5, 1.9], [10.2, 5, 2.4]].map(([x, wide, high]) => hill(x, z - 0.5, wide, high, '#8fc3ad')),
  ...[[-12, 4.4, 1.2], [-6.4, 4, 1.45], [0, 4.4, 1], [6.6, 4.2, 1.5], [12.6, 4.4, 1.1]].map(([x, wide, high], i) => hill(x, z - 0.2 + (i % 2) * 0.02, wide, high, '#9bc97c')),
  ...windmill(-2.9, z + 0.1),
  ...cottage(1.6, z + 0.2, '#f6dcae', '#c8664f'),
  ...cottage(2.55, z + 0.25, '#cfe3ee', '#5f86a8'),
  ...cottage(-6.6, z + 0.2, '#f4cfc6', '#c8664f'),
  ...cottage(7.6, z + 0.2, '#f6dcae', '#4f9184'),
];

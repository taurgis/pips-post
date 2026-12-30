/** @file The little tram of the City. It waits on its rails: the whole tram is part of the ground. */

import { blob, slab, soft } from 'pips-engine/look/geo.js';
import { block } from './block.js';

const LOW = '#4f9a8a';
const HIGH = '#f8efd8';
const DOOR = '#3d7d70';
const GLASS = '#5f87a0';
const ROOF = '#d9d1c0';
const STRIPE = '#f2c14e';
const DARK = '#363d4a';
const LENGTH = 3;

const flat = (c, size, colour, rot) => slab({ c, size, rot }, soft(colour));

/** @param {number} x of its middle @param {number} z of its middle: it runs along x */
export function tram(x, z) {
  const face = z + 0.35;
  return [
    flat([x, 0.15, z], [LENGTH - 0.3, 0.14, 0.56], DARK),
    ...[-0.95, 0.95].map((at) => blob({ c: [x + at, 0.15, face - 0.05], r: [0.14, 0.14, 0.07], seg: [10, 6] }, soft(DARK))),
    block([x, 0.42, z], [LENGTH, 0.42, 0.7], 0.14, LOW),
    block([x, 0.81, z], [LENGTH - 0.08, 0.4, 0.66], 0.12, HIGH),
    flat([x, 0.62, face + 0.006], [LENGTH - 0.1, 0.06, 0.01], STRIPE),
    ...[-0.66, -0.22, 0.22, 0.66].map((at) => flat([x + at, 0.8, face - 0.014], [0.36, 0.27, 0.01], GLASS)),
    ...[-1.14, 1.14].flatMap((at) => [
      flat([x + at, 0.6, face + 0.012], [0.38, 0.7, 0.01], DOOR),
      flat([x + at, 0.78, face + 0.022], [0.28, 0.28, 0.01], GLASS),
      flat([x + at, 0.6, face + 0.024], [0.025, 0.7, 0.008], HIGH),
    ]),
    blob({ c: [x + 1.43, 0.36, face - 0.04], r: [0.07, 0.07, 0.05], seg: [8, 5] }, soft('#ffe28a')),
    block([x, 1.05, z], [LENGTH - 0.5, 0.12, 0.52], 0.05, ROOF),
    // The arm on its roof, which is what tells a tram from a bus.
    flat([x - 0.11, 1.2, z], [0.04, 0.3, 0.04], DARK, [0, 0, 0.9]),
    flat([x - 0.11, 1.37, z], [0.04, 0.3, 0.04], DARK, [0, 0, -0.9]),
    flat([x, 1.47, z], [0.56, 0.045, 0.08], DARK),
  ];
}

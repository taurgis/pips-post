/** @file Where a sea meets the sand: wet sand, light shallow water, foam that runs up the beach and a thin second line. */

import { merge, paint } from 'pips-engine/look/geo.js';
import { BufferGeometry, Float32BufferAttribute } from 'three';

const ALONG = [-45, -20, ...Array.from({ length: 49 }, (_, i) => -12 + i * 0.5), 20, 45];
/** The line of the water, never straight. */
const shore = (x) => -3.86 + 0.13 * Math.sin(x * 1.1 + 0.6) + 0.08 * Math.sin(x * 2.7);
/** Where the sea begins, behind everything that floats on it. */
const FAR = -7.1;

/** A strip that looks up, between two lines. */
function strip(back, face, y, colour) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(ALONG.flatMap((x) => [x, y, back(x), x, y, face(x)]), 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(ALONG.flatMap(() => [0, 1, 0, 0, 1, 0]), 3));
  geometry.setIndex(ALONG.slice(1).flatMap((_, i) => [2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2]));
  return paint(geometry, colour);
}

/** Lies just over the flat sea of the village, and under its far white lines of foam. */
export const surf = () => merge([
  strip(shore, (x) => shore(x) + 0.32, 0.0125, '#d8b676'),
  strip(() => FAR, shore, 0.013, '#4fb3cf'),
  strip((x) => shore(x) - 0.75 - 0.1 * Math.sin(x * 1.7), shore, 0.015, '#8fdcdc'),
  strip((x) => shore(x) - 0.12 - 0.06 * Math.sin(x * 4.1 + 1), (x) => shore(x) + 0.05, 0.017, '#f4feff'),
  strip((x) => shore(x) - 0.45 - 0.07 * Math.sin(x * 2.1 + 2), (x) => shore(x) - 0.45 - 0.07 * Math.sin(x * 2.1 + 2) + 0.07 * Math.max(0.05, Math.sin(x * 0.9 + 1)), 0.0175, '#dffaff'),
]);

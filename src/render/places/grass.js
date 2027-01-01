/**
 * @file Blades of grass on green ground, a triangle each. Where they may grow is read from what lies on top:
 * never on water, paving or a path, whatever the village.
 */

import { Color } from 'three';
import { drift } from './tone.js';

const CELL = 0.12;
const [X0, X1] = [-12, 12];
const [Z0, Z1] = [-5.5, 7];
const WIDE = Math.ceil((X1 - X0) / CELL) + 1;
const DEEP = Math.ceil((Z1 - Z0) / CELL) + 1;
/** Blades of one tuft. */
const TUFT = 5;

export const isGreen = ({ r, g, b }) => g > r * 1.15 && g > b * 1.3;

/**
 * For each piece of ground the highest flat triangle that covers it: its height, and one of its points if it
 * is green, else -1.
 * @param {Float32Array} at positions @param {number[]} flats the triangles that look up, three points each
 * @param {(point: number) => boolean} green
 */
function turfMap(at, flats, green) {
  const height = new Float32Array(WIDE * DEEP).fill(-1);
  const grows = new Int32Array(WIDE * DEEP).fill(-1);
  for (let t = 0; t < flats.length; t += 3) {
    const [a, b, c] = [flats[t] * 3, flats[t + 1] * 3, flats[t + 2] * 3];
    const [ax, az, bx, bz, cx, cz] = [at[a], at[a + 2], at[b], at[b + 2], at[c], at[c + 2]];
    const area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(area) < 1e-9) continue;
    const y = at[a + 1];
    const own = green(flats[t]) ? flats[t] : -1;
    const [i0, i1] = [Math.max(0, Math.ceil((Math.min(ax, bx, cx) - X0) / CELL)), Math.min(WIDE - 1, Math.floor((Math.max(ax, bx, cx) - X0) / CELL))];
    const [k0, k1] = [Math.max(0, Math.ceil((Math.min(az, bz, cz) - Z0) / CELL)), Math.min(DEEP - 1, Math.floor((Math.max(az, bz, cz) - Z0) / CELL))];
    for (let k = k0; k <= k1; k += 1) {
      for (let i = i0; i <= i1; i += 1) {
        const [x, z] = [X0 + i * CELL, Z0 + k * CELL];
        const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / area;
        const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / area;
        const cell = k * WIDE + i;
        if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6 || y < height[cell] - 1e-5) continue;
        height[cell] = y;
        grows[cell] = own;
      }
    }
  }
  return (x, z) => {
    const [i, k] = [Math.round((x - X0) / CELL), Math.round((z - Z0) / CELL)];
    if (i < 0 || k < 0 || i >= WIDE || k >= DEEP) return null;
    const cell = k * WIDE + i;
    return grows[cell] < 0 ? null : { point: grows[cell], y: height[cell] };
  };
}

/**
 * Tufts in no order, so that the first so many blades are a thinner lawn of the same kind.
 * @param {Object} of
 * @param {Float32Array} of.at @param {number[]} of.flats as `turfMap` takes them
 * @param {(point: number) => Color} of.colour the colour of a point before it was toned
 * @param {ReturnType<typeof import('./tone.js').createTone>} of.tone
 * @param {import('./ways.js').Way} of.way
 * @param {number} of.count blades
 * @returns {{ position: number[], color: number[] }}
 */
export function blades({ at, flats, colour, tone, way, count }) {
  const turf = turfMap(at, flats, (point) => isGreen(colour(point)));
  const position = [];
  const dyes = [];
  let seed = 11;
  const dice = (a, b) => {
    seed = (seed * 16807) % 2147483647;
    return a + (seed / 2147483647) * (b - a);
  };
  const root = new Color();
  const tip = new Color();
  for (let made = 0, tries = 0; made < count && tries < count * 4; tries += 1) {
    const x = dice(-12, 12);
    // More close by, where a blade can be seen.
    const z = 7 - dice(0, 1) ** 1.2 * 12.5;
    const here = turf(x, z);
    // With room round it: a tuft leans over neither a path nor a pond.
    if (!here || !turf(x - 0.17, z) || !turf(x + 0.17, z) || !turf(x, z - 0.14) || !turf(x, z + 0.14)) continue;
    if (dice(0, 1) > 0.25 + drift(x, z) * 0.9) continue;
    const tall = (z > way(x)[1] ? 1 : 0.8) * (0.13 + 0.17 * drift(x * 1.4, z));
    for (let i = 0; i < TUFT && made < count; i += 1, made += 1) {
      const bx = x + dice(-0.09, 0.09);
      const bz = z + dice(-0.04, 0.04);
      const high = tall * dice(0.6, 1.25);
      const half = 0.014 + high * 0.06;
      const lean = (bx - x) * 1.1 + dice(-0.03, 0.05);
      tone.ground(bx, here.y, bz, root.copy(colour(here.point)));
      tip.copy(root).multiplyScalar(1.12);
      tip.setRGB(tip.r + 0.03, tip.g + 0.045, tip.b * 0.8);
      root.multiplyScalar(0.64);
      root.b *= 1.1;
      position.push(bx - half, here.y, bz, bx + half, here.y, bz, bx + lean, here.y + high, bz + 0.03);
      dyes.push(root.r, root.g, root.b, root.r, root.g, root.b, tip.r, tip.g, tip.b);
    }
  }
  return { position, color: dyes };
}

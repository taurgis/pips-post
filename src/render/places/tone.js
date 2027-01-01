/**
 * @file How the still ground of a street is coloured: slow patches of light and shade, darker close by as a
 * frame, paler far off, and a darker foot on all that stands. It is painted into the colours of the points
 * once, so it costs no draw call and no shader.
 */

import { Color } from 'three';

const clamp = (k) => Math.min(1, Math.max(0, k));
const mix = (a, b, k) => a + (b - a) * k;
/** 0 before `a`, 1 after `b`, smooth between; `a` may be the larger one. */
export const step = (a, b, v) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** Slow patches, 0 to 1, without a picture. No wave is shorter than the coarse grid can follow. */
export const drift = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.9 + z * 0.55 + 1.3) + 0.18 * Math.sin(z * 1.4 - x * 0.6) + 0.08 * Math.sin(x * 1.5 + z * 0.9 + 4);

/** Behind this stand the far things: flat pictures that keep their own colours. */
const BACK = -6.6;
/** So far from the foot the ground stays darker, and how much of the light is left there. */
const FOOT = 0.55;
const DARK = 0.55;
const BOUNCE = new Color('#a8b060');
const BOUNCED = 0.13;

/**
 * @param {string} sky the colour behind everything
 * @param {(x: number, z: number) => number} shadeAt how much something stands there, 0 to 1
 */
export function createTone(sky, shadeAt) {
  const air = new Color(sky);

  /** The patches, the frame close by, the haze far off and the shade round what stands. Changes `c`. */
  function flat(x, z, c) {
    if (Math.abs(x) >= 20) return c.lerp(air, 0.4 * step(-3, -8, z));
    const d = Math.max(-0.55, drift(x, z) * 2 - 1);
    const s = shadeAt(x, z) * 0.6;
    const f = 1.01 + d * 0.13 - 0.18 * step(3.2, 6.8, z);
    // Light patches barely towards the sun, dark ones towards blue: more than this and grass turns lemon yellow.
    c.r *= f * (1 + d * 0.015) * (1 - s);
    c.g *= f * (1 - s * 0.9);
    c.b *= f * (1 - d * 0.05) * (1 - s * 0.6);
    return c.lerp(air, 0.1 * step(-4.5, -8, z));
  }

  /**
   * What pips-engine's richer light does for a figure at its foot (`look/rich-light.js`), painted in: the
   * ground's shader does not do it, or the foot of every far hill would be dark too. Changes `c`.
   * @param {number} y height of the point @param {number} up how much it looks up, -1 to 1
   */
  function foot(y, z, up, c) {
    const back = step(BACK, BACK + 0.5, z);
    const low = (1 - step(0, FOOT, y)) * (1 - 0.85 * clamp(up)) * back;
    const under = clamp(0.45 - 0.75 * up) * (1 - step(0, FOOT * 4, y)) * back;
    const dim = mix(1, DARK, low);
    const more = (low + under * 0.7) * BOUNCED;
    c.setRGB(c.r * dim + BOUNCE.r * (c.r * 0.6 + 0.1) * more, c.g * dim + BOUNCE.g * (c.g * 0.6 + 0.1) * more, c.b * dim + BOUNCE.b * (c.b * 0.6 + 0.1) * more);
    return c;
  }

  /** A point of anything that is not flat ground. Changes `c`. */
  function standing(y, z, up, c) {
    // Mist round the foot of what is far off.
    if (z < -6.4) return c.lerp(air, 0.1 * (1 - step(0, 2, y)));
    // Leaves: darker below, towards the sun on top. The light's shade already cools the lower side.
    if (c.g > c.r * 1.25 && c.g > c.b * 1.5) {
      const t = step(-0.7, 0.9, up);
      c.setRGB(c.r * mix(0.76, 1.32, t), c.g * mix(0.75, 1.1, t), c.b * mix(0.9, 0.84, t));
    }
    return foot(y, z, up, c);
  }

  return {
    /** A point of the flat ground or of anything flat that lies on it. */
    ground: (x, y, z, c) => foot(y, z, 1, flat(x, z, c)),
    standing,
  };
}

/**
 * @file The still ground of a street as High and Balanced draw it: the same shapes with their colours toned,
 * the large flat pieces in tiles, blades of grass on the green ones and a shore by the sea. Battery saver
 * draws the ground as the village made it.
 */

import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { blades, isGreen } from './grass.js';
import { shadeMap } from './shade-map.js';
import { surf } from './shore.js';
import { tiles } from './tiles.js';
import { createTone } from './tone.js';

/** Blades on High, and on Balanced, which draws only the first of them. */
const BLADES = { high: 2200, balanced: 900 };
/** `land()` begins every ground with the field: so many triangles (villages/parts.js). */
const FIELD = 24;
/** What is flat and lies lower than this is ground. */
const LOW = 0.06;
/**
 * The field and the paths lie no higher than this and take the patches and the shade. What is flat and lies
 * on them (a towel, a pond, water, a round floor, coins) keeps its own colour.
 */
const PATHS = 0.0155;
/** What is no higher than this has no foot to darken. */
const SMALL = 0.1;
/** A flat piece wider than this goes over the whole street: a lawn or a sea. */
const WIDE = 40;

/** The points, colours and triangles of the ground being made. */
function sheet() {
  const position = [];
  const normal = [];
  const color = [];
  const index = [];
  return {
    position,
    normal,
    color,
    index,
    /** @returns {number} its number */
    point(x, y, z, n, c) {
      normal.push(n[0], n[1], n[2]);
      color.push(c.r, c.g, c.b);
      return position.push(x, y, z) / 3 - 1;
    },
  };
}

/**
 * The large flat pieces of a ground, each to be laid anew in tiles: the field, and any lawn over the whole
 * street. What is left of the ground stays as it is.
 * @param {BufferGeometry} raw
 */
function split(raw) {
  const at = raw.attributes.position;
  const colours = raw.attributes.color;
  const index = raw.index.array;
  const keep = [];
  const large = new Map([['field', { y: 0, z0: -8, z1: 30, colour: new Color().fromBufferAttribute(colours, index[0]) }]]);
  for (let t = FIELD * 3; t < index.length; t += 3) {
    const points = [index[t], index[t + 1], index[t + 2]];
    const xs = points.map((p) => at.getX(p));
    const ys = points.map((p) => at.getY(p));
    const colour = new Color().fromBufferAttribute(colours, points[0]);
    if (Math.max(...ys) - Math.min(...ys) > 1e-4 || ys[0] > LOW || Math.max(...xs) - Math.min(...xs) < WIDE || !isGreen(colour)) {
      keep.push(...points);
      continue;
    }
    const zs = points.map((p) => at.getZ(p));
    const [z0, z1] = [Math.min(...zs), Math.max(...zs)];
    // The underside of a thin slab is not seen.
    if (raw.attributes.normal.getY(points[0]) > 0.9) large.set(`${z0} ${z1} ${ys[0]}`, { y: ys[0], z0, z1, colour });
  }
  return { keep, large: [...large.values()] };
}

/**
 * The ground of a street, dressed. A generator, so that it can be made in small steps between two pictures.
 * @param {BufferGeometry} raw what `place.ground(way)` made
 * @param {import('./village.js').Place} place
 * @param {import('./ways.js').Way} way
 * @returns {Generator<void, BufferGeometry, void>}
 */
export function* dressing(raw, place, way) {
  const map = shadeMap(raw, place.paved);
  const tone = createTone(place.sky, map.at);
  yield;
  const { keep, large } = split(raw);
  const shore = place.shore ? surf() : null;
  const made = sheet();
  /** The colour of a point of the made ground before it was toned. */
  const plain = [];
  /**
   * @param {'ground'|'thing'|'own'} as ground takes the patches and the shade, a thing the light from below
   * on its foot, and what is `own` keeps its colour
   */
  const put = (x, y, z, n, colour, as) => {
    const c = colour.clone();
    if (as === 'ground') tone.ground(x, y, z, c);
    else if (as === 'thing') tone.standing(y, z, n[1], c);
    const number = made.point(x, y, z, n, c);
    plain[number] = colour;
    return number;
  };
  for (const { y, z0, z1, colour } of large) {
    const { points, index } = tiles(z0, z1, map.any);
    const numbers = points.map(([x, z]) => put(x, y, z, [0, 1, 0], colour, 'ground'));
    made.index.push(...index.map((i) => numbers[i]));
  }
  yield;
  /**
   * Takes over the points that these triangles use.
   * @param {BufferGeometry} from @param {ArrayLike<number>} index @param {boolean} [own] all keeps its colour
   */
  function take(from, index, own) {
    const at = from.attributes.position;
    const up = from.attributes.normal;
    /** For each point the height of the highest triangle it is part of. */
    const top = new Map();
    for (let t = 0; t < index.length; t += 3) {
      const high = Math.max(at.getY(index[t]), at.getY(index[t + 1]), at.getY(index[t + 2]));
      for (let i = t; i < t + 3; i += 1) top.set(index[i], Math.max(high, top.get(index[i]) ?? high));
    }
    const numbers = new Map();
    for (let t = 0; t < index.length; t += 1) {
      const p = index[t];
      if (!numbers.has(p)) {
        const [y, n] = [at.getY(p), [up.getX(p), up.getY(p), up.getZ(p)]];
        const flat = n[1] > 0.95 && y < LOW;
        let as = /** @type {'ground'|'thing'|'own'} */ ('thing');
        if (flat) as = y <= PATHS ? 'ground' : 'own';
        else if (top.get(p) <= SMALL) as = 'own';
        if (own) as = 'own';
        const colour = new Color().fromBufferAttribute(from.attributes.color, p);
        numbers.set(p, put(at.getX(p), y, at.getZ(p), n, colour, as));
      }
      made.index.push(numbers.get(p));
    }
  }
  take(raw, keep);
  if (shore) {
    take(shore, shore.index.array, true);
    shore.dispose();
  }
  yield;
  const flats = [];
  for (let t = 0; t < made.index.length; t += 3) {
    const [a, b, c] = [made.index[t], made.index[t + 1], made.index[t + 2]];
    const y = made.position[a * 3 + 1];
    if (made.normal[a * 3 + 1] > 0.95 && y < LOW && Math.abs(made.position[b * 3 + 1] - y) < 1e-4 && Math.abs(made.position[c * 3 + 1] - y) < 1e-4) flats.push(a, b, c);
  }
  const grass = blades({ at: made.position, flats, colour: (p) => plain[p], tone, way, count: BLADES.high });
  yield;
  // The highest first: what lies under it is then not painted at all.
  const order = [];
  for (let t = 0; t < made.index.length; t += 3) order.push([Math.max(made.position[made.index[t] * 3 + 1], made.position[made.index[t + 1] * 3 + 1], made.position[made.index[t + 2] * 3 + 1]), made.index[t], made.index[t + 1], made.index[t + 2]]);
  order.sort((a, b) => b[0] - a[0]);
  made.index.length = 0;
  for (const [, a, b, c] of order) made.index.push(a, b, c);
  yield;
  const solid = made.index.length;
  const first = made.position.length / 3;
  for (let i = 0; i < grass.position.length; i += 3) {
    made.point(grass.position[i], grass.position[i + 1], grass.position[i + 2], [0, 1, 0], { r: grass.color[i], g: grass.color[i + 1], b: grass.color[i + 2] });
    made.index.push(first + i / 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(made.position, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(made.normal, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(made.color, 3));
  geometry.setIndex(made.index);
  const blade = grass.position.length / 9;
  /** The blades come last, so that Balanced draws only the first of them. */
  geometry.userData.blades = blade;
  /** How many corners to draw. */
  geometry.userData.counts = { high: solid + blade * 3, balanced: solid + Math.min(blade, BLADES.balanced) * 3 };
  return geometry;
}

/** All of it at once. @param {Parameters<typeof dressing>} of */
export function dress(...of) {
  const steps = dressing(...of);
  let next = steps.next();
  while (!next.done) next = steps.next();
  return next.value;
}

/**
 * A tapped house: every village, the Town and the City have their own answer, every move ends where it began
 * and keeps the house in its place, and the lights are sound shapes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Shape } from 'three';
import { BURST_SHAPES } from 'pips-engine/feel/burst.js';
import { BOXES } from '../../src/render/boxes/index.js';
import { city } from '../../src/render/places/city.js';
import { VILLAGES } from '../../src/render/places/index.js';
import { TAPS, tapOf } from '../../src/render/places/taps.js';
import { town } from '../../src/render/places/town.js';
import { BITS } from '../../src/render/scene/bits.js';
import { SHAPES } from '../../src/render/places/shapes.js';
import { streetJob } from '../../src/render/scene/ahead.js';
import { PLACES } from '../../src/render/scene/row.js';
import { MOVES, poseAt, ROOM, within } from '../../src/render/scene/tap.js';
import { lightShape, sizeOf } from '../../src/render/scene/tap-fx.js';

/** Six letter boxes for each street, so that all of them have their turn beside a house that moves. */
let next = 0;
const take6 = () => Array.from({ length: 6 }, () => Object.keys(BOXES)[next++ % 24]);

const places = { ...VILLAGES, town, city };

test('every place answers a tap, and no two in the same way', () => {
  for (const [name, place] of Object.entries(places)) assert.equal(tapOf(place), TAPS[name], name);
  const ways = Object.values(TAPS).map(({ move, bits, colours }) => `${move} ${bits} ${colours}`);
  assert.equal(new Set(ways).size, ways.length);
});

test('every move begins and ends at rest and stays small', () => {
  for (const move of Object.keys(MOVES)) {
    for (let i = 0; i <= 90; i += 1) {
      const { x, y, sx, sy, rz, ry } = poseAt(move, i / 90);
      assert.ok(Math.abs(x) <= 0.1 && y >= 0 && y <= 0.3 && Math.abs(rz) <= 0.1 && Math.abs(ry) <= 0.4, move);
      assert.ok(sx > 0.8 && sx < 1.2 && sy > 0.8 && sy < 1.2, move);
    }
    assert.deepEqual(poseAt(move, 1), poseAt(move, 0));
    // Near the end it is all but back.
    const near = poseAt(move, 0.99);
    assert.ok(Math.abs(near.x) + near.y + Math.abs(near.rz) + Math.abs(near.ry) + Math.abs(near.sx - 1) + Math.abs(near.sy - 1) < 0.05, move);
  }
});

test('every shape and move that is named exists, and every light is a sound shape', () => {
  for (const [name, tap] of Object.entries(TAPS)) {
    assert.ok(MOVES[tap.move], `${name}: ${tap.move}`);
    for (const shape of [BURST_SHAPES[tap.bits]?.() ?? BITS[tap.bits](new Shape())].flat()) {
      assert.ok(shape.getPoints(4).length > 2, `${name}: ${tap.bits}`);
    }
    for (let kind = 0; kind < 6; kind += 1) {
      const lit = lightShape(tap.lights(kind));
      assert.ok(lit.attributes.position.array.every(Number.isFinite), name);
      lit.computeBoundingBox();
      const { min, max } = lit.boundingBox;
      // On the front of the house, not beside it or behind it.
      assert.ok(min.x > -1.3 && max.x < 1.3 && min.y > 0 && min.z > 0.5 && max.z < 0.8, `${name} ${kind}`);
    }
  }
});

test('no house comes nearer to its neighbour than it stands, however it moves', () => {
  assert.equal(ROOM, (PLACES[1] - PLACES[0]) / 2);
  for (const [name, place] of Object.entries(places)) {
    const forms = name === 'town' || name === 'city' ? [SHAPES.row] : Object.values(SHAPES);
    const tap = tapOf(place);
    for (const { spots, way } of forms) {
      const { houses, ground } = streetJob(place, { spots, way }, take6()).finish();
      ground.dispose();
      spots.forEach(({ y: floor, turn }, i) => houses[i].forEach((shape) => {
        const size = sizeOf(shape, floor);
        const { array, count } = shape.attributes.position;
        const widest = (pose) => {
          const [a, b] = [Math.cos(pose.rz), Math.sin(pose.rz)];
          const [c, d] = [Math.cos(turn + pose.ry), Math.sin(turn + pose.ry)];
          let most = 0;
          for (let at = 0; at < count; at += 1) {
            const [x, up, z] = [array[at * 3] * pose.sx, array[at * 3 + 1] * pose.sy, array[at * 3 + 2] * pose.sx];
            // The bank under a house is ground, and the box stands before the row.
            if (array[at * 3 + 1] < floor + 0.15 || array[at * 3 + 2] > 0.95) continue;
            most = Math.max(most, Math.abs(pose.x + c * (a * x - b * up) + d * z));
          }
          return most;
        };
        const allowed = Math.max(ROOM, widest(poseAt(tap.move, 0))) + 0.012;
        for (let k = 1; k < 30; k += 1) {
          const found = widest(within(poseAt(tap.move, k / 30), size, turn));
          assert.ok(found <= allowed, `${name} spot ${i}: ${found.toFixed(3)} of ${allowed.toFixed(3)}`);
        }
      }));
      for (const one of houses.flat()) one.dispose();
    }
  }
});

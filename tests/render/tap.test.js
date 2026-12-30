/**
 * A picked house: every village, the Town and the City have three glad answers of their own that take turns,
 * a wrong house only thinks "hmm" and says no, every move ends where it began and keeps the house in its place, and the
 * lights and the thought are sound shapes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera, Scene, Shape } from 'three';
import { BURST_SHAPES } from 'pips-engine/feel/burst.js';
import { BOXES } from '../../src/render/boxes/index.js';
import { CITIES, TOWNS, VILLAGES } from '../../src/render/places/index.js';
import { TAPS, tapOf } from '../../src/render/places/taps.js';
import { BITS } from '../../src/render/scene/bits.js';
import { BLOCKS, SHAPES } from '../../src/render/places/shapes.js';
import { streetJob } from '../../src/render/scene/ahead.js';
import { PLACES } from '../../src/render/scene/row.js';
import { MOVES, poseAt, RIGHT_MOVES, ROOM, within, WRONG_MOVES } from '../../src/render/scene/tap.js';
import { createTaps, lamp, lightShape, sizeOf, TAP_S, thought, THOUGHT } from '../../src/render/scene/tap-fx.js';

/** Six letter boxes for each street, so that all of them have their turn beside a house that moves. */
let next = 0;
const take6 = () => Array.from({ length: 6 }, () => Object.keys(BOXES)[next++ % 24]);

const places = { ...VILLAGES, town: TOWNS.canal, city: CITIES.tram };

test('every look of the Town and the City answers as its area does', () => {
  for (const look of Object.values(TOWNS)) assert.equal(tapOf(look), TAPS.town);
  for (const look of Object.values(CITIES)) assert.equal(tapOf(look), TAPS.city);
});

test('every place has three glad answers, three moves of its own, and no two answers are alike', () => {
  for (const [name, place] of Object.entries(places)) assert.equal(tapOf(place), TAPS[name], name);
  for (const [name, { right }] of Object.entries(TAPS)) {
    assert.equal(right.length, 3, name);
    assert.equal(new Set(right.map(([move]) => move)).size, 3, name);
    for (const [move] of right) assert.ok(RIGHT_MOVES.includes(move), `${name}: ${move} is not a glad move`);
  }
  const ways = Object.values(TAPS).flatMap(({ right }) => right.map(([move, bits, colours]) => `${move} ${bits} ${colours}`));
  assert.equal(new Set(ways).size, ways.length);
});

test('the thought over a wrong house is light, sound, no wider than the house and above its number plate', () => {
  const made = thought();
  assert.ok(made.attributes.position.array.every(Number.isFinite));
  assert.ok((made.index?.count ?? made.attributes.position.count) / 3 < 600);
  made.computeBoundingBox();
  const { min, max } = made.boundingBox;
  assert.ok(max.x - min.x < 1 && THOUGHT.above.x + max.x < ROOM);
  // The plate of row.js: 1.24 wide and 0.7 high at 1.74, tilted 0.3 back. The thought moves with its house, so
  // being above it here is being above it in every pose. thought.e2e.mjs looks at the real screen.
  assert.ok(THOUGHT.above.y + min.y > 1.74 + 0.349 * Math.cos(0.3) + 0.2);
  // Beside the one house: past the right edge of the plate, which is 1.24 wide.
  assert.ok(THOUGHT.beside.x + min.x > 0.62 + 0.08 && THOUGHT.beside.x + max.x < 1.7);
});

test('a wrong house moves less than any right one', () => {
  const far = (move) => Math.max(...Array.from({ length: 91 }, (_, i) => {
    const { y, sx, sy, ry, rz } = poseAt(move, i / 90);
    // What is seen of it on a house of about two wide and high: how far its edges go.
    return y + Math.abs(sx - 1) + 2 * Math.abs(sy - 1) + Math.abs(rz) * 2 + Math.abs(ry) / 2;
  }));
  assert.ok(Math.max(...WRONG_MOVES.map(far)) < Math.min(...RIGHT_MOVES.map(far)));
});

/** A home as `row.home` gives it, with a picture of where it is. */
function aHome() {
  const { houses, ground } = streetJob(VILLAGES.meadow, SHAPES.row, take6()).finish();
  const home = new Group();
  const lights = lamp();
  home.add(lights);
  const shape = houses[1][0];
  return { home, lights, shape, kind: 1, x: 0, y: SHAPES.row.spots[1].y, z: 0, turn: 0, done: () => [ground, ...houses.flat()].forEach((one) => one.dispose()) };
}

test('the three glad answers take turns, never the same twice running; a wrong house only thinks and says no', () => {
  const home = aHome();
  const scene = new Scene();
  let seed = 7;
  const taps = createTaps(scene, new PerspectiveCamera(), () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  const pose = () => [home.home.position.y, home.home.scale.x, home.home.scale.y, home.home.rotation.y, home.home.rotation.z].map((n) => n.toFixed(3)).join(' ');
  const rest = pose();
  const picked = (right, calm = false) => {
    taps.start(home, VILLAGES.meadow, right, calm);
    taps.update(TAP_S * 0.3);
    return pose();
  };

  const seen = Array.from({ length: 30 }, () => picked(true));
  seen.forEach((one, i) => i && assert.notEqual(one, seen[i - 1]));
  assert.equal(new Set(seen).size, 3);
  const lit = home.lights.geometry;
  taps.update(TAP_S);
  assert.equal(pose(), rest);
  assert.ok(!home.lights.visible);

  const pieces = scene.children.length;
  const no = Array.from({ length: 6 }, () => picked(false));
  no.forEach((one, i) => i && assert.notEqual(one, no[i - 1]));
  assert.ok(home.lights.visible);
  assert.notEqual(home.lights.geometry, lit);
  assert.equal(scene.children.length, pieces, 'nothing flies up');

  // With calm motion nothing moves: lights on for right, the thought for wrong.
  taps.stop();
  assert.equal(picked(true, true), rest);
  const on = home.lights.geometry;
  assert.equal(picked(false, true), rest);
  assert.ok(home.lights.visible);
  assert.notEqual(home.lights.geometry, on);
  taps.dispose();
  home.done();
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
    for (const [, bits] of tap.right) {
      for (const shape of [BURST_SHAPES[bits]?.() ?? BITS[bits](new Shape())].flat()) {
        assert.ok(shape.getPoints(4).length > 2, `${name}: ${bits}`);
      }
    }
    for (let kind = 0; kind < 6; kind += 1) {
      const windows = tap.lights(kind);
      const lit = lightShape(windows);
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
    const forms = Object.values(name === 'town' || name === 'city' ? BLOCKS : SHAPES);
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
        const allowed = Math.max(ROOM, widest(poseAt('hop', 0))) + 0.012;
        for (const move of [...tap.right.map(([how]) => how), ...WRONG_MOVES]) {
          for (let k = 1; k < 30; k += 1) {
            const found = widest(within(poseAt(move, k / 30), size, turn));
            assert.ok(found <= allowed, `${name} spot ${i}, ${move}: ${found.toFixed(3)} of ${allowed.toFixed(3)}`);
          }
        }
      }));
      for (const one of houses.flat()) one.dispose();
    }
  }
});

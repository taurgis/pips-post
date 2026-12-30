/**
 * What every street must keep to, in every village and every shape a village street can have: sound shapes,
 * nothing on the path or where the houses slide, Pip on the path, and few triangles.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { city } from '../../src/render/places/city.js';
import { VILLAGES } from '../../src/render/places/index.js';
import { SHAPES } from '../../src/render/places/shapes.js';
import { town } from '../../src/render/places/town.js';
import { streetJob } from '../../src/render/scene/ahead.js';
import { BOXES } from '../../src/render/boxes/index.js';
import { POSTINGS } from '../../src/render/pip/posting.js';
import { PLACES, slitOf } from '../../src/render/scene/row.js';
import { HOME, standAt } from '../../src/render/scene/trip.js';

const triangles = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
const sound = (geometry) => geometry.attributes.position.array.every(Number.isFinite);
/** The houses slide along here: from the back of the widest roof to the front of the letter box. */
const BACK = -1.35;
const FRONT = 0.85;
/** As far apart as the houses of a row stand: a wider one would reach into the next. */
const APART = 2.35;
/** What is higher than this stands on the ground, and may not do so on the path. */
const FLAT = 0.03;
/** The path has an edge of its own colour, so wide (`land` of villages/parts.js). */
const EDGE = 0.15;
/** Town and City have their canal and their tram: their street is straight. */
const STRAIGHT = { town, city };

const boxes = Object.keys(BOXES);

/** Every place with every shape it can have. */
const streets = [
  ...Object.entries(STRAIGHT).map(([name, place]) => ({ name, place, forms: { row: SHAPES.row } })),
  ...Object.entries(VILLAGES).map(([name, place]) => ({ name, place, forms: SHAPES })),
];

for (const { name, place, forms } of streets) {
  test(`${name}: six houses that fit side by side and are cheap to draw`, () => {
    assert.equal(place.walls.length, 6);
    assert.equal(place.roofs.length, 6);
    for (let kind = 0; kind < 6; kind += 1) {
      const house = place.house(kind);
      assert.ok(sound(house), `house ${kind} has a number that is none`);
      house.computeBoundingBox();
      const { min, max } = house.boundingBox;
      assert.ok(max.z <= 0.76 + 1e-6, `house ${kind} reaches ${max.z}`);
      assert.ok(max.y <= place.high + 0.1, `house ${kind} is ${max.y} high`);
      if (name in VILLAGES) assert.ok(max.x - min.x <= APART, `house ${kind} is ${max.x - min.x} wide`);
      assert.ok(triangles(house) <= 1800, `house ${kind} has ${triangles(house)} triangles`);
    }
  });

  test(`${name}: in every shape the ground is one cheap drawing with nothing in the way`, () => {
    for (const [form, { spots, way }] of Object.entries(forms)) {
      const ground = place.ground(way);
      assert.ok(sound(ground), form);
      assert.ok(triangles(ground) < 6000, `${form}: ${triangles(ground)} triangles`);
      // A shape whose houses stand further back or nearer needs that room too.
      const back = BACK + Math.min(0, ...spots.map((spot) => spot.z));
      const front = FRONT + Math.max(0, ...spots.map((spot) => spot.z));
      const { position } = ground.attributes;
      for (let i = 0; i < position.count; i += 1) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
        const where = `${form}: something ${y.toFixed(2)} high at ${x.toFixed(2)}, ${z.toFixed(2)}`;
        assert.ok(!(y > 0.1 && z > back && z < front), `${where} stands where the houses slide`);
        // Town and City are as they were: only a village changes its path.
        if (!(name in VILLAGES) || y <= FLAT) continue;
        const [near, far] = way(x);
        assert.ok(z < near || z > far, `${where} stands on the path`);
      }
    }
  });

  test(`${name}: in every shape each house with its box is one cheap drawing`, () => {
    Object.entries(forms).forEach(([form, shape], n) => {
      // Each shape with six other letter boxes, so that all of them have their turn.
      const { houses, parts } = streetJob(place, shape, Array.from({ length: 6 }, (_, i) => boxes[(n * 6 + i) % boxes.length])).finish();
      houses.flat().forEach((one, i) => {
        assert.ok(sound(one), form);
        assert.ok(triangles(one) <= 2600, `${form}: ${triangles(one)} triangles`);
        assert.ok(sound(parts.flat()[i]), form);
      });
    });
  });
}

test('in every shape Pip walks on the path, from his place to each letter box', () => {
  for (const [form, { spots, way }] of Object.entries(SHAPES)) {
    spots.forEach((spot, i) => {
      for (const posting of Object.values(POSTINGS)) {
        for (const box of Object.values(BOXES)) {
          const { stop } = standAt(slitOf(spot, PLACES[i], box), spot.turn, posting);
          for (let k = 0; k <= 20; k += 1) {
            const [x, z] = [HOME.x + ((stop.x - HOME.x) * k) / 20, HOME.z + ((stop.z - HOME.z) * k) / 20];
            const [back, face] = way(x);
            assert.ok(z >= back - EDGE && z <= face, `${form}, to house ${i}: ${x.toFixed(2)}, ${z.toFixed(2)} is off the path`);
          }
          // And he stops well before the house and its bank.
          const [across, ahead] = [stop.x - PLACES[i], stop.z - (-0.6 + spot.z)];
          assert.ok(across * Math.sin(spot.turn) + ahead * Math.cos(spot.turn) > 1.3, `${form}: too near house ${i}`);
        }
      }
    });
  }
});

/** What every area's street must keep to: sound shapes, room for Pip in front of the houses, and few triangles. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { town } from '../../src/render/places/town.js';
import { village } from '../../src/render/places/village.js';

const triangles = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
const sound = (geometry) => geometry.attributes.position.array.every(Number.isFinite);

for (const [name, place] of Object.entries({ village, town })) {
  test(`${name}: six houses that stay behind Pip's way and are cheap to draw`, () => {
    assert.equal(place.walls.length, 6);
    assert.equal(place.roofs.length, 6);
    for (let kind = 0; kind < 6; kind += 1) {
      const house = place.house(kind);
      assert.ok(sound(house), `house ${kind} has a number that is none`);
      house.computeBoundingBox();
      assert.ok(house.boundingBox.max.z <= 0.76 + 1e-6, `house ${kind} reaches ${house.boundingBox.max.z}`);
      assert.ok(house.boundingBox.max.y <= place.high + 0.1, `house ${kind} is ${house.boundingBox.max.y} high`);
      assert.ok(triangles(house) <= 1800, `house ${kind} has ${triangles(house)} triangles`);
    }
  });

  test(`${name}: the ground is one cheap drawing`, () => {
    const ground = place.ground();
    assert.ok(sound(ground));
    assert.ok(triangles(ground) < 6000, `${triangles(ground)} triangles`);
  });
}

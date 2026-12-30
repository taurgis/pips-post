/** The letter boxes: there are enough, each fits every house and every way of posting, and each answers. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOXES } from '../../src/render/boxes/index.js';
import { createBag } from '../../src/render/scene/bag.js';

const triangles = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
const sized = (geometry) => { geometry.computeBoundingBox(); return geometry.boundingBox; };

test('there are more than twenty', () => assert.ok(Object.keys(BOXES).length >= 20));

for (const [name, box] of Object.entries(BOXES)) {
  test(`${name}: stands on the ground, fits beside its house, and is cheap to draw`, () => {
    const [body, part] = [box.body(), box.part()];
    for (const one of [body, part]) assert.ok(one.attributes.position.array.every(Number.isFinite));
    const { min, max } = sized(body);
    assert.ok(Math.abs(min.y) < 0.045, `it stands at ${min.y.toFixed(3)}`);
    assert.ok(max.y < 1.4, `${max.y.toFixed(2)} high`);
    assert.ok(min.x > -0.5 && max.x < 0.55, `from ${min.x.toFixed(2)} to ${max.x.toFixed(2)}`);
    assert.ok(max.z < 0.45, `reaches ${max.z.toFixed(2)}`);
    assert.ok(triangles(body) + triangles(part) <= 600, `${triangles(body) + triangles(part)} triangles`);
  });

  test(`${name}: its slit is on its front, at a height Pip can reach`, () => {
    const [high, ahead] = box.slit;
    assert.ok(high >= 0.6 && high <= 0.85, `${high} high`);
    // Whatever it is made of there ends at the slit: the letter goes in at the front.
    const { position } = box.body().attributes;
    let front = -1;
    for (let i = 0; i < position.count; i += 1) {
      if (Math.abs(position.getY(i) - high) < 0.09 && Math.abs(position.getX(i)) < 0.2) front = Math.max(front, position.getZ(i));
    }
    assert.ok(Math.abs(front - ahead) < 0.06, `the front is at ${front.toFixed(2)}, the slit at ${ahead}`);
  });

  test(`${name}: answers, without a jump, and does not come off`, () => {
    const pose = (k) => { const { turn = [0, 0, 0], lift = [0, 0, 0] } = box.move(k); return [...turn, ...lift]; };
    let most = 0;
    for (let i = 1; i <= 66; i += 1) {
      const [now, before] = [pose(i / 66), pose((i - 1) / 66)];
      now.forEach((value, n) => {
        assert.ok(Number.isFinite(value));
        assert.ok(Math.abs(value - before[n]) < 0.25, `jumps ${Math.abs(value - before[n]).toFixed(2)} at ${i}`);
        if (n > 2) assert.ok(Math.abs(value) < 0.45);
        most = Math.max(most, Math.abs(value - pose(0)[n]));
      });
    }
    assert.ok(most > 0.1, 'nothing is seen of it');
  });
}

test('a bag gives everything once before it starts again, and never the same twice in a row', () => {
  let seed = 7;
  const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const names = ['a', 'b', 'c', 'd'];
  const draw = createBag(names, dice);
  let last = '';
  for (let round = 0; round < 200; round += 1) {
    const out = names.map(() => {
      const one = draw();
      assert.notEqual(one, last);
      last = one;
      return one;
    });
    assert.deepEqual(out.sort(), names);
  }
});

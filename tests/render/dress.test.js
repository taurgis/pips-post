/**
 * The ground as High and Balanced draw it (`places/dress.js`): it counts on how a village begins its ground,
 * it adds few enough triangles, and no blade of grass stands on a path, a pond or paving.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES, TOWNS, VILLAGES } from '../../src/render/places/index.js';
import { BLOCKS, SHAPES } from '../../src/render/places/shapes.js';
import { dress } from '../../src/render/places/dress.js';
import { isGreen } from '../../src/render/places/grass.js';

const areas = [[TOWNS, BLOCKS], [CITIES, BLOCKS], [VILLAGES, SHAPES]];
const looks = areas.flatMap(([places, forms]) => Object.entries(places).map(([name, place]) => ({ name, place, forms: Object.values(forms) })));

/** The corners of triangle `t`. */
const corners = (geometry, t) => [0, 1, 2].map((i) => geometry.index.getX(t * 3 + i));

test('every ground begins with the field, which is laid anew in tiles', () => {
  for (const { name, place, forms } of looks) {
    for (const { way } of forms) {
      const raw = place.ground(way);
      const at = raw.attributes.position;
      for (let t = 0; t < 24; t += 1) {
        for (const p of corners(raw, t)) {
          assert.equal(at.getY(p), 0, name);
          assert.ok([45, 0].includes(Math.abs(at.getX(p))), `${name}: the field has a corner at ${at.getX(p)}`);
        }
      }
    }
  }
});

/** Whether (x, z) lies inside the triangle of these three points. */
function inside(x, z, at, [a, b, c]) {
  const [ax, az, bx, bz, cx, cz] = [at.getX(a), at.getZ(a), at.getX(b), at.getZ(b), at.getX(c), at.getZ(c)];
  const area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  if (Math.abs(area) < 1e-9) return false;
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / area;
  const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / area;
  return u > 1e-4 && v > 1e-4 && u + v < 1 - 1e-4;
}

/** The flat pieces that lie on the ground and are no grass: paths, water, paving. */
function bare(raw) {
  const at = raw.attributes.position;
  const colours = raw.attributes.color;
  const found = [];
  for (let t = 0; t < raw.index.count / 3; t += 1) {
    const points = corners(raw, t);
    const ys = points.map((p) => at.getY(p));
    const up = raw.attributes.normal.getY(points[0]) > 0.95;
    const [r, g, b] = [colours.getX(points[0]), colours.getY(points[0]), colours.getZ(points[0])];
    if (up && ys[0] > 1e-4 && ys[0] < 0.06 && Math.max(...ys) - Math.min(...ys) < 1e-4 && !isGreen({ r, g, b })) found.push(points);
  }
  return found;
}

test('no blade of grass stands on a path, a pond or paving', () => {
  let seen = 0;
  for (const { name, place, forms } of looks) {
    const { way } = forms[forms.length % 3];
    const raw = place.ground(way);
    const made = dress(raw, place, way);
    const at = made.attributes.position;
    const paved = bare(raw);
    const { high, balanced } = made.userData.counts;
    assert.equal(high, made.index.count, name);
    assert.ok(balanced <= high, name);
    // The blades are the last corners, three each; the first two are their foot.
    for (let p = at.count - made.userData.blades * 3; p < at.count; p += 3) {
      const [x, z] = [(at.getX(p) + at.getX(p + 1)) / 2, at.getZ(p)];
      const ground = at.getY(p);
      const under = paved.find((t) => raw.attributes.position.getY(t[0]) >= ground - 1e-5 && inside(x, z, raw.attributes.position, t));
      assert.equal(under, undefined, `${name}: a blade at ${x.toFixed(2)}, ${z.toFixed(2)}`);
      seen += 1;
    }
  }
  assert.ok(seen > 10000, `only ${seen} blades were looked at`);
});

test('a dressed ground is sound and adds little', () => {
  for (const { name, place, forms } of looks) {
    for (const { way } of forms) {
      const raw = place.ground(way);
      const made = dress(raw, place, way);
      assert.ok(made.attributes.position.array.every(Number.isFinite), name);
      assert.ok(made.attributes.color.array.every(Number.isFinite), name);
      const added = (made.index.count - raw.index.count) / 3;
      assert.ok(added < 11000, `${name}: ${added} triangles more`);
    }
  }
});

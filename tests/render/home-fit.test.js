/** On the start screen the whole house stands under the name: no roof, chimney or flag reaches out of its room. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { PLACE_OF, VILLAGES } from '../../src/render/places/index.js';
import { SHAPES } from '../../src/render/places/shapes.js';
import { streetJob } from '../../src/render/scene/ahead.js';
import { fitCamera } from '../../src/render/scene/fit.js';
import { peaksOf } from '../../src/render/scene/row.js';

/** The rooms of a phone upright and on its side, and of a tablet: `[wide, high, room]`. */
const SCREENS = [
  [375, 667, { left: 12, top: 180, right: 363, bottom: 465 }],
  [667, 375, { left: 12, top: 10, right: 340, bottom: 361 }],
  [1024, 768, { left: 12, top: 10, right: 530, bottom: 754 }],
];
const BOXES = Array.from({ length: 6 }, () => 'classic');
const HOUSE_Z = -0.6;

test('the highest point of every house is inside the room of the start screen', () => {
  const point = new Vector3();
  for (const [name, look] of Object.entries({ ...VILLAGES, town: PLACE_OF.town, city: PLACE_OF.city })) {
    const { houses } = streetJob(look, SHAPES.row, BOXES).finish();
    for (const house of houses[1]) {
      const at = house.getAttribute('position');
      for (const [wide, high, room] of SCREENS) {
        const camera = new PerspectiveCamera(22, wide / high, 1, 200);
        fitCamera(camera, [[-1.7, 0, 2.7], [1.7, 0, 2.7], [-1.7, look.high, HOUSE_Z], [1.7, look.high, HOUSE_Z], ...peaksOf(house, 0, HOUSE_Z, camera.fov)], room, wide, high);
        let top = Infinity;
        for (let i = 0; i < at.count; i += 1) {
          point.set(at.getX(i), at.getY(i), at.getZ(i) + HOUSE_Z).project(camera);
          top = Math.min(top, ((1 - point.y) / 2) * high);
        }
        assert.ok(top >= room.top - 1, `${name} at ${wide}x${high}: ${Math.round(room.top - top)} px too high`);
      }
    }
  }
});

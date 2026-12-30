/**
 * @file One row of three houses, each with a number plate and a letter box. The street has two rows, one
 * that comes and one that goes, and they are used again and again: nothing is made while a child plays.
 */

import { Group } from 'three';
import { merge } from 'pips-engine/look/geo.js';
import { boxShape, figure, flagShape } from './houses.js';
import { createPlate } from './plate.js';

/** Where the houses stand, from left to right. */
export const PLACES = [-2.35, 0, 2.35];
const HOUSE_Z = -0.6;
/** The box stands to the right of its door. */
export const BOX = { x: 0.62, z: 0.62 };
const HINGE = [0.24, 0.72, 0];
const DOWN = Math.PI / 2;

/**
 * The houses of a place, one of each kind, each with its letter box: one drawing for both, as the budget
 * of docs/architecture.md section 6 asks. @param {import('../places/village.js').Place} place
 */
export const houseShapes = (place) => place.walls.map((_, kind) => merge([place.house(kind), boxShape().translate(BOX.x, 0, BOX.z - HOUSE_Z)]));

/** The shapes that both rows share. @param {import('three').BufferGeometry[]} houses of the place that is shown first */
export const rowShapes = (houses) => ({ houses, flag: flagShape() });

/** @param {ReturnType<typeof rowShapes>} shapes */
export function createRow(shapes) {
  const group = new Group();
  const homes = PLACES.map((x) => {
    const home = new Group();
    const house = figure(shapes.houses[0]);
    house.position.z = HOUSE_Z;
    // Its dark line, which changes shape with it. Taken before the flag joins.
    const line = /** @type {any} */ (house.children[0]);
    const plate = createPlate();
    plate.mesh.position.set(0, 1.74, 0.42);
    // Turned up to the child a little, as the camera looks down.
    plate.mesh.rotation.x = -0.3;
    const flag = figure(shapes.flag);
    flag.position.set(BOX.x + HINGE[0], HINGE[1], BOX.z - HOUSE_Z + HINGE[2]);
    house.add(flag);
    home.position.x = x;
    home.add(house, plate.mesh);
    group.add(home);
    return { home, house, line, plate, flag };
  });
  let one = false;
  return {
    group,
    /** Only the house in the middle. */
    get one() { return one; },
    /** @param {string[]} texts three, or one @param {number} from which kinds of houses: any whole number */
    fill(texts, from) {
      one = texts.length === 1;
      homes.forEach(({ home, house, line, plate, flag }, i) => {
        home.visible = !one || i === 1;
        const shape = shapes.houses[(from + i) % shapes.houses.length];
        house.geometry = shape;
        line.geometry = shape;
        if (home.visible) plate.write(texts[one ? 0 : i]);
        flag.rotation.x = DOWN;
      });
    },
    /** @param {string} text on the one house */
    write: (text) => homes[1].plate.write(text),
    /** @param {number} place @param {number} up 0 down, 1 up */
    raise(place, up) {
      homes[place].flag.rotation.x = DOWN * (1 - up);
    },
    dispose() {
      for (const { plate } of homes) plate.dispose();
    },
  };
}

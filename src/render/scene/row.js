/**
 * @file One row of three houses, each with a number plate and a letter box. The street has two rows, one
 * that comes and one that goes, and they are used again and again: nothing is made while a child plays.
 */

import { Group } from 'three';
import { merge } from 'pips-engine/look/geo.js';
import { boxShape, figure, flagShape } from './houses.js';
import { createPlate } from './plate.js';
import { lamp } from './tap-fx.js';

/** Where the houses stand, from left to right. */
export const PLACES = [-2.35, 0, 2.35];
/** The middle of a house in a straight street. */
const HOUSE_Z = -0.6;
/** The box stands to the right of its door, so far before the middle of its house. */
const BOX = { x: 0.62, z: 1.22 };
const HINGE = [0.24, 0.72, 0];
const DOWN = Math.PI / 2;

/**
 * A point of the letter box of a house, in the world.
 * @param {import('../places/layouts.js').Spot} spot where its house stands
 * @param {number} x of that house's place in the street @param {number} [ahead] how far before the post
 */
export function atBox(spot, x, ahead = 0) {
  const [across, forward] = [BOX.x, BOX.z + ahead];
  const [cos, sin] = [Math.cos(spot.turn), Math.sin(spot.turn)];
  return { x: x + across * cos + forward * sin, z: HOUSE_Z + spot.z - across * sin + forward * cos };
}

/**
 * One house as a spot of a street wears it, with its letter box and the bank under it: one drawing for all,
 * as the budget of docs/architecture.md section 6 asks. Spot `i` only ever wears kind `i` or kind `i + 3`,
 * so a street needs six of them.
 * @param {import('../places/village.js').Place} place @param {import('../places/layouts.js').Spot} spot
 * @param {number} i the spot, from the left @param {number} turn 0 or 1: the streets take turns
 */
export const houseShape = (place, { y }, i, turn) => merge([
  place.house(i + turn * PLACES.length).translate(0, y, 0),
  ...(y ? place.base(y) : []),
  boxShape().translate(BOX.x, 0, BOX.z),
]);

/** What both rows share: the houses of the place that is shown, and where they stand.
 * @param {import('three').BufferGeometry[][]} houses @param {import('../places/shapes.js').Shape} shape */
export const rowShapes = (houses, shape) => ({ houses, spots: shape.spots, flag: flagShape() });

/** @param {ReturnType<typeof rowShapes>} shapes */
export function createRow(shapes) {
  const group = new Group();
  const homes = PLACES.map((x, i) => {
    const home = new Group();
    const house = figure(shapes.houses[i][0]);
    // Its dark line, which changes shape with it. Taken before the flag joins.
    const line = /** @type {any} */ (house.children[0]);
    const plate = createPlate();
    // Turned up to the child a little, as the camera looks down.
    plate.mesh.rotation.x = -0.3;
    const flag = figure(shapes.flag);
    flag.position.set(BOX.x + HINGE[0], HINGE[1], BOX.z + HINGE[2]);
    const lights = lamp();
    house.add(flag);
    home.add(house, plate.mesh, lights);
    group.add(home);
    return { x, home, house, line, plate, flag, lights, kind: i };
  });
  let one = false;
  return {
    group,
    /** Only the house in the middle. */
    get one() { return one; },
    /** @param {string[]} texts three, or one @param {number} count of streets so far: the houses take turns */
    fill(texts, count) {
      one = texts.length === 1;
      homes.forEach((entry, i) => {
        const { x, home, house, line, plate, flag } = entry;
        entry.kind = i + (count % 2) * PLACES.length;
        const spot = shapes.spots[i];
        home.position.set(x, 0, HOUSE_Z + spot.z);
        home.rotation.y = spot.turn;
        // The plate hangs above the door.
        plate.mesh.position.set(0, 1.74 + spot.y, 1.02);
        home.visible = !one || i === 1;
        const shape = shapes.houses[i][count % 2];
        house.geometry = shape;
        line.geometry = shape;
        if (home.visible) plate.write(texts[one ? 0 : i]);
        flag.rotation.x = DOWN;
      });
    },
    /** @param {string} text on the one house */
    write: (text) => homes[1].plate.write(text),
    /** What a tap on a house moves and lights. @param {number} place */
    home(place) {
      const at = one ? 1 : place;
      const { x, home, lights, kind } = homes[at];
      const spot = shapes.spots[at];
      return { home, lights, kind, x, y: spot.y, z: HOUSE_Z + spot.z, turn: spot.turn, shape: shapes.houses[at][kind < PLACES.length ? 0 : 1] };
    },
    /** @param {number} place @param {number} up 0 down, 1 up */
    raise(place, up) {
      homes[place].flag.rotation.x = DOWN * (1 - up);
    },
    dispose() {
      for (const { plate } of homes) plate.dispose();
    },
  };
}

/**
 * @file One row of three houses, each with a number plate and a letter box. The street has two rows, one
 * that comes and one that goes, and they are used again and again: nothing is made while a child plays.
 */

import { Group } from 'three';
import { merge } from 'pips-engine/look/geo.js';
import { houseShade } from './light.js';
import { setDown } from '../boxes/kit.js';
import { PITCH } from './fit.js';
import { figure } from './houses.js';
import { createPlate } from './plate.js';
import { lamp } from './tap-fx.js';

/** Where the houses stand, from left to right. */
export const PLACES = [-2.35, 0, 2.35];
/** The middle of a house in a straight street. */
export const HOUSE_Z = -0.6;
/** The box stands to the right of its door, so far before the middle of its house. */
const BOX = { x: 0.62, z: 1.22 };
/** It looks a little to its left, where Pip comes from. */
const YAW = -0.5;

/**
 * Where the slit of a letter box is in the world, and which way it looks.
 * @param {import('../places/layouts.js').Spot} spot where its house stands
 * @param {number} x of that house's place in the street @param {import('../boxes/kit.js').Box} box
 */
export function slitOf(spot, x, { slit: [high, ahead] }) {
  const face = spot.turn + YAW;
  const [cos, sin] = [Math.cos(spot.turn), Math.sin(spot.turn)];
  return {
    x: x + BOX.x * cos + BOX.z * sin + Math.sin(face) * ahead,
    y: high,
    z: HOUSE_Z + spot.z - BOX.x * sin + BOX.z * cos + Math.cos(face) * ahead,
    face,
  };
}

/**
 * One house as a spot of a street wears it, with its letter box and the bank under it: one drawing for all,
 * as the budget of docs/architecture.md section 6 asks. Spot `i` only ever wears kind `i` or kind `i + 3`,
 * so a street needs six of them.
 * @param {import('../places/village.js').Place} place @param {import('../places/layouts.js').Spot} spot
 * @param {number} i the spot, from the left @param {number} turn 0 or 1: the streets take turns
 * @param {import('../boxes/kit.js').Box} box
 */
export const houseShape = (place, { y }, i, turn, box) => merge([
  place.house(i + turn * PLACES.length).translate(0, y, 0),
  ...(y ? place.base(y) : []),
  setDown(box.body(), YAW, BOX.x, BOX.z),
]);

/**
 * The shapes of one street: for each spot what its house, its letter box and the part of that box that moves
 * are in the streets of turn 0 and of turn 1.
 * @typedef {Object} Loaded
 * @property {import('three').BufferGeometry[][]} houses @property {import('three').BufferGeometry[][]} parts
 * @property {import('../boxes/kit.js').Box[][]} boxes @property {import('three').BufferGeometry} ground
 * @property {import('three').BufferGeometry} [dressed] the ground of High and Balanced, once it is made
 */

/** What both rows share: what is shown, and where the houses stand.
 * @param {Loaded} loaded @param {import('../places/shapes.js').Shape} shape */
export const rowShapes = ({ houses, parts, boxes }, shape) => ({ houses, parts, boxes, spots: shape.spots });

/** Another shape for a figure and for the dark line round it. */
const wear = (mesh, geometry) => {
  mesh.geometry = geometry;
  mesh.children[0].geometry = geometry;
};

/**
 * The points of a house that stand highest on the screen. What is further back looks higher, more so in the
 * middle of the picture than at its top: so there is one for each of the two.
 * @param {import('three').BufferGeometry} house @param {number} x @param {number} z where it stands
 * @param {number} fov of the camera, in degrees
 */
export function peaksOf(house, x, z, fov) {
  const at = house.getAttribute('position');
  return [PITCH, PITCH - (fov * Math.PI) / 360].map((pitch) => {
    const height = (i) => at.getY(i) * Math.cos(pitch) - at.getZ(i) * Math.sin(pitch);
    let most = 0;
    for (let i = 1; i < at.count; i += 1) if (height(i) > height(most)) most = i;
    return [x, at.getY(most), z + at.getZ(most)];
  });
}

/** @param {ReturnType<typeof rowShapes>} shapes */
export function createRow(shapes) {
  const group = new Group();
  const homes = PLACES.map((x, i) => {
    const home = new Group();
    const house = figure(shapes.houses[i][0]);
    const plate = createPlate();
    plate.mesh.name = 'plate';
    // Turned up to the child a little, as the camera looks down.
    plate.mesh.rotation.x = -0.3;
    const part = figure(shapes.parts[i][0]);
    const stand = new Group();
    stand.position.set(BOX.x, 0, BOX.z);
    stand.rotation.y = YAW;
    stand.add(part);
    const lights = lamp();
    const shade = houseShade();
    home.add(house, stand, plate.mesh, lights, shade);
    group.add(home);
    return { x, home, house, plate, part, lights, shade, kind: i, box: shapes.boxes[i][0] };
  });
  let one = false;
  /** @param {(typeof homes)[number]} home @param {number} k 0 at rest, 1 the letter is in */
  function move({ part, box }, k) {
    const { turn = [0, 0, 0], lift = [0, 0, 0] } = box.move(k);
    part.position.set(box.at[0] + lift[0], box.at[1] + lift[1], box.at[2] + lift[2]);
    part.rotation.set(turn[0], turn[1], turn[2]);
  }
  return {
    group,
    /** Only the house in the middle. */
    get one() { return one; },
    /** @param {string[]} texts three, or one @param {number} count of streets so far: the houses take turns */
    fill(texts, count) {
      one = texts.length === 1;
      homes.forEach((each, i) => {
        const { x, home, house, plate, part } = each;
        const spot = shapes.spots[i];
        home.position.set(x, 0, HOUSE_Z + spot.z);
        home.rotation.y = spot.turn;
        // The plate hangs above the door.
        plate.mesh.position.set(0, 1.74 + spot.y, 1.02);
        home.visible = !one || i === 1;
        const turn = count % 2;
        each.kind = i + turn * PLACES.length;
        wear(house, shapes.houses[i][turn]);
        wear(part, shapes.parts[i][turn]);
        each.box = shapes.boxes[i][turn];
        move(each, 0);
        if (home.visible) plate.write(texts[one ? 0 : i]);
      });
    },
    /** @param {string} text on the one house */
    write: (text) => homes[1].plate.write(text),
    /** What a tap on a house moves and lights. @param {number} place */
    home(place) {
      const at = one ? 1 : place;
      const { x, home, lights, kind } = homes[at];
      const spot = shapes.spots[at];
      return { home, lights, kind, alone: one, x, y: spot.y, z: HOUSE_Z + spot.z, turn: spot.turn, shape: shapes.houses[at][kind < PLACES.length ? 0 : 1] };
    },
    /** Whether a soft shade lies under the houses. @param {boolean} on */
    shade(on) { for (const { shade } of homes) shade.visible = on; },
    /** What a finger can touch of each house: it, its number and its letter box. */
    solid: () => (one ? [] : homes.map(({ house, plate, part }) => [house, plate.mesh, part])),
    /** The highest points of a house on the screen. @param {number} place @param {number} fov of the camera */
    peaks: (place, fov) => peaksOf(homes[place].house.geometry, homes[place].x, homes[place].home.position.z, fov),
    /** The letter box of a house. @param {number} place */
    box: (place) => homes[place].box,
    /** That box answers: the letter is in. @param {number} place @param {number} k 0 to 1 */
    answer: (place, k) => move(homes[place], k),
    dispose() {
      for (const { plate } of homes) plate.dispose();
    },
  };
}

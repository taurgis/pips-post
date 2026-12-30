/**
 * @file The street: houses that slide in, Pip who brings the letter, and a camera that keeps them in the
 * room that the buttons leave. It knows no rules: app/game.js says what happens.
 */

import { Mesh, Raycaster, Plane, Vector2, Vector3 } from 'three';
import { sceneryMaterial } from 'pips-engine/look/materials.js';
import { createPip } from '../pip/Pip.js';
import { PLACE_OF, VILLAGES } from '../places/index.js';
import { fitCamera } from './fit.js';
import { figure, letterShape } from './houses.js';
import { BOX, createRow, houseShapes, PLACES, rowShapes } from './row.js';
import { createTrip } from './trip.js';

const HOME = { x: 0, z: 2.1, turn: 0.22 };
/** Where Pip stands, seen from the box: to its left, so that the child sees his face. He looks at the slit. */
const AT_BOX = { x: -0.74, z: 0.74 };
const TO_BOX = 2.2;
/** How far to the side the next street waits, and how long it takes to come. */
const AWAY = 12;
const SLIDE = 0.9;
const HURRY = 2.6;
/** What must always be seen: so far to each side, and the roofs of the place. */
const corners = (wide, high) => [[-wide, 0, 2.7], [wide, 0, 2.7], [-wide, high, -0.6], [wide, high, -0.6]];
/** With one house there is no need to show the empty places on both sides. */
const WIDE_ONE = 1.7;
/** A tap within this far of the middle of a house is a tap on it. */
const HALF = 1.17;
/** Where the letter hangs, seen from Pip's head: a little before and under his nose. */
const MOUTH = [0, -0.06, 0.5];
const SLIT = [0, 0.8, 0.26];
const CHEER_S = 2.6;
const SHAKE_S = 1.1;

const smooth = (k) => k * k * (3 - 2 * k);

/**
 * @param {ReturnType<typeof import('../engine/Engine.js').createEngine>} engine
 * @returns {import('../../contracts.js').Street}
 */
export function createStreet(engine) {
  const { scene, camera, canvas } = engine;
  let look = PLACE_OF.village;
  /** The shapes of each place that has been shown: made when it is first opened, and kept. */
  const made = new Map();
  const shapesOf = (of) => {
    if (!made.has(of)) made.set(of, { houses: houseShapes(of), ground: of.ground() });
    return made.get(of);
  };
  const shapes = rowShapes(shapesOf(look).houses);
  const rows = [createRow(shapes), createRow(shapes)];
  const ground = new Mesh(shapesOf(look).ground, sceneryMaterial);
  ground.receiveShadow = true;
  const letter = figure(letterShape());
  const pip = createPip({ preset: engine.preset });
  engine.setBackground(look.sky);
  scene.add(ground, rows[0].group, rows[1].group, letter, pip.group);
  pip.group.position.set(HOME.x, 0, HOME.z);
  pip.group.rotation.y = HOME.turn;
  rows[1].group.visible = false;

  let calm = false;
  let count = 0;
  /** 0 to 1 while a street comes in. */
  let slide = 1;
  let pace = 1;
  let mood = 0;
  /** After the last letter of a round his mouth is empty, until the next round. */
  let empty = false;
  /** @type {{ way: ReturnType<typeof createTrip>, place: number, done: () => void } | null} */
  let trip = null;
  let room = { left: 0, top: 0, right: engine.width, bottom: engine.height };
  const mouth = new Vector3();
  const slit = new Vector3();
  const ray = new Raycaster();
  /** The fronts of the houses. */
  const fronts = new Plane(new Vector3(0, 0, 1), 0);

  /** rows[0] is the street of now, rows[1] the one that goes. */
  function placeRows() {
    const k = smooth(slide);
    rows[0].group.position.x = AWAY * (1 - k);
    rows[1].group.position.x = -AWAY * k;
    rows[1].group.visible = slide < 1;
  }

  function fit() {
    engine.resize();
    fitCamera(camera, corners(rows[0].one ? WIDE_ONE : look.wide, look.high), room, engine.width, engine.height);
  }

  function pose(name, seconds) {
    pip.setPose(name);
    mood = seconds;
  }

  /** In his mouth; on its way into the box; or gone. @param {number} give */
  function placeLetter(give) {
    letter.visible = give < 1 && !empty;
    if (!letter.visible) return;
    const { head } = pip.bones;
    pip.group.updateMatrixWorld(true);
    head.localToWorld(mouth.fromArray(MOUTH));
    letter.position.copy(mouth);
    letter.rotation.set(0, pip.group.rotation.y, 0);
    if (give <= 0 || !trip) return;
    slit.set(PLACES[trip.place] + BOX.x + SLIT[0], SLIT[1], BOX.z + SLIT[2]);
    letter.position.lerp(slit, smooth(give));
    letter.position.y += Math.sin(give * Math.PI) * 0.35;
    letter.scale.setScalar(1 - 0.5 * give * give);
  }

  /** Whatever Pip was doing for the sum before, it is over: he is in his place, without a word of it. */
  function toPlace() {
    trip = null;
    mood = 0;
    pip.act(null);
    pip.setPose(null);
    pip.group.position.set(HOME.x, 0, HOME.z);
    pip.group.rotation.y = HOME.turn;
  }

  /** The next street slides in; null gives one house with a `?`. @param {number[] | null} numbers */
  function showNext(numbers) {
    toPlace();
    count += 1;
    empty = false;
    rows.reverse();
    rows[0].fill(numbers ? numbers.map(String) : ['?'], count * 3);
    rows[0].group.visible = true;
    // The first street is there at once.
    slide = calm || count === 1 ? 1 : 0;
    pace = 1;
    letter.scale.setScalar(1);
    placeRows();
    fit();
  }

  return {
    setArea(area, variant) {
      const wanted = (area === 'village' && VILLAGES[variant]) || PLACE_OF[area];
      if (wanted === look) return;
      look = wanted;
      const next = shapesOf(look);
      shapes.houses = next.houses;
      ground.geometry = next.ground;
      engine.setBackground(look.sky);
      // Another place does not slide in beside the old one: its first street is there at once.
      count = 0;
    },
    next: showNext,
    home() {
      showNext(null);
    },
    type: (text) => rows[0].write(text || '?'),
    bring(place, onDone) {
      const house = rows[0].one ? 1 : place;
      const stop = { x: PLACES[house] + BOX.x + AT_BOX.x, z: BOX.z + AT_BOX.z };
      pip.setPose(null);
      mood = 0;
      trip = { way: createTrip(HOME, stop, TO_BOX), place: house, done: onDone };
    },
    shake: () => pose('shake', SHAKE_S),
    cheer(tired) {
      empty = true;
      if (!tired) pose('cheer', CHEER_S);
    },
    hurry() {
      pace = HURRY;
      trip?.way.hurry();
    },
    houseAt(x, y) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(new Vector2(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2), camera);
      const hit = ray.ray.intersectPlane(fronts, mouth);
      return hit && !rows[0].one && slide >= 1 ? PLACES.findIndex((place) => Math.abs(place - hit.x) < HALF) : -1;
    },
    fit(next) {
      room = next;
      fit();
    },
    setCalm(next) {
      calm = next;
      pip.setCalm(calm);
    },
    get moving() { return slide < 1 || trip !== null; },
    get busy() { return slide < 1 || trip !== null || mood > 0 || pip.busy; },
    update(dt) {
      if (slide < 1) {
        slide = Math.min(1, slide + (dt * pace) / SLIDE);
        placeRows();
      }
      let give = 0;
      let done = null;
      if (trip) {
        const at = trip.way.step(dt);
        give = at.give ?? 0;
        pip.act(/** @type {any} */ (at.how), at.k, { x: at.x, y: 0, z: at.z, turn: at.turn, far: at.far ?? 0 });
        rows[0].raise(trip.place, smooth(give));
        if (at.over) done = trip;
      }
      if (mood > 0) {
        mood -= dt;
        if (mood <= 0) pip.setPose(null);
      }
      pip.update(dt);
      placeLetter(give);
      if (!done) return;
      trip = null;
      pip.act(null);
      done.done();
    },
    dispose() {
      for (const row of rows) row.dispose();
      for (const of of made.values()) for (const shape of [...of.houses, of.ground]) shape.dispose();
      for (const shape of [shapes.flag, letter.geometry]) shape.dispose();
      pip.dispose();
      scene.remove(ground, rows[0].group, rows[1].group, letter, pip.group);
    },
  };
}

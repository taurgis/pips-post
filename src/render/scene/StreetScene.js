/**
 * @file The street: houses that slide in, Pip who brings the letter, and a camera that keeps them in the
 * room that the buttons leave. It knows no rules: app/game.js says what happens.
 */

import { Mesh } from 'three';
import { sceneryMaterial } from 'pips-engine/look/materials.js';
import { createPip } from '../pip/Pip.js';
import { framesOf, POSTINGS } from '../pip/posting.js';
import { LOOKS, PLACE_OF } from '../places/index.js';
import { STREETS } from '../places/shapes.js';
import { createAhead, groundOf, shapesIn, streetJob } from './ahead.js';
import { createBag } from './bag.js';
import { createGlide, fitCamera } from './fit.js';
import { createGreet } from './greet.js';
import { createHit } from './hit.js';
import { createHomeLife } from './home-life.js';
import { createLetter } from './letter.js';
import { createLight } from './light.js';
import { createRow, HOUSE_Z, PLACES, rowShapes, slitOf } from './row.js';
import { createTaps, THOUGHT } from './tap-fx.js';
import { createTrip, HOME, standAt } from './trip.js';

/** The letter boxes when a test picks the village and not the boxes. */
const FIRST = ['frog', 'classic', 'birdhouse', 'robot', 'classic', 'toadstool'];
/** How far to the side the next street waits, and how long it takes to come. */
const AWAY = 12;
const SLIDE = 0.9;
const HURRY = 2.6;
/** What must always be seen: so far to each side, and the roofs of the place. */
const corners = (wide, high) => [[-wide, 0, 2.7], [wide, 0, 2.7], [-wide, high, -0.6], [wide, high, -0.6]];
/** How much further to the side a turned house reaches. */
const TURNED = 0.12;
/** With one house there is no need to show the empty places on both sides. */
const WIDE_ONE = 1.7;
/** From the middle of the thought over a wrong house to its top, with a little room. */
const THOUGHT_HALF = 0.45;
const CHEER_S = 2.6;
const SHAKE_S = 1.1;
const CLOSE_S = 0.7;

const smooth = (k) => k * k * (3 - 2 * k);

/**
 * @param {ReturnType<typeof import('../engine/Engine.js').createEngine>} engine
 * @param {{ area?: 'village'|'town'|'city' }} [start] where the child was: the start screen shows a house of it
 * @returns {import('../../contracts.js').Street}
 */
export function createStreet(engine, { area: first = 'village' } = {}) {
  const { scene, camera, canvas } = engine;
  /** The area that was played last. */
  let now = first;
  const ahead = createAhead(() => engine.preset !== 'saver');
  const start = ahead.first(first);
  let look = LOOKS[first][start.village];
  let shape = STREETS[first].row;
  /** The shapes of the one place that is shown. Sixteen villages may not fill an old iPad's memory. */
  let loaded = streetJob(look, shape, start.boxes).finish();
  /** Places that were left, until no house wears their shapes any more. */
  const left = [];
  const free = () => {
    for (const gone of left.splice(0)) for (const one of shapesIn(gone)) one.dispose();
  };
  const shapes = rowShapes(loaded, shape);
  const rows = [createRow(shapes), createRow(shapes)];
  const ground = new Mesh(loaded.ground, sceneryMaterial);
  ground.receiveShadow = true;
  const letter = createLetter();
  const pip = createPip({ preset: engine.preset });
  engine.setBackground(look.sky);
  scene.add(ground, rows[0].group, rows[1].group, letter.mesh, pip.group);
  pip.group.position.set(HOME.x, 0, HOME.z);
  pip.group.rotation.y = HOME.turn;
  rows[1].group.visible = false;
  const light = createLight(engine, pip.group);
  scene.add(light.shade);
  light.follow();
  engine.compile(light.shade);
  const taps = createTaps(scene, camera);
  engine.compile(taps.first);
  const life = createHomeLife();
  scene.add(life.group);
  const greet = createGreet(camera, canvas);

  let calm = false;
  /** The quality that the ground, the light and the soft shades are set to. */
  let drawn = '';
  let count = 0;
  /** 0 to 1 while a street comes in. */
  let slide = 1;
  let pace = 1;
  let mood = 0;
  /** After the last letter of a round his mouth is empty, until the next round. */
  let empty = false;
  /** 1 to 0 while the box of the start screen goes back to rest. */
  let closing = 0;
  /** How he posts the next letter. */
  const posting = createBag(Object.keys(POSTINGS), Math.random);
  /** @type {(import('./letter.js').Post & { way: ReturnType<typeof createTrip>, frames: any, place: number, done: () => void }) | null} */
  let trip = null;
  let room = { left: 0, top: 0, right: engine.width, bottom: engine.height };
  const hit = createHit(camera, canvas);
  const glide = createGlide(camera);

  /** rows[0] is the street of now, rows[1] the one that goes. */
  function placeRows() {
    const k = smooth(slide);
    rows[0].group.position.x = AWAY * (1 - k);
    rows[1].group.position.x = -AWAY * k;
    rows[1].group.visible = slide < 1;
  }

  /** The quality was chosen, or the engine stepped down: what this game adds to a picture goes with it. */
  function suit() {
    if (drawn === engine.preset) return;
    drawn = engine.preset;
    light.show(drawn);
    for (const row of rows) row.shade(drawn !== 'saver');
    ground.geometry = groundOf(loaded, look, shape, drawn);
  }

  function fit() {
    suit();
    engine.resize();
    // A house on a bank stands higher, and a turned one reaches a little further to the side.
    const up = Math.max(...shapes.spots.map((spot) => spot.y));
    const out = shapes.spots.some((spot) => spot.turn) ? TURNED : 0;
    const seen = corners(rows[0].one ? WIDE_ONE : look.wide + out, look.high + up);
    // Alone under the name of the game, or above a card, a house shows its whole roof, also the tallest.
    if (rows[0].one) seen.push(...rows[0].peaks(1, camera.fov));
    else if (room.whole) {
      seen.push(...PLACES.flatMap((_, i) => rows[0].peaks(i, camera.fov)));
      // And the thought that may hang over a house: it goes under no button either.
      seen.push(...shapes.spots.map((spot, i) => [PLACES[i], spot.y + THOUGHT.above.y + THOUGHT_HALF, HOUSE_Z + spot.z + THOUGHT.z]));
    }
    fitCamera(camera, seen, room, engine.width, engine.height);
  }

  /** Another place, or another village. */
  function show(next) {
    taps.stop();
    [look, shape] = [next.look, next.shape];
    left.push(loaded);
    loaded = next.loaded;
    Object.assign(shapes, rowShapes(loaded, shape));
    ground.geometry = groundOf(loaded, look, shape, engine.preset);
    engine.setBackground(look.sky);
    // It does not slide in beside the old one: its first street is there at once.
    count = 0;
  }

  function pose(name, seconds) {
    pip.setPose(name);
    mood = seconds;
  }

  /** Whatever Pip was doing for the sum before, it is over: he is in his place, without a word of it. */
  function toPlace() {
    taps.stop();
    trip = null;
    mood = 0;
    closing = 0;
    pip.act(null);
    pip.setPose(null);
    life.show(null);
    pip.group.position.set(HOME.x, 0, HOME.z);
    pip.group.rotation.y = HOME.turn;
  }

  /** The next street slides in; null gives one house with a `?`. @param {number[] | null} numbers */
  function showNext(numbers) {
    toPlace();
    count += 1;
    empty = false;
    rows.reverse();
    rows[0].fill(numbers ? numbers.map(String) : ['?'], count);
    rows[0].group.visible = true;
    free();
    // The first street is there at once.
    slide = calm || count === 1 ? 1 : 0;
    pace = 1;
    placeRows();
    glide.to(fit, false);
  }

  /**
   * Pip brings the letter to a house.
   * @param {number} place @param {() => void} onDone @param {string} [how] one of POSTINGS
   */
  function bring(place, onDone, how = calm ? 'nose' : posting()) {
    const house = rows[0].one ? 1 : place;
    const spot = shapes.spots[house];
    const slit = slitOf(spot, PLACES[house], rows[0].box(house));
    const way = POSTINGS[how];
    const { stop, toBox } = standAt(slit, spot.turn, way);
    pip.setPose(null);
    mood = 0;
    closing = 0;
    trip = { way: createTrip(HOME, stop, toBox, way), posting: way, slit, frames: framesOf(way, slit.y), place: house, done: onDone };
  }

  /** On the start screen he comes back with the next letter, and the box closes again. @param {() => void} onPosted */
  function post(onPosted) {
    bring(1, () => {
      closing = 1;
      onPosted();
    });
  }

  /** What a finger touches beside the one house of the start screen. */
  const under = (x, y) => (rows[0].one && slide >= 1 ? greet.at(x, y, { pip: pip.group.position, spot: shapes.spots[1], slit: slitOf(shapes.spots[1], PLACES[1], rows[0].box(1)) }) : null);

  return {
    setArea(area, village, form = 'row', boxes = FIRST) {
      now = area;
      // Every round has other letter boxes, another look of its area and another shape, unless a test says which.
      if (!village) {
        show(ahead.take(area));
        return;
      }
      const [place, wanted] = [LOOKS[area][village] ?? PLACE_OF[area], STREETS[area][form]];
      show({ look: place, shape: wanted, loaded: streetJob(place, wanted, boxes).finish() });
    },
    prepare: (areas) => areas.forEach(ahead.prepare),
    next: showNext,
    home() {
      showNext(null);
      life.show(look);
      ahead.prepare(now);
    },
    type: (text) => rows[0].write(text || '?'),
    bring,
    shake: () => pose('shake', SHAKE_S),
    cheer(tired) {
      empty = true;
      if (!tired) pose('cheer', CHEER_S);
      // The round is over: the next village is made now, a house at a time, so that "again" finds it ready.
      ahead.prepare(now);
    },
    hurry() {
      pace = HURRY;
      trip?.way.hurry();
    },
    houseAt(x, y) {
      if (slide < 1) return -1;
      // He sits before the houses: a finger on him is on him.
      const found = hit(x, y, [[pip.group], ...rows[0].solid()]);
      return found > 0 ? found - 1 : -1;
    },
    pet(x, y) {
      if (hit(x, y, [[pip.group]]) < 0) return false;
      // Which side of him the finger is on.
      const middle = canvas.getBoundingClientRect();
      const at = pip.group.position.clone().project(camera);
      pip.poke(x < middle.left + ((at.x + 1) / 2) * middle.width ? -1 : 1);
      return true;
    },
    under: (x, y) => under(x, y)?.who ?? null,
    greet(x, y, onPosted) {
      const found = under(x, y);
      if (!found) return null;
      if (found.who === 'pip') pip.poke(found.side);
      // On his way he only looks up.
      if (trip) return found.who;
      if (found.who === 'house') taps.start(rows[0].home(1), look, true, calm);
      else {
        const does = found.who === 'box' ? 'post' : greet.answer();
        if (does === 'post') post(onPosted);
        else if (!calm) pose(does === 'leap' ? 'cheer' : 'wave', CHEER_S);
      }
      return found.who;
    },
    poke(place, right) {
      if (slide >= 1) taps.start(rows[0].home(place), look, right, calm);
    },
    fit(next) {
      // A card over the street came or went: the view glides, unless less motion is asked.
      const soft = !calm && Boolean(next.whole) !== Boolean(room.whole);
      room = next;
      if (calm) glide.stop();
      glide.to(fit, soft);
    },
    setCalm(next) {
      calm = next;
      pip.setCalm(calm);
    },
    get moving() { return slide < 1 || trip !== null; },
    get busy() { return slide < 1 || trip !== null || closing > 0 || mood > 0 || pip.busy || taps.busy || glide.busy; },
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
        pip.act(/** @type {any} */ (at.how), at.k, /** @type {any} */ ({ x: at.x, y: at.y ?? 0, z: at.z, turn: at.turn, far: at.far ?? 0, frames: trip.frames }));
        rows[0].answer(trip.place, at.answer);
        // The letter goes to where the slit stands at rest.
        if (give > 0) taps.stop();
        if (at.over) done = trip;
      }
      glide.step(dt);
      if (closing > 0) {
        closing = Math.max(0, closing - dt / CLOSE_S);
        rows[0].answer(1, closing);
      }
      if (mood > 0) {
        mood -= dt;
        if (mood <= 0) pip.setPose(null);
      }
      pip.update(dt);
      suit();
      light.follow();
      taps.update(dt);
      life.update(dt, calm);
      letter.place(pip, trip, give, empty);
      if (!done) return;
      trip = null;
      pip.act(null);
      done.done();
    },
    dispose() {
      for (const row of rows) row.dispose();
      left.push(loaded);
      free();
      ahead.dispose();
      taps.dispose();
      life.dispose();
      letter.dispose();
      pip.dispose();
      scene.remove(ground, rows[0].group, rows[1].group, letter.mesh, pip.group, light.shade);
    },
  };
}

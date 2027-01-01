/**
 * @file The street of the next round, made ahead: a piece at a time while nothing is played, so that its
 * first sum does not hitch. While it is not known which area comes next, more than one is made. It picks the
 * letter boxes, the look of the area and the shape of the street, and knows what came last in each area.
 */

import { createWarmUp } from 'pips-engine/look/warm.js';
import { BOXES } from '../boxes/index.js';
import { dress, dressing } from '../places/dress.js';
import { LOOKS } from '../places/index.js';
import { pickLook } from '../places/pick.js';
import { STREETS } from '../places/shapes.js';
import { createBag } from './bag.js';
import { houseShape, PLACES } from './row.js';

/**
 * The shapes of one street, and the small jobs that make them: the ground, then each house with its letter box,
 * and for High and Balanced the dressed ground, in a few steps.
 * @param {import('../places/village.js').Place} look @param {import('../places/shapes.js').Shape} shape
 * @param {string[]} names of its six letter boxes: three for turn 0, three for turn 1
 * @param {boolean} [rich] whether the ground is dressed too; without it, `groundOf` does that if it is asked for
 */
export function streetJob(look, shape, names, rich = false) {
  /** @type {import('./row.js').Loaded} */
  const made = {
    houses: PLACES.map(() => []),
    parts: PLACES.map(() => []),
    boxes: PLACES.map((_, i) => [0, 1].map((turn) => BOXES[names[i + turn * PLACES.length]])),
    ground: null,
  };
  const jobs = [
    () => { made.ground = look.ground(shape.way); },
    ...shape.spots.flatMap((spot, i) => [0, 1].map((turn) => () => {
      const box = made.boxes[i][turn];
      made.houses[i][turn] = houseShape(look, spot, i, turn, box);
      made.parts[i][turn] = box.part();
    })),
  ];
  if (rich) {
    let steps = null;
    const dressOn = () => {
      steps ??= dressing(made.ground, look, shape.way);
      const { done, value } = steps.next();
      if (done) made.dressed = value || undefined;
      // Not ready: the same again, before anything else.
      else jobs.unshift(dressOn);
    };
    jobs.push(dressOn);
  }
  return {
    look,
    shape,
    jobs,
    /** What is left is made at once. */
    finish() {
      while (jobs.length) jobs.shift()();
      return made;
    },
  };
}

/**
 * The ground of a street as this quality draws it. Dressed now if that was not done ahead.
 * @param {import('./row.js').Loaded} loaded @param {import('../places/village.js').Place} look
 * @param {import('../places/shapes.js').Shape} shape @param {string} preset
 */
export function groundOf(loaded, look, shape, preset) {
  if (preset === 'saver') return loaded.ground;
  loaded.dressed ??= dress(loaded.ground, look, shape.way);
  const { high, balanced } = loaded.dressed.userData.counts;
  loaded.dressed.setDrawRange(0, preset === 'high' ? high : balanced);
  return loaded.dressed;
}

/** Everything of a street that the graphics chip holds. @param {import('./row.js').Loaded} loaded */
export const shapesIn = ({ houses, parts, ground, dressed }) => [...houses.flat(), ...parts.flat(), ground, ...(dressed ? [dressed] : [])];

/** @param {() => boolean} [rich] whether the ground of a street made now is to be dressed */
export function createAhead(rich = () => false) {
  /** What each area had last; its look is called `village`, as in the first one. */
  const had = { village: { village: '', shape: 'row' }, town: { village: '', shape: 'row' }, city: { village: '', shape: 'row' } };
  const box = createBag(Object.keys(BOXES), Math.random);
  /** By area. @type {Map<string, ReturnType<typeof streetJob> & { name: typeof had.village, warm: ReturnType<typeof createWarmUp> }>} */
  const made = new Map();

  /** What was made and never shown goes: an old iPad has no memory to keep every place. */
  function drop() {
    for (const job of made.values()) {
      job.warm.stop();
      job.jobs.length = 0;
      for (const one of shapesIn(job.finish())) one?.dispose();
    }
    made.clear();
  }

  /** Starts on a street of this area, if that has not begun. @param {string} area */
  function prepare(area) {
    if (made.has(area)) return;
    const name = pickLook(had[area], Math.random, LOOKS[area]);
    const [look, shape] = [LOOKS[area][name.village], STREETS[area][name.shape]];
    const job = streetJob(look, shape, Array.from({ length: 6 }, box), rich());
    const warm = createWarmUp(function* steps() {
      // Taken only when it runs: what `take` finds still waiting, it makes itself.
      while (job.jobs.length) yield () => job.jobs.shift()?.();
    });
    made.set(area, { ...job, name, warm });
    warm.start();
  }

  return {
    prepare,
    /**
     * What the start screen shows: a look of the area and other letter boxes each time the game opens. The first
     * round gets others again.
     * @param {string} area
     */
    first(area) {
      had[area] = { village: pickLook(had[area], Math.random, LOOKS[area]).village, shape: 'row' };
      return { village: had[area].village, boxes: Array.from({ length: 6 }, box) };
    },
    /** The street of the round that starts now. @param {string} area */
    take(area) {
      prepare(area);
      const job = made.get(area);
      made.delete(area);
      drop();
      job.warm.stop();
      had[area] = job.name;
      return { look: job.look, shape: job.shape, loaded: job.finish() };
    },
    dispose: drop,
  };
}

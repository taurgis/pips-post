/**
 * @file The street of the next round, made ahead: a piece at a time while nothing is played, so that its
 * first sum does not hitch. It picks the letter boxes, and in the Village also the village and the shape,
 * and knows what came last.
 */

import { createWarmUp } from 'pips-engine/look/warm.js';
import { BOXES } from '../boxes/index.js';
import { PLACE_OF, VILLAGES } from '../places/index.js';
import { pickLook } from '../places/pick.js';
import { SHAPES } from '../places/shapes.js';
import { createBag } from './bag.js';
import { houseShape, PLACES } from './row.js';

/**
 * The shapes of one street, and the small jobs that make them: the ground, then each house with its letter box.
 * @param {import('../places/village.js').Place} look @param {import('../places/shapes.js').Shape} shape
 * @param {string[]} names of its six letter boxes: three for turn 0, three for turn 1
 */
export function streetJob(look, shape, names) {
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
  return {
    look,
    shape,
    jobs,
    /** What is left is made at once. */
    finish() {
      for (const job of jobs.splice(0)) job();
      return made;
    },
  };
}

/** Everything of a street that the graphics chip holds. @param {import('./row.js').Loaded} loaded */
export const shapesIn = ({ houses, parts, ground }) => [...houses.flat(), ...parts.flat(), ground];

export function createAhead() {
  let last = { village: '', shape: 'row' };
  const box = createBag(Object.keys(BOXES), Math.random);
  /** @type {(ReturnType<typeof streetJob> & { area: string, name: typeof last, warm: ReturnType<typeof createWarmUp> }) | null} */
  let next = null;

  /** What was made and never shown goes. */
  function drop() {
    if (!next) return;
    next.warm.stop();
    next.jobs.length = 0;
    for (const one of shapesIn(next.finish())) one?.dispose();
    next = null;
  }

  /** Starts on the next round's street, if that has not begun. @param {string} area */
  function prepare(area) {
    if (next?.area === area) return;
    drop();
    const name = area === 'village' ? pickLook(last, Math.random) : last;
    const [look, shape] = area === 'village' ? [VILLAGES[name.village], SHAPES[name.shape]] : [PLACE_OF[area], SHAPES.row];
    const job = streetJob(look, shape, Array.from({ length: 6 }, box));
    const warm = createWarmUp(function* steps() {
      // Taken only when it runs: what `take` finds still waiting, it makes itself.
      while (job.jobs.length) yield () => job.jobs.shift()?.();
    });
    next = { ...job, area, name, warm };
    warm.start();
  }

  return {
    prepare,
    /**
     * What the start screen shows: another village and other letter boxes each time the game opens. The first
     * round gets others again.
     * @param {string} area
     */
    first(area) {
      if (area === 'village') last = { village: pickLook(last, Math.random).village, shape: 'row' };
      return { village: last.village, boxes: Array.from({ length: 6 }, box) };
    },
    /** The street of the round that starts now. @param {string} area */
    take(area) {
      prepare(area);
      const job = next;
      next = null;
      job.warm.stop();
      last = job.name;
      return { look: job.look, shape: job.shape, loaded: job.finish() };
    },
    dispose: drop,
  };
}

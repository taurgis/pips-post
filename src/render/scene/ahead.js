/**
 * @file The street of the next round in the Village, made ahead: a piece at a time while nothing is played,
 * so that its first sum does not hitch. It picks the village and the shape, and knows what came last.
 */

import { createWarmUp } from 'pips-engine/look/warm.js';
import { VILLAGES } from '../places/index.js';
import { pickLook } from '../places/pick.js';
import { SHAPES } from '../places/shapes.js';
import { houseShape, PLACES } from './row.js';

/**
 * The shapes of one street, and the small jobs that make them: the ground, then each house.
 * @param {import('../places/village.js').Place} look @param {import('../places/shapes.js').Shape} shape
 */
export function streetJob(look, shape) {
  const made = { houses: PLACES.map(() => []), ground: null };
  const jobs = [
    () => { made.ground = look.ground(shape.way); },
    ...shape.spots.flatMap((spot, i) => [0, 1].map((turn) => () => { made.houses[i][turn] = houseShape(look, spot, i, turn); })),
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

export function createAhead() {
  let last = { village: 'meadow', shape: 'row' };
  /** @type {(ReturnType<typeof streetJob> & { name: typeof last, warm: ReturnType<typeof createWarmUp> }) | null} */
  let next = null;

  /** Starts on the next round's street, if that has not begun. */
  function prepare() {
    if (next) return;
    const name = pickLook(last, Math.random);
    const job = streetJob(VILLAGES[name.village], SHAPES[name.shape]);
    const warm = createWarmUp(function* steps() {
      // Taken only when it runs: what `take` finds still waiting, it makes itself.
      while (job.jobs.length) yield () => job.jobs.shift()?.();
    });
    next = { ...job, name, warm };
    warm.start();
  }

  return {
    prepare,
    /** The street of the round that starts now. */
    take() {
      prepare();
      const job = next;
      next = null;
      job.warm.stop();
      last = job.name;
      return { look: job.look, shape: job.shape, loaded: job.finish() };
    },
    /** What was made and never shown goes too. */
    dispose() {
      if (!next) return;
      next.warm.stop();
      next.jobs.length = 0;
      const { houses, ground } = next.finish();
      for (const one of [...houses.flat(), ground]) one?.dispose();
      next = null;
    },
  };
}

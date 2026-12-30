/**
 * @file Two tabs, one save. What another tab stored is taken over whole; only what this tab changed
 * and has not stored yet is laid on top of it. Stamps are put together, rounds takes the higher
 * number, and kept is merged for each step apart.
 */

import { STEPS } from '../core/steps.js';

/** Whether two values of a save are the same. */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {import('../platform/store.js').Save} base what this tab last read or wrote
 * @param {import('../platform/store.js').Save} ours the save as it is here
 * @param {import('../platform/store.js').Save} theirs what another tab stored
 * @returns {import('../platform/store.js').Save}
 */
export function mergeSaves(base, ours, theirs) {
  const merged = { ...theirs };
  for (const [field, value] of Object.entries(ours)) {
    if (!same(value, base[field])) merged[field] = value;
  }
  // Stamps are put together: a stamp neither tab earned is not lost.
  merged.stamps = [...new Set([...theirs.stamps, ...ours.stamps])];
  // Rounds takes the higher number for each step.
  merged.rounds = Object.fromEntries(STEPS.map(({ id }) => (
    [id, Math.max(ours.rounds[id] ?? 0, theirs.rounds[id] ?? 0)]
  )).filter(([, n]) => n > 0));
  // Kept is merged for each step apart, in the same way as a field.
  merged.kept = Object.fromEntries(STEPS.map(({ id }) => (
    [id, same(ours.kept[id], base.kept[id]) ? theirs.kept[id] : ours.kept[id]]
  )).filter(([, list]) => list !== undefined));
  return merged;
}

/**
 * @file Two tabs, one save: the fields that both tabs may add to. Every other field goes to the tab
 * that changed it (pips-engine's `app/merge.js`).
 */

import { createMerge, mergeList, same } from 'pips-engine/app/merge.js';
import { mergeLog } from 'pips-engine/platform/play-log.js';

/**
 * Lays a field of one value for each step together, step by step: what this tab did not change goes to
 * the other tab, also when it is gone there because somebody started again.
 * @param {(base: any, ours: any, theirs: any) => any} changed what stands when this tab changed the step
 */
const byStep = (changed) => (base = {}, ours = {}, theirs = {}) => Object.fromEntries(
  Object.keys({ ...theirs, ...ours })
    .map((step) => [step, same(ours[step], base[step]) ? theirs[step] : changed(base[step], ours[step], theirs[step])])
    .filter(([, value]) => value !== undefined),
);

export const mergeSaves = createMerge({
  counts: 'levels',
  fields: {
    stamps: mergeList,
    // The higher number. After starting again in the other tab, only what was played here since.
    rounds: byStep((base = 0, ours = 0, theirs = 0) => (theirs < base ? theirs + ours - base : Math.max(ours, theirs))),
    kept: byStep((_base, ours) => ours),
    recent: byStep((_base, ours) => ours),
    playLog: mergeLog,
  },
});

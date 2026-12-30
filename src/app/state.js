/**
 * @file The save as it is now, and what a round brings. Only this file stores it
 * (`platform/store.js` itself writes a reset and an import). What has to hear about a
 * change, and another tab's save, are pips-engine's.
 */

import { applyPreferences } from 'pips-engine/app/preferences.js';
import { createState as createSaveState } from 'pips-engine/app/state.js';
import { loadStore, readStored, saveStore, watchStore } from '../platform/store.js';
import { addRecent } from '../core/recent.js';
import { stepOf } from '../core/steps.js';
import { mergeSaves } from './merge-saves.js';

/**
 * @param {Parameters<typeof applyPreferences>[2]} parts the sound and the street
 * @param {{ onApplied(save: import('../platform/store.js').Save): void, onTakenOver?(): void }} hooks
 *   `onApplied` hears of every change, `onTakenOver` after it when another tab's save came in
 */
export function createState(parts, { onApplied, onTakenOver }) {
  const state = createSaveState({
    store: { loadStore, readStored, saveStore, watchStore },
    merge: mergeSaves,
    prefer: (save, previous) => applyPreferences(save, previous, parts),
    // This game sends no crash reports.
    crash: () => ({ apply() {} }),
    onApplied,
    onTakenOver,
  });

  /** Another tab may have changed the save: work from what is there now. @param {() => object} patch */
  const onFresh = (patch) => {
    state.fresh();
    state.change(patch());
  };

  return Object.assign(state, {
    /** @param {string} step @param {import('../contracts.js').Way} way @param {import('../contracts.js').InARow} inARow */
    chose: (step, way, inARow) => onFresh(() => ({ step, way, inARow })),
    /** @param {import('../contracts.js').Way} way @param {import('../contracts.js').InARow} inARow */
    chooses: (way, inARow) => onFresh(() => ({ way, inARow })),
    /** The sums of this step to ask again, and how the first try went. @param {string} step @param {string[]} keys
     *   @param {boolean | 'help' | null} atOnce null: not a first try */
    keepSums: (step, keys, atOnce) => onFresh(() => ({
      kept: { ...state.save.kept, [step]: keys },
      ...(atOnce !== null && { recent: { ...state.save.recent, [step]: addRecent(state.save.recent[step], atOnce) } }),
    })),
    /** The line about a break waits to be read: until then the next round offers it again. @param {boolean} owed */
    breakOwed: (owed) => onFresh(() => ({
      playToday: { ...state.save.playToday, sinceBreak: owed ? state.save.parental.breakEvery : 0 },
    })),
    /** A round is done. A mix counts for none of its steps. @param {string} step @param {boolean} stamp */
    finished(step, stamp) {
      if (!stepOf(step)) return;
      onFresh(() => ({
        rounds: { ...state.save.rounds, [step]: (state.save.rounds[step] ?? 0) + 1 },
        stamps: stamp && !state.save.stamps.includes(step) ? [...state.save.stamps, step] : state.save.stamps,
      }));
    },
  });
}

/** @file What the game remembers. The only part that asks the store. */

import { createStore } from '../platform/store.js';

/** @param {ReturnType<typeof createStore>} [store] tests hand in their own */
export function createState(store = createStore()) {
  let save = store.load();
  const change = (part) => {
    save = { ...save, ...part };
    store.store(save);
  };
  return {
    /** @returns {import('../platform/store.js').Save} */
    get: () => save,
    /** @param {string} step @param {import('../contracts.js').Way} way */
    chose: (step, way) => change({ step, way }),
    /** The sums of this step to ask again. @param {string} step @param {string[]} keys */
    keep: (step, keys) => change({ kept: { ...save.kept, [step]: keys } }),
    /** @param {boolean} muted */
    mute: (muted) => change({ muted }),
    /** A round is done. @param {string} step @param {boolean} stamp */
    finished(step, stamp) {
      change({
        rounds: { ...save.rounds, [step]: (save.rounds[step] ?? 0) + 1 },
        stamps: stamp && !save.stamps.includes(step) ? [...save.stamps, step] : save.stamps,
      });
    },
  };
}

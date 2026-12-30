/** @file What the game remembers. The only part that asks the store. */

import { createStore } from '../platform/store.js';
import { mergeSaves } from './merge-saves.js';

/** Whether two saves say the same. */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {ReturnType<typeof createStore>} [store] tests hand in their own
 * @param {Pick<Window, 'addEventListener'>} [win] the window, for the `storage` event; tests hand in their own
 */
export function createState(store = createStore(), win = globalThis.window) {
  let save = store.load();
  /** What this tab last read or wrote, to notice another tab's write. */
  let base = save;
  /** Something was kept that is not stored yet. */
  let unstored = false;
  const listeners = new Set();

  /** Tell everyone who listens that the save changed. */
  const emit = () => listeners.forEach((listener) => listener(save));

  /**
   * Read what is stored. When it is not what this tab wrote last, another tab
   * wrote too: merge the two, so that neither tab's stamps are lost.
   * @returns {boolean} whether another tab's save came in
   */
  function catchUp() {
    const stored = store.load();
    if (same(stored, base)) return false;
    save = mergeSaves(base, save, stored);
    base = stored;
    return true;
  }

  /** Write the save, after catching up with what another tab stored. */
  function write() {
    const takenOver = catchUp();
    unstored = false;
    if (store.store(save)) {
      // The store sanitizes: what is stored is what this tab holds from now on.
      save = store.load();
      base = save;
    }
    if (takenOver) emit();
    return takenOver;
  }

  // Another tab wrote: catch up and tell the listeners.
  win?.addEventListener('storage', () => {
    if (catchUp()) emit();
  });

  /** Store these fields and tell the listeners. @param {Partial<import('../platform/store.js').Save>} part */
  const change = (part) => {
    save = { ...save, ...part };
    write();
    emit();
  };

  return {
    /** @returns {import('../platform/store.js').Save} */
    get save() { return save; },
    /** @returns {import('../platform/store.js').Save} */
    get: () => save,
    /** @param {Partial<import('../platform/store.js').Save>} patch the settings to change */
    change,
    /**
     * Hold these fields until `store()`: for what changes often and shows nowhere by itself.
     * @param {Partial<import('../platform/store.js').Save>} patch
     */
    keep(patch) {
      save = { ...save, ...patch };
      unstored = true;
    },
    /** Write what was kept, if anything. */
    store() {
      if (unstored) write();
    },
    /**
     * Listen to a change of the save, also one from another tab.
     * @param {(save: import('../platform/store.js').Save) => void} listener
     * @returns {() => void} stops listening
     */
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** @param {string} step @param {import('../contracts.js').Way} way */
    chose: (step, way) => change({ step, way }),
    /** The sums of this step to ask again. @param {string} step @param {string[]} keys */
    keepSums: (step, keys) => change({ kept: { ...save.kept, [step]: keys } }),
    /** @param {boolean} muted */
    mute: (muted) => change({ muted }),
    /** Starting again: the progress goes, the settings stay. */
    reset() {
      change(store.reset(save));
    },
    /** A round is done. @param {string} step @param {boolean} stamp */
    finished(step, stamp) {
      change({
        rounds: { ...save.rounds, [step]: (save.rounds[step] ?? 0) + 1 },
        stamps: stamp && !save.stamps.includes(step) ? [...save.stamps, step] : save.stamps,
      });
    },
  };
}

/** @file What the tests share: dice that repeat, a storage that is not the browser's, and a state on it. */
import { installBrowser } from 'pips-engine/testing/fake-browser.js';
import { createState } from '../../src/app/state.js';

/** The game's state on a device of its own. */
export function newState() {
  installBrowser();
  return createState({ audio: { setVolumes() {}, setMuted() {} }, board: null }, { onApplied() {} });
}

/** The same numbers every time. @param {number} seed */
export const dice = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** As `localStorage`, in memory. @param {Record<string, string>} [start] */
export function memory(start = {}) {
  const held = new Map(Object.entries(start));
  return {
    held,
    getItem: (key) => held.get(key) ?? null,
    setItem: (key, value) => { held.set(key, String(value)); },
  };
}

/** @file What the tests share: dice that repeat, and a storage that is not the browser's. */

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

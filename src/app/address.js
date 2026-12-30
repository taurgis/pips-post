/** @file What the address asks for, as in `#times-7`, `#times-7/type` to type the answer, or `#plus-20+times-5` for a mix. */

import { practiceOf } from '../core/steps.js';

/**
 * @param {string} hash `location.hash`
 * @returns {{ step: string, way: import('../contracts.js').Way } | null} null: no valid step, the start screen opens
 */
export function wanted(hash) {
  const [asked, way] = hash.slice(1).split('/');
  const step = practiceOf(asked.split('+'));
  if (step) return { step, way: /** @type {import('../contracts.js').Way} */ (way === 'type' ? 'type' : 'pick') };
  return null;
}

/**
 * Take the step off the address once its round is on: going back through the history then never starts it
 * again. Until then it stays, so that a reload asks for it again (also with today's time used up).
 * @param {{ location: { hash: string, pathname: string, search: string },
 *   history: { state: any, replaceState(state: any, title: string, url: string): void } }} win
 */
export function clearAddress({ location, history }) {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
}

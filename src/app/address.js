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

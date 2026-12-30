/** @file What the address asks for, as in `#times-7`, or `#times-7/type` to type the answer. */

import { stepOf } from '../core/steps.js';

/**
 * @param {string} hash `location.hash`
 * @returns {{ step: string, way: import('../contracts.js').Way } | null} null: no valid step, the start screen opens
 */
export function wanted(hash) {
  const [step, way] = hash.slice(1).split('/');
  if (stepOf(step)) return { step, way: /** @type {import('../contracts.js').Way} */ (way === 'type' ? 'type' : 'pick') };
  return null;
}

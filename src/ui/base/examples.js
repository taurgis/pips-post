/** @file One example sum per step, for who cannot read its name: on Choose sums and under Play. Here, not in i18n/sums.js:
 * the import rules (docs/architecture.md section 3) let i18n/ import no core/, and this needs sumOf. */

import { sumOf } from '../../core/steps.js';
import { sumText, wholeSum } from '../../i18n/sums.js';

/** One sum that shows what a step is about, for who cannot read its name. */
const EXAMPLES = {
  'plus-10': 'plus 3 4', 'minus-10': 'minus 7 2', 'fill-10': 'fill 7 10', 'fill-20': 'fill 8 14',
  'plus-20-easy': 'plus 13 4', 'minus-20-easy': 'minus 17 4', 'plus-20': 'plus 8 6', 'minus-20': 'minus 13 7',
  'plus-100-easy': 'plus 42 35', 'minus-100-easy': 'minus 68 25', 'plus-100': 'plus 47 28', 'minus-100': 'minus 63 27',
  'times-2': 'times 3 2', 'times-10': 'times 3 10', 'times-5': 'times 3 5', 'times-4': 'times 3 4', 'times-3': 'times 6 3',
  'divide-2': 'divide 8 2', 'divide-10': 'divide 30 10', 'divide-5': 'divide 15 5', 'divide-4': 'divide 12 4', 'divide-3': 'divide 18 3',
  'divide-2-5-10': 'divide 20 5',
  'times-8': 'times 4 8', 'times-6': 'times 7 6', 'times-9': 'times 5 9', 'times-7': 'times 6 7',
  'times-all': 'times 7 8', 'divide-all': 'divide 56 7', rest: 'rest 17 5',
  'times-10-100': 'times 6 100', 'divide-10-100': 'divide 340 10',
  'plus-1000-easy': 'plus 250 300', 'minus-1000-easy': 'minus 780 500', 'plus-1000': 'plus 470 280', 'minus-1000': 'minus 840 260',
};

/** "8 + 6", or "7 + ? = 10" where the open place is not at the end. @param {string} id of a step */
export function exampleOf(id) {
  const sum = sumOf(EXAMPLES[id]);
  return sum.op === 'fill' ? wholeSum(sum, '?') : sumText(sum).before.split(' =')[0];
}

/** The signs of a mix, as in "+ −". @param {string} practice */
export const signsOf = (practice) => [...new Set(practice.split('+').map((id) => exampleOf(id).split(' ')[1]))].join('\u2003');

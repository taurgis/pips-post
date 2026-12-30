/** @file One example sum per step, for who cannot read its name. Here, not in i18n/sums.js:
 * the import rules (docs/architecture.md section 3) let i18n/ import no core/, and this needs sumOf. */

import { sumOf } from '../../core/steps.js';
import { sumText } from '../../i18n/sums.js';

/** One sum that shows what a step is about, for who cannot read its name. */
const EXAMPLES = {
  'plus-10': 'plus 3 4', 'minus-10': 'minus 7 2', 'plus-20': 'plus 8 6', 'minus-20': 'minus 13 7',
  'plus-100': 'plus 47 28', 'minus-100': 'minus 63 27',
  'times-2': 'times 3 2', 'times-10': 'times 3 10', 'times-5': 'times 3 5', 'times-4': 'times 3 4', 'times-3': 'times 6 3',
  'divide-2-5-10': 'divide 20 5', 'times-all': 'times 7 8', 'divide-all': 'divide 56 7', rest: 'rest 17 5',
  'times-10-100': 'times 6 100', 'plus-1000': 'plus 470 280', 'minus-1000': 'minus 840 260',
};

/** "8 + 6". @param {string} id of a step */
export const exampleOf = (id) => sumText(sumOf(EXAMPLES[id])).split(' =')[0];

/** The signs of a mix, as in "+ −". @param {string} practice */
export const signsOf = (practice) => [...new Set(practice.split('+').map((id) => exampleOf(id).split(' ')[1]))].join('\u2003');

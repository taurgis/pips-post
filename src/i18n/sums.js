/** @file A sum and a step in the language of now. The answer comes after the text of a sum. */

import { getLocale, registerMessages, t } from './index.js';
import messages from './sums-messages.js';

registerMessages('sums', messages);

/**
 * The signs of a sum. Schools differ per country, and a child is confused by the wrong sign.
 * A language that is not here takes the English ones; tasks T22 to T24 fill the table (docs/design.md section 8).
 * @type {Record<string, { plus: string, minus: string, times: string, divide: string }>}
 *
 * Exported for the tests alone.
 */
// fallow-ignore-next-line unused-export
export const SIGNS = {
  en: { plus: '+', minus: '−', times: '×', divide: '÷' },
  nl: { plus: '+', minus: '−', times: '×', divide: ':' },
};

/** @param {string} id of a step in core/steps.js */
export function stepName(id) {
  const table = /^times-(\d+)$/.exec(id);
  return table ? t('sums.step.times', { n: table[1] }) : t(`sums.step.${id}`);
}

const signsNow = () => SIGNS[getLocale()] ?? SIGNS.en;

/** The tip of core/hint.js in words. A tip may name a sign, which differs per country. */
export const tipText = ({ key, vars }) => t(`sums.${key}`, { times: signsNow().times, ...vars });

/** "17 : 5 = 3 rest", and the answer comes after it. @param {import('../contracts.js').Sum} sum */
export function sumText({ op, a, b, whole }) {
  const signs = signsNow();
  const start = `${a} ${signs[op === 'rest' ? 'divide' : op]} ${b} =`;
  return op === 'rest' ? `${start} ${whole} ${t('sums.sum.rest')}` : start;
}

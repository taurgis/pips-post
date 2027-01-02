/** @file A sum and a step in the language of now. The answer comes after the text of a sum. */

import { getLocale, registerMessages, t } from './index.js';
import messages from './sums-messages.js';

registerMessages('sums', messages);

/** Whether the sums and the tips are written in the language of now; in another they come in English. */
export const sumsWritten = () => Object.prototype.hasOwnProperty.call(messages, getLocale());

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

/** @param {string} id of a step or a mix in core/steps.js */
export function stepName(id) {
  if (id.includes('+')) return t('sums.step.mixed');
  const [, kind, n] = /^(times|divide)-(\d+)$/.exec(id) ?? [];
  return kind ? t(`sums.step.${kind}`, { n }) : t(`sums.step.${id}`);
}

const signsNow = () => SIGNS[getLocale()] ?? SIGNS.en;

/** The tip of core/hint.js in words. A tip may name a sign, which differs per country. */
export const tipText = ({ key, vars }) => t(`sums.${key}`, { times: signsNow().times, ...vars });

/**
 * A sum on both sides of its open place: "8 + 6 =" and "", "7 +" and "= 10", "17 : 5 =" and "rest 2".
 * @param {import('../contracts.js').Sum} sum
 * @returns {{ before: string, after: string }}
 */
export function sumText({ op, a, b, whole, left }) {
  const signs = signsNow();
  if (op === 'fill') return { before: `${a} ${signs.plus}`, after: `= ${b}` };
  if (op === 'whole') return { before: `${a} ${signs.divide} ${b} =`, after: `${t('sums.sum.rest')} ${left}` };
  const start = `${a} ${signs[op === 'rest' ? 'divide' : op]} ${b} =`;
  return { before: op === 'rest' ? `${start} ${whole} ${t('sums.sum.rest')}` : start, after: '' };
}

/** The whole sum with something in its open place: the answer, or a "?". @param {import('../contracts.js').Sum} sum @param {number|string} filled */
export function wholeSum(sum, filled) {
  const { before, after } = sumText(sum);
  return [before, filled, after].filter((part) => part !== '').join(' ');
}

/** The sum in words for a voice, without the answer. @param {import('../contracts.js').Sum} sum */
export function sumSpoken({ op, a, b, whole, left }) {
  return t(`sums.say.${op}`, { a, b, whole, left });
}

/** What a voice says once the answer is given away, after the second mistake. @param {import('../contracts.js').Sum} sum */
export function toldSpoken(sum) {
  const { op, a, b, whole, left, answer } = sum;
  if (op === 'rest') return t('sums.say.toldRest', { a, b, whole, answer });
  if (op === 'whole') return t('sums.say.toldRest', { a, b, whole: answer, answer: left });
  // The open place in the middle: the whole addition, and what it becomes.
  if (op === 'fill') return t('sums.say.told', { sum: sumSpoken({ op: 'plus', a, b: answer, answer: b }), answer: b });
  return t('sums.say.told', { sum: sumSpoken(sum), answer });
}

/** The tip in words for a voice: as on the screen, but where the screen shows a sign. */
export const tipSpoken = ({ key, vars }) => t(key === 'hint.rowsIn' ? 'sums.say.rowsIn' : `sums.${key}`, vars);

/**
 * One round: eight letters to bring. Data in, data out; the screen only draws it.
 * No clock, no lives, and nothing is ever taken away.
 */
import { choices } from './choices.js';
import { keyOf, stepOf, sumOf } from './steps.js';

// Only the tests take these from here.
// fallow-ignore-next-line unused-export
export const LETTERS = 8;
/** So many sums that went wrong come back at the end of the same round. */
// fallow-ignore-next-line unused-export
export const MOST_BACK = 3;
/** So many sums of an earlier day are mixed in. */
const FROM_BEFORE = 3;
/** So many are kept for each step. */
export const MOST_KEPT = 12;

/**
 * @typedef {'pick'|'type'} Way  tap one of three, or type it
 * @typedef {{ sum: import('./steps.js').Sum, options: number[]|null, back: boolean }} Letter
 * @typedef {Object} Round
 * @property {string} step its id in steps.js
 * @property {Way} way how it is answered
 * @property {Letter[]} letters eight, and at the end those that come back
 * @property {number} at        which letter is next
 * @property {number} misses    at this letter
 * @property {number} first     how many of the eight were right at once
 * @property {string[]} kept    sums to ask again another time (`keyOf`), the oldest first
 * @property {boolean} over all letters are brought
 */

const shuffle = (list, dice) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const letter = (sum, way, dice, back = false) => ({ sum, options: way === 'pick' ? choices(sum, dice) : null, back });

/**
 * @param {string} stepId
 * @param {{ way: Way, dice: () => number, kept?: string[] }} options `kept`: what an earlier round of this step gave back
 * @returns {Round}
 */
export function startRound(stepId, { way, dice, kept = [] }) {
  const step = stepOf(stepId);
  const sums = kept.map(sumOf).filter(Boolean).slice(0, FROM_BEFORE);
  const have = new Set(sums.map(keyOf));
  for (let tries = 0; sums.length < LETTERS && tries < 1000; tries++) {
    const sum = step.sum(dice);
    if (have.has(keyOf(sum))) continue;
    have.add(keyOf(sum));
    sums.push(sum);
  }
  return {
    step: stepId,
    way,
    letters: shuffle(sums, dice).map((sum) => letter(sum, way, dice)),
    at: 0,
    misses: 0,
    first: 0,
    kept: [...kept],
    over: false,
  };
}

/**
 * An answer. What follows is one of:
 * - `right`: Pip brings the letter. `round.over` says whether it was the last one.
 * - `hint`: the first mistake. Show the picture and the tip.
 * - `told`: the second. Pip says the answer, and the child still gives it.
 *
 * @param {Round} round
 * @param {number} value
 * @param {() => number} dice
 * @returns {{ round: Round, what: 'right'|'hint'|'told' }}
 */
export function answer(round, value, dice) {
  const now = round.letters[round.at];
  const key = keyOf(now.sum);
  if (value === now.sum.answer) {
    const atOnce = round.misses === 0 && !now.back;
    const at = round.at + 1;
    return {
      what: 'right',
      round: {
        ...round,
        at,
        misses: 0,
        first: round.first + (atOnce ? 1 : 0),
        kept: atOnce ? round.kept.filter((k) => k !== key) : round.kept,
        over: at === round.letters.length,
      },
    };
  }
  const misses = round.misses + 1;
  if (misses > 1) return { what: 'told', round: { ...round, misses } };
  const back = round.letters.filter((l) => l.back).length;
  return {
    what: 'hint',
    round: {
      ...round,
      misses,
      letters: back < MOST_BACK && !now.back ? [...round.letters, letter(now.sum, round.way, dice, true)] : round.letters,
      kept: [...round.kept.filter((k) => k !== key), key].slice(-MOST_KEPT),
    },
  };
}

/** What the card at the end may say. `stamp`: eight at once and typed, a real achievement. `ready`: the next step may be offered. */
export function outcome(round) {
  const all = round.first === LETTERS;
  return { first: round.first, of: LETTERS, stamp: all && round.way === 'type', ready: round.first >= LETTERS - 1 };
}

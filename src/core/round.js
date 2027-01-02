/**
 * One round: eight letters to bring. Data in, data out; the screen only draws it.
 * No clock, no lives, and nothing is ever taken away.
 */
import { choices, placesOf } from './choices.js';
import { keyOf, stepOf, stepsOf, sumOf } from './steps.js';

/** How many rounds in a row can be chosen. The first is what a new player gets: docs/research/session-length.md. */
export const ROUND_CHOICES = /** @type {const} */ ([1, 3, 5]);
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
 * @typedef {{ sum: import('./steps.js').Sum, options: number[]|null, back: boolean, step: string }} Letter  `step`: the step this sum is of
 * @typedef {Object} Round
 * @property {string} step what is practised: a step, or a mix of them (`practiceOf` in steps.js)
 * @property {Way} way how it is answered
 * @property {Letter[]} letters eight, and at the end those that come back
 * @property {number} at        which letter is next
 * @property {number} misses    at this letter
 * @property {boolean} help     the `?` was asked at this letter
 * @property {boolean} aided    the `?` was asked at some letter of the round: then there is no stamp
 * @property {number} first     how many of the eight were right at once
 * @property {Record<string, string[]>} kept for each step of it, the sums to ask again another time (`keyOf`), the oldest first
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

const letter = (sum, step, way, dice, back = false, place = undefined) =>
  ({ sum, step, options: way === 'pick' ? choices(sum, dice, stepOf(step).most, place) : null, back });

/**
 * Where the answer of each sum is to stand. A sum at the top of its step can only stand right, and 0 only left:
 * those are placed first, and the others fill up, so that no place is the one to tap. @returns {number[]}
 */
function spread(asked, dice) {
  const used = [0, 0, 0];
  const open = asked.map(({ sum, step }) => placesOf(sum, stepOf(step).most));
  const out = [];
  for (const i of open.map((_, at) => at).sort((x, y) => open[x].length - open[y].length)) {
    const least = Math.min(...open[i].map((place) => used[place]));
    const best = open[i].filter((place) => used[place] === least);
    out[i] = best[Math.floor(dice() * best.length)];
    used[out[i]] += 1;
  }
  return out;
}

/** Three of the same step after each other: that is no mix. */
const threeAlike = (asked) => asked.some(({ step }, i) => i > 1 && step === asked[i - 1].step && step === asked[i - 2].step);

/** In an order of the dice. A mix changes often: only that makes a child look at the sign. */
function inOrder(asked, dice, mixed) {
  let out = shuffle(asked, dice);
  if (!mixed) return out;
  for (let tries = 0; threeAlike(out) && tries < 100; tries++) out = shuffle(asked, dice);
  return out;
}

/**
 * @param {string} practice a step, or a mix: then every step gets as many of the eight sums, or one more
 * @param {{ way: Way, dice: () => number, kept?: Record<string, string[]> }} options `kept`: what earlier rounds gave back, for each step
 * @returns {Round}
 */
export function startRound(practice, { way, dice, kept = {} }) {
  const steps = shuffle(stepsOf(practice), dice);
  /** @type {{ sum: import('./steps.js').Sum, step: string }[]} */
  const asked = [];
  const have = new Set();
  const add = (step, sum) => {
    // An answer of 0 (7 − 7, 0 × 5) comes once a round at most.
    if (!sum || have.has(keyOf(sum)) || (sum.answer === 0 && asked.some((other) => other.sum.answer === 0))) return;
    have.add(keyOf(sum));
    asked.push({ sum, step });
  };
  // Those of before first, the oldest of each step in turn.
  for (let i = 0; i < MOST_KEPT; i++) {
    for (const { id } of steps) if (asked.length < FROM_BEFORE) add(id, sumOf(kept[id]?.[i] ?? ''));
  }
  const many = (id) => asked.filter(({ step }) => step === id).length;
  for (let tries = 0; asked.length < LETTERS && tries < 1000; tries++) {
    const step = steps.reduce((least, other) => (many(other.id) < many(least.id) ? other : least));
    add(step.id, step.sum(dice));
  }
  const order = inOrder(asked, dice, steps.length > 1);
  const places = way === 'pick' ? spread(order, dice) : [];
  return {
    step: practice,
    way,
    letters: order.map(({ sum, step }, i) => letter(sum, step, way, dice, false, places[i])),
    at: 0,
    misses: 0,
    help: false,
    aided: false,
    first: 0,
    kept: Object.fromEntries(steps.map(({ id }) => [id, [...(kept[id] ?? [])]])),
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
  const mine = round.kept[now.step];
  const keep = (list) => ({ ...round.kept, [now.step]: list });
  if (value === now.sum.answer) {
    const atOnce = round.misses === 0 && !now.back;
    const at = round.at + 1;
    return {
      what: 'right',
      round: {
        ...round,
        at,
        misses: 0,
        help: false,
        first: round.first + (atOnce ? 1 : 0),
        kept: atOnce ? keep(mine.filter((k) => k !== key)) : round.kept,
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
      letters: back < MOST_BACK && !now.back ? [...round.letters, letter(now.sum, now.step, round.way, dice, true)] : round.letters,
      kept: keep([...mine.filter((k) => k !== key), key].slice(-MOST_KEPT)),
    },
  };
}

/** The `?` of the card. It is free and nothing is said of it, but this sum is not done alone. @param {Round} round @returns {Round} */
export const helped = (round) => ({ ...round, help: true, aided: true });

/** What the card at the end may say. `stamp`: eight at once of one step, typed and without the `?`, a real achievement. `ready`: the next step may be offered. */
export function outcome(round) {
  const all = round.first === LETTERS;
  return { first: round.first, of: LETTERS, stamp: all && !round.aided && round.way === 'type' && stepsOf(round.step).length === 1, ready: round.first >= LETTERS - 1 };
}

/**
 * The practice steps and the sums in them. Pure: no screen, no Math.random().
 * Whoever calls hands in the dice, a function that gives a number from 0 up to 1.
 *
 * A sum is { op, a, b, answer }. With 'rest' the child is asked what is left over,
 * and `whole` is what is shown already: 17 : 5 = 3 rest ?
 *
 * @typedef {'plus'|'minus'|'times'|'divide'|'rest'} Op
 * @typedef {{ op: Op, a: number, b: number, answer: number, whole?: number }} Sum
 * @typedef {{ id: string, area: 'village'|'town'|'city', most: number, count?: number, sum: (dice: () => number) => Sum }} Step
 */

const int = (dice, from, to) => from + Math.floor(dice() * (to - from + 1));
const pick = (dice, list) => list[int(dice, 0, list.length - 1)];

const plus = (a, b) => ({ op: 'plus', a, b, answer: a + b });
const minus = (a, b) => ({ op: 'minus', a, b, answer: a - b });
/** a rows of b. The table of 5 is 1 x 5, 2 x 5, 3 x 5. */
const times = (a, b) => ({ op: 'times', a, b, answer: a * b });
/** Made from its answer, so that it always comes out even. */
const divide = (answer, b) => ({ op: 'divide', a: answer * b, b, answer });
const rest = (a, b) => ({ op: 'rest', a, b, answer: a % b, whole: Math.floor(a / b) });

const table = (n) => (dice) => times(int(dice, 1, 10), n);

/** The three areas. `most` is the highest house number there, `mix` a ready-made mix of its steps (`practiceOf`). No school years: they differ per country. */
export const AREAS = [
  { id: 'village', most: 20, mix: 'plus-10+minus-10+plus-20+minus-20' },
  { id: 'town', most: 100, mix: 'times-2+times-10+times-5+divide-2-5-10' },
  { id: 'city', most: 1000, mix: 'times-all+divide-all+plus-1000+minus-1000' },
];

/** @type {Step[]} In the order in which they are offered. `most` is the highest number that can appear. */
export const STEPS = [
  {
    id: 'plus-10',
    area: 'village',
    most: 10,
    sum(dice) {
      const a = int(dice, 1, 9);
      return plus(a, int(dice, 1, 10 - a));
    },
  },
  {
    id: 'minus-10',
    area: 'village',
    most: 10,
    sum(dice) {
      const a = int(dice, 2, 10);
      return minus(a, int(dice, 1, a));
    },
  },
  // Over ten, always: 8 + 6, 13 - 7.
  {
    id: 'plus-20',
    area: 'village',
    most: 20,
    sum(dice) {
      const a = int(dice, 3, 9);
      return plus(a, int(dice, 11 - a, 9));
    },
  },
  {
    id: 'minus-20',
    area: 'village',
    most: 20,
    sum(dice) {
      const a = int(dice, 11, 18);
      return minus(a, int(dice, a - 9, 9));
    },
  },

  {
    id: 'plus-100',
    area: 'town',
    most: 100,
    sum(dice) {
      const a = int(dice, 12, 79);
      return plus(a, dice() < 0.5 ? int(dice, 2, 9) : int(dice, 11, 100 - a));
    },
  },
  {
    id: 'minus-100',
    area: 'town',
    most: 100,
    sum(dice) {
      const a = int(dice, 21, 99);
      return minus(a, dice() < 0.5 ? int(dice, 2, 9) : int(dice, 11, a - 1));
    },
  },
  ...[2, 10, 5, 4, 3].map((n) => /** @type {Step} */ ({ id: `times-${n}`, area: 'town', most: 100, sum: table(n) })),
  {
    id: 'divide-2-5-10',
    area: 'town',
    most: 100,
    sum(dice) {
      return divide(int(dice, 1, 10), pick(dice, [2, 5, 10]));
    },
  },

  // The hard ones come more often.
  {
    id: 'times-all',
    area: 'city',
    most: 100,
    sum(dice) {
      return table(pick(dice, [3, 4, 6, 6, 7, 7, 8, 8, 9, 9]))(dice);
    },
  },
  {
    id: 'divide-all',
    area: 'city',
    most: 100,
    sum(dice) {
      return divide(int(dice, 1, 10), int(dice, 3, 9));
    },
  },
  {
    id: 'rest',
    area: 'city',
    most: 100,
    sum(dice) {
      const b = int(dice, 3, 9);
      return rest(b * int(dice, 1, 9) + int(dice, 1, b - 1), b);
    },
  },
  {
    id: 'times-10-100',
    area: 'city',
    most: 1000,
    sum(dice) {
      return dice() < 0.5 ? times(int(dice, 2, 10), 100) : times(int(dice, 11, 60), 10);
    },
  },
  // Whole tens only.
  {
    id: 'plus-1000',
    area: 'city',
    most: 1000,
    sum(dice) {
      const a = int(dice, 12, 79);
      return plus(a * 10, int(dice, 2, Math.min(40, 100 - a)) * 10);
    },
  },
  {
    id: 'minus-1000',
    area: 'city',
    most: 1000,
    sum(dice) {
      const a = int(dice, 21, 99);
      return minus(a * 10, int(dice, 2, Math.min(40, a - 1)) * 10);
    },
  },
];

export const stepOf = (id) => STEPS.find((step) => step.id === id);

/**
 * What one round practises: a step, or several mixed. A mix is written as its steps with a plus between them,
 * in the order of STEPS: 'plus-20+times-5'. So the save, the address and a round hold one text, as for one step.
 * @param {string[]} ids @returns {string} '' when none of them is a step
 */
export const practiceOf = (ids) => STEPS.map(({ id }) => id).filter((id) => ids.includes(id)).join('+');

/** The steps of a practice, in order; none when it is not one. @param {unknown} practice @returns {Step[]} */
export function stepsOf(practice) {
  if (typeof practice !== 'string' || practice === '') return [];
  const ids = practice.split('+');
  return practiceOf(ids) === practice ? ids.map(stepOf) : [];
}

/** Where a round is: a mix goes to the area with the highest numbers. @param {string} practice */
export const areaOf = (practice) => stepsOf(practice).reverse()[0]?.area ?? 'village';

/** The step after this one, or null after the last and after a mix. @param {string} id */
export const stepAfter = (id) => (stepOf(id) ? STEPS[STEPS.indexOf(stepOf(id)) + 1]?.id ?? null : null);

/** A name for one sum, for the save and for comparing. */
export const keyOf = ({ op, a, b }) => `${op} ${a} ${b}`;

/** The sum back from its name, or null when a save holds something else. @param {string} key @returns {Sum | null} */
export function sumOf(key) {
  const [, op, a, b] = /^(plus|minus|times|divide|rest) (\d{1,4}) (\d{1,4})$/.exec(key) ?? [];
  if (!op) return null;
  const [x, y] = [Number(a), Number(b)];
  if (op === 'plus') return plus(x, y);
  if (op === 'minus') return x >= y ? minus(x, y) : null;
  if (op === 'times') return times(x, y);
  if (y === 0) return null;
  if (op === 'rest') return rest(x, y);
  return x % y === 0 ? divide(x / y, y) : null;
}

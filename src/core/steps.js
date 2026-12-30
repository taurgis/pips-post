/**
 * The practice steps and the sums in them. Pure: no screen, no Math.random().
 * Whoever calls hands in the dice, a function that gives a number from 0 up to 1.
 *
 * A sum is { op, a, b, answer }. The open place is not always at the end:
 * - 'fill': 7 + ? = 10. `b` is what it must become.
 * - 'rest': 17 : 5 = 3 rest ?. The child is asked what is left over, and `whole` is shown already.
 * - 'whole': 17 : 5 = ? rest 2. The other way round: `left` is shown, the quotient is asked.
 *
 * @typedef {'plus'|'minus'|'times'|'divide'|'rest'|'whole'|'fill'} Op
 * @typedef {{ op: Op, a: number, b: number, answer: number, whole?: number, left?: number }} Sum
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
const whole = (a, b) => ({ op: 'whole', a, b, answer: Math.floor(a / b), left: a % b });
const fill = (a, b) => ({ op: 'fill', a, b, answer: b - a });

const table = (n) => (dice) => times(int(dice, 1, 10), n);

/** The same dice again until a sum fits. */
const until = (make, fits) => (dice) => { for (;;) { const sum = make(dice); if (fits(sum)) return sum; } };
/** Adding b to a fills up a ten: the hard kind. Whole tens are not counted. */
const passesTen = ({ a, b }) => b % 10 > 0 && (a % 10) + (b % 10) >= 10;
/** Taking b from a goes back past a ten. */
const backPastTen = ({ a, b }) => a % 10 < b % 10;
/** The same two, for sums in whole tens: there the hundred is filled up or passed. */
const inTens = (fits) => ({ a, b }) => fits({ a: a / 10, b: b / 10 });

/** The three areas. `most` is the highest house number there, `mix` a ready-made mix of its steps (`practiceOf`). No school years: they differ per country. */
export const AREAS = [
  { id: 'village', most: 20, mix: 'plus-10+minus-10+plus-20-easy+minus-20-easy+plus-20+minus-20' },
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
  // 7 + ? = 10: half of them make ten, the others five to nine.
  {
    id: 'fill-10',
    area: 'village',
    most: 10,
    sum(dice) {
      const b = dice() < 0.5 ? 10 : int(dice, 5, 9);
      return fill(int(dice, 1, b - 1), b);
    },
  },
  // Within one ten: 13 + 4, 17 - 4, 10 + 6.
  {
    id: 'plus-20-easy',
    area: 'village',
    most: 20,
    sum(dice) {
      const a = int(dice, 10, 18);
      return plus(a, int(dice, 1, 20 - a));
    },
  },
  {
    id: 'minus-20-easy',
    area: 'village',
    most: 20,
    sum(dice) {
      const a = int(dice, 12, 20);
      return minus(a, int(dice, 1, a - 10));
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
  // 8 + ? = 14: always past ten.
  {
    id: 'fill-20',
    area: 'village',
    most: 20,
    sum(dice) {
      const b = int(dice, 11, 18);
      return fill(int(dice, b - 9, 9), b);
    },
  },

  // Up to a hundred: first without a ten to fill up or pass, then with.
  {
    id: 'plus-100-easy',
    area: 'town',
    most: 100,
    sum(dice) {
      const t = int(dice, 1, 8);
      const u = int(dice, 0, 8);
      const more = int(dice, 1, 9 - t) * 10;
      const kind = int(dice, 0, 2);
      // Tens (43 + 20), ones (43 + 5) or both (42 + 35).
      if (kind === 0) return plus(t * 10 + (dice() < 0.5 ? 0 : u), more);
      if (kind === 1) return plus(t * 10 + u, int(dice, 1, 9 - u));
      return plus(t * 10 + u, more + int(dice, 1, 9 - u));
    },
  },
  {
    id: 'minus-100-easy',
    area: 'town',
    most: 100,
    sum(dice) {
      const t = int(dice, 2, 9);
      const u = int(dice, 1, 9);
      const kind = int(dice, 0, 2);
      if (kind === 0) return minus(t * 10 + (dice() < 0.5 ? 0 : u), int(dice, 1, t - 1) * 10);
      if (kind === 1) return minus(t * 10 + u, int(dice, 1, u));
      return minus(t * 10 + u, int(dice, 1, t - 1) * 10 + int(dice, 1, u));
    },
  },
  {
    id: 'plus-100',
    area: 'town',
    most: 100,
    sum: until(
      (dice) => plus(int(dice, 12, 89), dice() < 0.5 ? int(dice, 2, 9) : int(dice, 11, 88)),
      (sum) => sum.answer <= 100 && passesTen(sum),
    ),
  },
  {
    id: 'minus-100',
    area: 'town',
    most: 100,
    sum: until((dice) => {
      const a = int(dice, 21, 99);
      return minus(a, dice() < 0.5 ? int(dice, 2, 9) : int(dice, 11, a - 1));
    }, backPastTen),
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

  // The tables of school's third year. 8 first: the double of 4; 7 last: what is left.
  ...[8, 6, 9, 7].map((n) => /** @type {Step} */ ({ id: `times-${n}`, area: 'city', most: 100, sum: table(n) })),
  // The hard ones come more often.
  {
    id: 'times-all',
    area: 'city',
    most: 100,
    sum(dice) {
      return table(pick(dice, [2, 3, 4, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10]))(dice);
    },
  },
  {
    id: 'divide-all',
    area: 'city',
    most: 100,
    sum(dice) {
      return divide(int(dice, 1, 10), int(dice, 2, 10));
    },
  },
  {
    id: 'rest',
    area: 'city',
    most: 100,
    sum(dice) {
      const b = int(dice, 3, 9);
      const a = b * int(dice, 1, 9) + int(dice, 1, b - 1);
      // Half of them ask what is left over, half how often it fits.
      return dice() < 0.5 ? rest(a, b) : whole(a, b);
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
  {
    id: 'divide-10-100',
    area: 'city',
    most: 1000,
    sum(dice) {
      return dice() < 0.5 ? divide(int(dice, 2, 10), 100) : divide(int(dice, 11, 60), 10);
    },
  },
  // Up to a thousand: first without a ten or a hundred to fill up or pass.
  {
    id: 'plus-1000-easy',
    area: 'city',
    most: 1000,
    sum(dice) {
      const h = int(dice, 1, 8);
      const t = int(dice, 1, 8);
      const u = int(dice, 1, 8);
      const more = int(dice, 1, 9 - h) * 100;
      return [
        () => plus(h * 100, more),
        () => plus(h * 100 + t * 10, more),
        () => plus(h * 100 + t * 10 + u, int(dice, 1, 9 - t) * 10),
        () => plus(h * 100 + t * 10 + u, int(dice, 1, 9 - u)),
      ][int(dice, 0, 3)]();
    },
  },
  {
    id: 'minus-1000-easy',
    area: 'city',
    most: 1000,
    sum(dice) {
      const h = int(dice, 2, 9);
      const t = int(dice, 1, 9);
      const u = int(dice, 1, 9);
      const less = int(dice, 1, h - 1) * 100;
      return [
        () => minus(h * 100, less),
        () => minus(h * 100 + t * 10, less),
        () => minus(h * 100 + t * 10 + u, int(dice, 1, t) * 10),
        () => minus(h * 100 + t * 10 + u, int(dice, 1, u)),
      ][int(dice, 0, 3)]();
    },
  },
  // Whole tens, and always past a hundred.
  {
    id: 'plus-1000',
    area: 'city',
    most: 1000,
    sum: until((dice) => {
      const a = int(dice, 12, 79);
      return plus(a * 10, int(dice, 2, Math.min(40, 100 - a)) * 10);
    }, inTens(passesTen)),
  },
  {
    id: 'minus-1000',
    area: 'city',
    most: 1000,
    sum: until((dice) => {
      const a = int(dice, 21, 99);
      return minus(a * 10, int(dice, 2, Math.min(40, a - 1)) * 10);
    }, inTens(backPastTen)),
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

/** A division as in the step of 10 and 100: the answer is beyond the tables, or a hundred is divided by. */
export const byTensOrHundreds = ({ b, answer }) => b === 100 || (b === 10 && answer > 10);

/** A name for one sum, for the save and for comparing. */
export const keyOf = ({ op, a, b }) => `${op} ${a} ${b}`;

/** The sum back from its name, or null when a save holds something else. @param {string} key @returns {Sum | null} */
export function sumOf(key) {
  const [, op, a, b] = /^(plus|minus|times|divide|rest|whole|fill) (\d{1,4}) (\d{1,4})$/.exec(key) ?? [];
  if (!op) return null;
  const [x, y] = [Number(a), Number(b)];
  if (op === 'plus') return plus(x, y);
  if (op === 'minus') return x >= y ? minus(x, y) : null;
  if (op === 'times') return times(x, y);
  if (op === 'fill') return x < y ? fill(x, y) : null;
  if (y === 0) return null;
  if (op === 'rest') return rest(x, y);
  if (op === 'whole') return x % y === 0 ? null : whole(x, y);
  return x % y === 0 ? divide(x / y, y) : null;
}

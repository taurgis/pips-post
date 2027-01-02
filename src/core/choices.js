/**
 * Three answers: the right one and two mistakes that children really make.
 * The right one stands about as often left, in the middle and right. In the first sketch it was
 * in the middle six times out of ten, and a child finds that out.
 */

import { byTensOrHundreds } from './steps.js';

/** 63 - 27 = 44: the smaller digit from the larger one, in every column. */
function smallFromLarge(a, b) {
  let out = 0;
  for (let unit = 1; unit <= a; unit *= 10) out += Math.abs((Math.floor(a / unit) % 10) - (Math.floor(b / unit) % 10)) * unit;
  return out;
}

/** The likely mistakes for a sum, the most likely first. */
function mistakes({ op, a, b, answer }) {
  // With whole tens a mistake is a ten off, not one: 340, 350, not 341.
  const unit = answer >= 100 && a % 10 === 0 && b % 10 === 0 ? 10 : 1;
  const near = [answer - unit, answer + unit];
  const ten = answer > 10 * unit ? [answer - 10 * unit, answer + 10 * unit] : [];
  // Filling up: one off, what it must become, or the two numbers added.
  if (op === 'fill') return [answer - 1, answer + 1, b, a + b];
  if (op === 'whole') return [answer - 1, answer + 1, answer - 2, answer + 2, a % b, b];
  // With nought children give the other number: 0 × 5 = 5, 0 : 5 = 5.
  if ((op === 'times' || op === 'divide') && a === 0) return [b, 1];
  if (op === 'plus') return [...near, ...ten, Math.abs(a - b)];
  if (op === 'minus') return [...near, ...(a > 20 ? [smallFromLarge(a, b)] : []), ...ten, ...(a <= 20 ? [a + b] : [])];
  if (op === 'times' && b >= 10) return [answer / 10, answer * 10, (a - 1) * b, (a + 1) * b];
  if (op === 'times') return [(a - 1) * b, (a + 1) * b, a * (b - 1), a * (b + 1), a + b];
  if (op === 'divide' && byTensOrHundreds({ b, answer })) return [answer / 10, answer * 10, answer - 1, answer + 1];
  if (op === 'divide') return [answer - 1, answer + 1, answer - 2, answer + 2, b];
  // Left over: anything below b, and b itself for who forgets that one more row fits.
  return Array.from({ length: b + 1 }, (_, i) => i);
}

/** The mistakes that can stand beside the answer, under it and above it. None above the highest number of the step. */
function beside(sum, most) {
  const { answer } = sum;
  const usable = [...new Set(mistakes(sum))].filter((n) => n !== answer && n >= 0 && Number.isInteger(n) && n <= most);
  const below = usable.filter((n) => n < answer);
  const above = usable.filter((n) => n > answer);
  const unit = answer >= 100 && answer % 10 === 0 ? 10 : 1;
  // Enough on both sides, so that every place is possible that the answer allows.
  for (let n = 1; below.length < 2 && answer - n * unit >= 0; n++) if (!below.includes(answer - n * unit)) below.push(answer - n * unit);
  for (let n = 1; above.length < 2 && answer + n * unit <= most; n++) if (!above.includes(answer + n * unit)) above.push(answer + n * unit);
  return { below, above };
}

/**
 * The places (0, 1, 2 from the left) where the answer can stand: under 0 there is nothing, and above the
 * highest number of the step neither.
 * @param {import('./steps.js').Sum} sum @param {number} [most] @returns {number[]}
 */
export function placesOf(sum, most = 9999) {
  const { below, above } = beside(sum, most);
  return [0, 1, 2].filter((lower) => lower <= below.length && 2 - lower <= above.length);
}

/**
 * @param {import('./steps.js').Sum} sum
 * @param {() => number} dice
 * @param {number} [most] the highest number of the step: no wrong answer goes above it
 * @param {number} [place] where the answer is to stand, one of `placesOf`
 * @returns {number[]} three different numbers, from low to high
 */
export function choices(sum, dice, most = 9999, place) {
  const { below, above } = beside(sum, most);
  const open = placesOf(sum, most);
  const lower = place ?? open[Math.floor(dice() * open.length)];
  const take = (list, count) => {
    const from = list.slice(0, 4);
    return Array.from({ length: count }, () => from.splice(Math.floor(dice() * from.length), 1)[0]);
  };
  return [...take(below, lower), sum.answer, ...take(above, 2 - lower)].sort((x, y) => x - y);
}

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
  if (op === 'plus') return [...near, ...ten, Math.abs(a - b)];
  if (op === 'minus') return [...near, ...(a > 20 ? [smallFromLarge(a, b)] : []), ...ten, ...(a <= 20 ? [a + b] : [])];
  if (op === 'times' && b >= 10) return [answer / 10, answer * 10, (a - 1) * b, (a + 1) * b];
  if (op === 'times') return [(a - 1) * b, (a + 1) * b, a * (b - 1), a * (b + 1), a + b];
  if (op === 'divide' && byTensOrHundreds({ b, answer })) return [answer / 10, answer * 10, answer - 1, answer + 1];
  if (op === 'divide') return [answer - 1, answer + 1, answer - 2, answer + 2, b];
  // Left over: anything below b, and b itself for who forgets that one more row fits.
  return Array.from({ length: b + 1 }, (_, i) => i);
}

/**
 * @param {import('./steps.js').Sum} sum
 * @param {() => number} dice
 * @returns {number[]} three different numbers, from low to high
 */
export function choices(sum, dice) {
  const { answer } = sum;
  const usable = [...new Set(mistakes(sum))].filter((n) => n !== answer && n >= 0 && Number.isInteger(n) && n <= 9999);
  const below = usable.filter((n) => n < answer);
  const above = usable.filter((n) => n > answer);
  const unit = answer >= 100 && answer % 10 === 0 ? 10 : 1;
  // Enough on both sides, so that every place is possible.
  for (let n = 1; below.length < 2 && answer - n * unit >= 0; n++) if (!below.includes(answer - n * unit)) below.push(answer - n * unit);
  for (let n = 1; above.length < 2; n++) if (!above.includes(answer + n * unit)) above.push(answer + n * unit);

  const lower = Math.min(Math.floor(dice() * 3), below.length);
  const take = (list, count) => {
    const from = list.slice(0, 4);
    return Array.from({ length: count }, () => from.splice(Math.floor(dice() * from.length), 1)[0]);
  };
  return [...take(below, lower), answer, ...take(above, 2 - lower)].sort((x, y) => x - y);
}

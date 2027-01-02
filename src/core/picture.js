/**
 * What a child sees after a mistake: things to count, or jumps on a number line.
 * Only places and sizes. How it is drawn is in ui/play/picture.js.
 *
 * @typedef {'first'|'second'|'gone'|'left'} Look  each has a shape of its own, not only a colour
 * @typedef {{ size: 'one'|'ten'|'hundred', x: number, y: number, look: Look }} Thing
 * @typedef {{ kind: 'things', things: Thing[], wide: number, high: number }} Things
 * @typedef {{ kind: 'line', from: number, to: number, jumps: { from: number, to: number }[] }} Line
 */

import { byTensOrHundreds } from './steps.js';

export const WIDE = { one: [1, 1], ten: [2.5, 1], hundred: [2.5, 2.5] };
/** A little room after five, so that seven is seen as five and two. */
const gap = (i) => (i >= 5 ? 0.35 : 0);

function things(list) {
  return {
    kind: 'things',
    things: list,
    wide: Math.max(...list.map((t) => t.x + WIDE[t.size][0])),
    high: Math.max(...list.map((t) => t.y + WIDE[t.size][1])),
  };
}

/** a rows of b, in two looks in turn. */
function rows(a, b, more = []) {
  const list = [];
  for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) list.push({ size: 'one', x: x + gap(x), y: y + gap(y), look: y % 2 ? 'second' : 'first' });
  return things([...list, ...more]);
}

/** Up to twenty: two frames of ten, five in a row. */
function frames(count, lookOf) {
  return things(
    Array.from({ length: count }, (_, i) => ({
      size: 'one',
      x: (i % 5) + Math.floor(i / 10) * 5.8,
      y: Math.floor((i % 10) / 5),
      look: lookOf(i),
    })),
  );
}

/** Blocks, `each` in a row. */
function blocks(size, count, each, y0 = 0) {
  const [w, h] = WIDE[size];
  return Array.from({ length: count }, (_, i) => ({ size, x: (i % each) * (w + 0.2), y: y0 + Math.floor(i / each) * (h + 0.2), look: 'first' }));
}

/**
 * The jumps of a + b or a - b: first the tens, then the rest, with a stop at the ten in between.
 * 47 + 28: 47, 67, 70, 75. Whole tens go the same way, ten times as large. The tip (hint.js) names the same jumps.
 * @param {import('./steps.js').Sum} sum
 */
export function jumps({ op, a, b }) {
  const unit = a % 10 === 0 && b % 10 === 0 ? 10 : 1;
  const way = op === 'plus' ? 1 : -1;
  const small = b / unit;
  const stops = [a / unit];
  const go = (n) => stops.push(stops[stops.length - 1] + way * n);
  const tens = Math.floor(small / 10) * 10;
  const ones = small % 10;
  if (tens) go(tens);
  if (ones) {
    const units = stops[stops.length - 1] % 10;
    const toTen = way > 0 ? (10 - units) % 10 : units;
    if (toTen > 0 && ones > toTen) {
      go(toTen);
      go(ones - toTen);
    } else go(ones);
  }
  return stops.slice(1).map((to, i) => ({ from: stops[i] * unit, to: to * unit }));
}

/** @param {import('./steps.js').Sum} sum @returns {Things | Line} */
export function picture(sum) {
  const { op, a, b, answer, whole, left } = sum;
  // The frame of ten: what is there, and dashed what is still to come.
  if (op === 'fill') return frames(b, (i) => (i < a ? 'first' : 'gone'));
  if (op === 'plus' && answer <= 20) return frames(answer, (i) => (i < a ? 'first' : 'second'));
  if (op === 'minus' && a <= 20) return frames(a, (i) => (i < answer ? 'first' : 'gone'));
  if (op === 'plus' || op === 'minus') return { kind: 'line', from: a, to: answer, jumps: jumps(sum) };
  // 0 × 5 and 0 : 5: one row of places, dashed, with nothing in them.
  if ((op === 'times' || op === 'divide') && a === 0) return things(Array.from({ length: b }, (_, i) => ({ size: 'one', x: i + gap(i), y: 0, look: 'gone' })));
  if (op === 'times' && b === 100) return things(blocks('hundred', a, 5));
  if (op === 'times' && b === 10 && a <= 10) return things(blocks('ten', a, 5));
  if (op === 'times' && b === 10) {
    const hundreds = Math.floor(a / 10);
    return things([...blocks('hundred', hundreds, 5), ...blocks('ten', a % 10, 5, Math.ceil(hundreds / 5) * 2.7)]);
  }
  if (op === 'times') return rows(a, b);
  // Blocks of ten and hundred, as for times 10 and 100.
  if (op === 'divide' && byTensOrHundreds(sum)) return picture({ op: 'times', a: answer, b, answer: a });
  // Dividing is asked as "how many rows of b": the same picture as that times table.
  if (op === 'divide') return rows(answer, b);
  // Whole rows of b, and under them what is left over.
  const [full, over] = op === 'whole' ? [answer, left] : [whole, answer];
  const spare = Array.from({ length: over }, (_, i) => ({ size: 'one', x: i + gap(i), y: full + gap(full) + 0.4, look: 'left' }));
  return rows(full, b, spare);
}

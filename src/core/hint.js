import { jumps } from './picture.js';
import { byTensOrHundreds } from './steps.js';

/**
 * The tip beside a number line. It names the jumps that the line draws: first the tens and then the ones (or the
 * hundreds and then the tens), or by way of the ten in between, or one jump.
 */
function jumping(sum) {
  const { op, a, b } = sum;
  const on = op === 'plus';
  const unit = a % 10 === 0 && b % 10 === 0 ? 10 : 1;
  const small = b % (10 * unit);
  if (small && b > small) return [unit === 10 ? 'hundredsFirst' : 'tensFirst', { b, big: b - small, small }];
  const [first, second] = jumps(sum);
  if (!second) return [on ? 'jumpOn' : 'jumpBack', { a, b }];
  return [on ? 'onByTen' : 'backByTen', { stop: first.to, first: Math.abs(first.to - a), then: Math.abs(second.to - second.from) }];
}

/**
 * What Pip says beside the picture, as a message key with its numbers. The words are in src/i18n/sums-messages.js.
 * @param {import('./steps.js').Sum} sum
 * @returns {{ key: string, vars: Record<string, number> }}
 */
export function hint(sum) {
  const { op, a, b, answer } = sum;
  const say = (key, vars = {}) => ({ key: `hint.${key}`, vars });
  // 0 × 5 and 0 : 5: there is no row to count.
  if ((op === 'times' || op === 'divide') && a === 0) return say(op === 'times' ? 'noRows' : 'noneIn', { b });
  if (op === 'times') {
    if (b === 100) return say('hundreds', { a });
    if (b === 10 && a <= 10) return a === 1 ? say('oneTen') : say('tens', { a });
    // 20 x 10 has no ones to say anything about.
    if (b === 10) return say(a % 10 === 0 ? 'tensGrow' : 'allGrow');
    return a === 1 ? say('oneRow', { b }) : say('rows', { a, b });
  }
  if (op === 'divide' && byTensOrHundreds({ b, answer })) return b === 100 ? say('hundredsIn', { a }) : say('tensIn', { a });
  if (op === 'divide') return say('rowsIn', { a, b });
  if (op === 'rest' || op === 'whole') return say('left', { a, b });
  if (op === 'fill') return b > 10 && a < 10 ? say('firstToTen', { more: 10 - a, b }) : say('countTo', { a, b });
  if (op === 'plus') {
    // Within one ten there is nothing to fill up first.
    if (answer <= 10 || (answer <= 20 && a >= 10)) return say('countOn', { a, b });
    if (answer <= 20) return say('makeTen', { a, more: 10 - a, then: answer - 10 });
    return say(...jumping(sum));
  }
  if (a <= 10 || (a <= 20 && answer >= 10)) return say('takeAway', { a, b });
  if (a <= 20) return say('backToTen', { less: a - 10, then: 10 - answer });
  return say(...jumping(sum));
}

import { byTensOrHundreds } from './steps.js';

/** Which jump goes first, when there is more than one kind. */
function jumping(a, b) {
  const whole = a % 10 === 0 && b % 10 === 0;
  const small = whole ? b / 10 : b;
  if (small < 10 || small % 10 === 0) return null;
  return whole ? 'hundredsFirst' : 'tensFirst';
}

/**
 * What Pip says beside the picture, as a message key with its numbers. The words are in src/i18n/sums-messages.js.
 * @param {import('./steps.js').Sum} sum
 * @returns {{ key: string, vars: Record<string, number> }}
 */
export function hint({ op, a, b, answer }) {
  const say = (key, vars = {}) => ({ key: `hint.${key}`, vars });
  if (op === 'times') {
    if (b === 100) return say('hundreds', { a });
    if (b === 10) return a <= 10 ? say('tens', { a }) : say('tensGrow', { a });
    return a === 1 ? say('oneRow', { b }) : say('rows', { a, b });
  }
  if (op === 'divide' && byTensOrHundreds({ b, answer })) return b === 100 ? say('hundredsIn', { a }) : say('tensInHundred');
  if (op === 'divide') return say('rowsIn', { a, b });
  if (op === 'rest' || op === 'whole') return say('left', { a, b });
  if (op === 'fill') return b > 10 && a < 10 ? say('firstToTen', { more: 10 - a, b }) : say('countTo', { a, b });
  if (op === 'plus') {
    // Within one ten there is nothing to fill up first.
    if (answer <= 10 || (answer <= 20 && a >= 10)) return say('countOn', { a, b });
    if (answer <= 20) return say('makeTen', { a, more: 10 - a });
    return say(jumping(a, b) ?? 'jumpOn', { a });
  }
  if (a <= 10 || (a <= 20 && answer >= 10)) return say('takeAway', { a, b });
  if (a <= 20) return say('backToTen', { a, less: a - 10 });
  return say(jumping(a, b) ?? 'jumpBack', { a });
}

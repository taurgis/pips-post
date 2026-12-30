/**
 * @file A bag of names: everything comes out once before anything comes out again, and never the same twice in a row.
 * @param {string[]} names @param {() => number} dice from 0 up to 1
 * @returns {() => string} takes one out
 */
export function createBag(names, dice) {
  let left = [];
  let last = '';
  return () => {
    if (!left.length) left = [...names];
    const free = left.filter((name) => name !== last);
    last = free[Math.floor(dice() * free.length)] ?? left[0];
    left.splice(left.indexOf(last), 1);
    return last;
  };
}

/**
 * @file Shares a short text evenly over its lines, so that no word stands alone on the last one. By hand:
 * Safari/iOS 15 has nothing in CSS for it.
 */

/** @param {HTMLElement} node a text that is centred where it stands */
export function balance(node) {
  node.style.maxWidth = '';
  if (!node.offsetWidth) return;
  const high = node.offsetHeight;
  // The narrowest at which it still takes as many lines.
  let [narrow, wide] = [0, node.offsetWidth];
  while (wide - narrow > 2) {
    const half = (narrow + wide) / 2;
    node.style.maxWidth = `${half}px`;
    if (node.offsetHeight > high || node.scrollWidth > node.clientWidth) narrow = half;
    else wide = half;
  }
  node.style.maxWidth = `${Math.ceil(wide)}px`;
}

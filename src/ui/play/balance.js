/**
 * @file Shares a short text evenly over its lines, so that no word stands alone on the last one. By hand:
 * Safari/iOS 15 has nothing in CSS for it.
 */

/** @param {HTMLElement} node a text that is centred where it stands */
export function balance(node) {
  node.style.maxWidth = '';
  const high = node.offsetHeight;
  // Hidden, or on one line: there is nothing to share.
  if (!node.offsetWidth || high < 1.5 * parseFloat(getComputedStyle(node).lineHeight)) return;
  // The narrowest at which it still takes as many lines. offsetWidth is rounded, maybe down: a pixel more.
  let [narrow, wide] = [0, node.offsetWidth + 1];
  while (wide - narrow > 2) {
    const half = (narrow + wide) / 2;
    node.style.maxWidth = `${half}px`;
    if (node.offsetHeight > high || node.scrollWidth > node.clientWidth) narrow = half;
    else wide = half;
  }
  node.style.maxWidth = `${Math.ceil(wide)}px`;
}

/**
 * @file The drawn name of the game on a screen. index.html holds the drawing once (`npm run images` writes it
 * there, from tools/brand/art.mjs); this only points at it.
 */

import './brand.css';

const SVG = 'http://www.w3.org/2000/svg';

/** The part of the drawing that is filled, as in tools/brand/art.mjs. A test compares them. */
export const NAME_BOX = '-14 -14 591 288';

/** The drawn name, for a heading. The words stay in the heading's text. */
export function wordmark() {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', NAME_BOX);
  svg.setAttribute('class', 'wordmark');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', '#pip-name');
  svg.append(use);
  return svg;
}

/** @file A full-screen message with a button to load again (pips-engine), with Pip above the words. */

import 'pips-engine/ui/base/register.js';
import { showNotice as notice } from 'pips-engine/ui/base/notice.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Pip as index.html draws him while the game loads. */
function emblem() {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 120 130');
  svg.setAttribute('class', 'brand-pip');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', '#pip-emblem');
  svg.append(use);
  return svg;
}

/**
 * @param {string} key message key
 * @param {{ detail?: string, closable?: boolean }} [more] as pips-engine takes it
 * @returns {HTMLElement} the notice; remove it to take it away
 */
export const showNotice = (key, more) => notice(key, { ...more, emblem });

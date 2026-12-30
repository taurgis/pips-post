/** @file Draws a picture of core/picture.js as SVG. Shape says what is what, colour only helps. */

import { WIDE } from '../../core/picture.js';

const INK = '#173f45';
const U = 20;

function dot(x, y, r, look) {
  const [cx, cy, R] = [x * U, y * U, r * U].map((n) => Number(n.toFixed(2)));
  const wide = r > 0.2 ? 2 : 0.8;
  const circle = (fill, more = '') => `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fill}" stroke="${INK}" stroke-width="${wide}"${more}/>`;
  if (look === 'gone') return circle('none', ' stroke-dasharray="3 3"');
  if (look === 'second') return circle('#ffd23e') + `<circle cx="${cx}" cy="${cy}" r="${(R * 0.4).toFixed(2)}" fill="${INK}"/>`;
  if (look === 'left') return `<path d="M${cx} ${cy - R}l${R} ${R}l${-R} ${R}l${-R} ${-R}z" fill="#a6dcc0" stroke="${INK}" stroke-width="2"/>`;
  return circle('#e4573d');
}

function block({ size, x, y, look }) {
  if (size === 'one') return dot(x + 0.5, y + 0.5, 0.4, look);
  const [w, h] = WIDE[size].map((n) => n - 0.06);
  const [cols, lines, r] = size === 'ten' ? [5, 2, 0.17] : [10, 10, 0.085];
  let out = `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" rx="5" fill="#f3d6a8" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i < cols * lines; i++) out += dot(x + ((i % cols) + 0.5) * (w / cols), y + (Math.floor(i / cols) + 0.5) * (h / lines), r, look);
  return out;
}

/** The least room between two stops, so that their labels never touch, also on a narrow phone. */
const APART = 40;
const [FIRST, LAST] = [26, 294];

/**
 * Where each stop stands. In proportion where that leaves room; stops close together are pushed
 * apart, as on an empty number line, where the order counts and not the distance.
 * @param {number[]} stops @returns {Map<number, number>} from a number to its x
 */
function places(stops) {
  const sorted = [...stops].sort((a, b) => a - b);
  const [low, high] = [sorted[0], sorted[sorted.length - 1]];
  const xs = sorted.map((n) => FIRST + ((n - low) / (high - low)) * (LAST - FIRST));
  for (let i = 1; i < xs.length; i += 1) xs[i] = Math.max(xs[i], xs[i - 1] + APART);
  xs[xs.length - 1] = LAST;
  for (let i = xs.length - 2; i >= 0; i -= 1) xs[i] = Math.min(xs[i], xs[i + 1] - APART);
  return new Map(sorted.map((n, i) => [n, xs[i]]));
}

function line({ from, jumps }) {
  const stops = [from, ...jumps.map((j) => j.to)];
  const at = places(stops);
  const text = (x, y, words, size) =>
    `<text x="${x.toFixed(1)}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${INK}" stroke="none">${words}</text>`;
  let out = `<path d="M8 74H312" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  jumps.forEach((j) => {
    const [x0, x1] = [at.get(j.from), at.get(j.to)];
    const high0 = 74 - Math.min(46, 18 + Math.abs(x1 - x0) * 0.35);
    out += `<path d="M${x0.toFixed(1)} 70Q${((x0 + x1) / 2).toFixed(1)} ${(high0 - 14).toFixed(1)} ${x1.toFixed(1)} 70" fill="none" stroke="#e4573d" stroke-width="3" stroke-linecap="round"/>`;
    out += text((x0 + x1) / 2, Number((high0 + 1).toFixed(1)), `${j.to > j.from ? '+' : '−'}${Math.abs(j.to - j.from)}`, 14);
  });
  // The last stop is the answer: a question mark, the child works it out.
  stops.forEach((n, i) => {
    const x = at.get(n);
    out += `<circle cx="${x.toFixed(1)}" cy="74" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`
      + text(x, 96, i === stops.length - 1 ? '?' : n, 16);
  });
  return `<svg viewBox="0 0 320 104" aria-hidden="true">${out}</svg>`;
}

/** @param {import('../../contracts.js').Picture} picture @returns {string} our own numbers only, so it is safe as HTML */
export function drawPicture(picture) {
  if (picture.kind === 'line') return line(picture);
  // A small sum keeps small things: 1 x 2 is not drawn as large as 9 x 9.
  const [w, h] = [Math.max(picture.wide, 7) * U + 4, Math.max(picture.high, 3) * U + 4];
  const [x, y] = [(picture.wide * U - w) / 2, (picture.high * U - h) / 2];
  // A high, narrow picture may use more of the height (play.css), so that its dots stay countable.
  return `<svg${h > w ? ' class="is-high"' : ''} viewBox="${[x, y, w, h].map((n) => n.toFixed(1)).join(' ')}" aria-hidden="true">${picture.things.map(block).join('')}</svg>`;
}

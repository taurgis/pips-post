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

function line({ from, to, jumps }) {
  const [low, high] = [Math.min(from, to), Math.max(from, to)];
  const at = (n) => 26 + ((n - low) / (high - low)) * 268;
  const text = (x, y, words, size) =>
    `<text x="${x.toFixed(1)}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${INK}" stroke="none">${words}</text>`;
  let out = `<path d="M8 74H312" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const stops = [from, ...jumps.map((j) => j.to)];
  jumps.forEach((j) => {
    const [x0, x1] = [at(j.from), at(j.to)];
    const high0 = 74 - Math.min(46, 18 + Math.abs(x1 - x0) * 0.35);
    out += `<path d="M${x0.toFixed(1)} 70Q${((x0 + x1) / 2).toFixed(1)} ${(high0 - 14).toFixed(1)} ${x1.toFixed(1)} 70" fill="none" stroke="#e4573d" stroke-width="3" stroke-linecap="round"/>`;
    out += text((x0 + x1) / 2, Number((high0 + 1).toFixed(1)), `${j.to > j.from ? '+' : '−'}${Math.abs(j.to - j.from)}`, 14);
  });
  // The last stop is the answer: a question mark, the child works it out.
  let last = -99;
  stops
    .map((n, i) => [at(n), i === stops.length - 1 ? '?' : n])
    .sort((p, q) => p[0] - q[0])
    .forEach(([x, words]) => {
      const low2 = x - last < 30;
      out += `<circle cx="${x.toFixed(1)}" cy="74" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + text(x, low2 ? 112 : 96, words, 16);
      last = low2 ? -99 : x;
    });
  return `<svg viewBox="0 0 320 118" aria-hidden="true">${out}</svg>`;
}

/** @param {import('../../contracts.js').Picture} picture @returns {string} our own numbers only, so it is safe as HTML */
export function drawPicture(picture) {
  if (picture.kind === 'line') return line(picture);
  // A small sum keeps small things: 1 x 2 is not drawn as large as 9 x 9.
  const [w, h] = [Math.max(picture.wide, 7) * U + 4, Math.max(picture.high, 3) * U + 4];
  const [x, y] = [(picture.wide * U - w) / 2, (picture.high * U - h) / 2];
  return `<svg viewBox="${[x, y, w, h].map((n) => n.toFixed(1)).join(' ')}" aria-hidden="true">${picture.things.map(block).join('')}</svg>`;
}

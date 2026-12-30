/**
 * @file The drawing of the game: Pip looking out of an envelope, the name and the colours. The series
 * rule is Pip's face from the front plus the one thing of this game, on one flat colour. Change it here and
 * run `npm run images`: that redraws the icons, the launch images and the drawings in index.html (loading
 * screen, name on the start screen, error screens).
 *
 * Head and scarf are the engine's flat Pip (`pips-engine/ui/pip-face/`), the same fox in every game.
 */

import { INK } from 'pips-engine/look/ink.js';
import { pipFaceMarkup } from 'pips-engine/ui/pip-face/pip-face.js';
import { BOX_X, MAIN, NAME_WIDTH, TOP } from './name.mjs';

/** The one flat colour behind the icon: a soft rose, which no other Pip game uses. */
export const GROUND = '#f5b5c4';
const CREAM = '#fffbf1';
const SUN = '#ffc53d';
/** The letter box of the street (render/scene/houses.js), and the light on it. */
const RED = '#e4573d';
const SHINE = '#ff9a83';
const WOOD = '#8a5a3b';
/** The inside of the envelope, and the wax of its seal. */
const INSIDE = '#e9d3ab';
const WAX = '#d8402f';
const WAX_DEEP = '#c23424';

/** Pip from the front, in a field of 120 by 120 with his ears at the top. */
const HEAD = pipFaceMarkup();

/** The letter box round 0 0: the box 120 wide and as flat as the bar of a T, its post down to 96, its flag up. */
const BODY = 'M-60 26V-8C-60-26-48-36-30-36H30C48-36 60-26 60-8V26Q60 32 54 32H-54Q-60 32-60 26Z';
const POST = 'M-14 28h28v68h-28z';
const FLAG = 'M60 6v-48h26l-6 9 6 9h-18v30z';

const eye = (x) => [
  `<ellipse cx="${x}" cy="-9" rx="10.5" ry="12.6" fill="#fff" stroke="${INK}" stroke-width="4.2"/>`,
  `<ellipse cx="${x + 1.3}" cy="-7.7" rx="6.3" ry="8.2" fill="${INK}"/><circle cx="${x + 3.4}" cy="-12" r="2.7" fill="#fff"/>`,
].join('');

/** Its slit is a mouth, with a letter in it. */
const LETTER_BOX = [
  `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="${POST}" fill="${WOOD}"/><path d="${FLAG}" fill="${SUN}"/><path d="${BODY}" fill="${RED}"/></g>`,
  `<path d="M-49-10C-48-21-40-26-30-26H4" fill="none" stroke="${SHINE}" stroke-width="6" stroke-linecap="round"/>`,
  eye(-21) + eye(21),
  `<path d="M-30 13Q0 21 30 13" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`,
  '<g transform="translate(1 25) rotate(-4)">',
  `  <path d="M-19-10h38v24h-38z" fill="${CREAM}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="9" cy="3" r="4.5" fill="${RED}"/>`,
  '</g>',
];

/** The edge of a wax seal: round, with soft lumps. @param {number} r */
function wax(r) {
  const points = Array.from({ length: 88 }, (_, i) => {
    const angle = (i / 88) * 2 * Math.PI;
    const far = r * (1 + 0.045 * Math.cos(angle * 11) + 0.027 * Math.sin(angle * 3 + 1));
    return `${(far * Math.cos(angle)).toFixed(1)} ${(far * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
}

const toe = (x, y, turn) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="9.3" transform="rotate(${turn} ${x} ${y})"/>`;

/** The seal round 0 0, with the print of Pip's paw. */
const SEAL = [
  `<path d="${wax(56)}" fill="${WAX}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>`,
  `<circle r="39" fill="${WAX_DEEP}" stroke="${SHINE}" stroke-width="3.4"/>`,
  '<g transform="translate(0 -2) scale(1.08)" fill="#ffd9cf">',
  `  <path d="M0 2c10 0 20 10 18 19-2 8-10 6-18 6s-16 2-18-6C-20 12-10 2 0 2z"/>${toe(-20, -3, -28)}${toe(-7.5, -14, -8)}${toe(7.5, -14, 8)}${toe(20, -3, 28)}`,
  '</g>',
];

/** Pip in the envelope, in a field of 512 by 512: its back, his head, its front with the seal. */
const EMBLEM = [
  `<path d="M56 262L256 128L456 262V300H56Z" fill="${INSIDE}" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>`,
  `<g transform="translate(66 20) scale(3.17)">${HEAD}</g>`,
  `<g stroke="${INK}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round">`,
  `  <path d="M56 262L256 388L456 262V452Q456 468 440 468H72Q56 468 56 452Z" fill="${CREAM}"/><path d="M64 460L206 352M448 460L306 352" fill="none"/>`,
  '</g>',
  '<g transform="translate(256 384)">',
  ...SEAL.map((line) => `  ${line}`),
  '</g>',
];

/** Cream letters with ink behind them, for the sky and the grass of every village. */
const letters = (d) =>
  `<path fill="${CREAM}" stroke="${INK}" stroke-width="14" stroke-linejoin="round" paint-order="stroke" d="${d}"/>`;

/** The name with the yellow line of the series under it, and a letter box for the T. */
const NAME = [
  letters(TOP),
  `<rect x="0" y="238" width="${NAME_WIDTH}" height="22" rx="11" fill="${SUN}"/>`,
  letters(MAIN),
  `<g transform="translate(${BOX_X} 128)">`,
  // A cream edge, so that it stands out against a night sky.
  `  <g fill="${CREAM}" stroke="${CREAM}" stroke-width="20" stroke-linejoin="round"><path d="${BODY}"/><path d="${POST}"/><path d="${FLAG}"/></g>`,
  ...LETTER_BOX.map((line) => `  ${line}`),
  '</g>',
];

/** What each drawing fills; the screens use the same numbers. */
export const BOXES = {
  pip: '36 24 440 460',
  name: `-14 -14 ${NAME_WIDTH + 28} 288`,
};

/**
 * How large the drawing stands in an icon. A maskable icon keeps everything inside the circle that every
 * launcher keeps.
 */
const ICON = 1;
const MASKABLE = 0.74;

/** The square icon, 512 wide. @param {{ rounded?: boolean, maskable?: boolean }} [look] */
export function iconSvg({ rounded = false, maskable = false } = {}) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    `  <rect width="512" height="512"${rounded ? ' rx="112"' : ''} fill="${GROUND}"/>`,
    `  <g transform="translate(256 256) scale(${maskable ? MASKABLE : ICON}) translate(-256 -254)">`,
    ...EMBLEM.map((line) => `    ${line}`),
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/** The drawings as index.html holds them, once, for every screen to use. */
export function drawings() {
  const group = (id, lines) => [`      <g id="${id}">`, ...lines.map((line) => `        ${line}`), '      </g>'];
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    ...group('pip-emblem', EMBLEM),
    ...group('pip-name', NAME),
    '    </defs>',
    '  </svg>',
  ].join('\n');
}

/** Screens of iPhones and iPads: width and height in points, upright, and pixels per point. */
const DEVICES = [
  [320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3],
  // iPhone Duo, closed and open.
  [466, 678, 3], [669, 951, 3],
  [744, 1133, 2], [768, 1024, 2], [810, 1080, 2], [834, 1112, 2], [820, 1180, 2], [834, 1194, 2],
  [834, 1210, 2], [1024, 1366, 2], [1032, 1376, 2],
];

/** Each device upright and on its side, because a child often holds an iPad sideways. */
export const LAUNCH = DEVICES.flatMap(([width, height, ratio]) => ['portrait', 'landscape'].map((orientation) => {
  const [w, h] = orientation === 'portrait' ? [width, height] : [height, width];
  return { width, height, ratio, orientation, view: { width: w, height: h }, file: `splash/splash-${w * ratio}x${h * ratio}.png` };
}));

/** iOS shows a launch image only if one of these fits the device exactly. */
const launchLinks = () => LAUNCH.map(({ width, height, ratio, orientation, file }) =>
  `  <link rel="apple-touch-startup-image" href="./${file}" media="(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})">`,
).join('\n');

/** Put `text` between the lines `<!-- name -->` and `<!-- /name -->`. */
function between(html, name, text) {
  const pattern = new RegExp(`(<!-- ${name} -->\\n)(?:[\\s\\S]*?\\n)??([ \\t]*<!-- /${name} -->)`);
  if (!pattern.test(html)) throw new Error(`index.html: the ${name} marks are missing`);
  return html.replace(pattern, (_, open, close) => `${open}${text}\n${close}`);
}

export const withDrawings = (html) => between(between(html, 'launch-images', launchLinks()), 'drawings', drawings());

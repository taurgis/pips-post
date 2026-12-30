/**
 * @file How a house moves when a child picks it, as numbers: a hop, a jelly, a rock, a shake of the head. No Three.js, so a test
 * can follow every move. All of them end where they began, and none takes a house out of its place.
 */

const { abs, cos, max, min, PI, sin } = Math;

/** Half the way from one house to the next: no house comes further than this from its middle. */
export const ROOM = 1.175;
/** How thin a house may be drawn to make room for its own rocking. */
const THIN = 0.86;

/** @typedef {{ x: number, y: number, sx: number, sy: number, rz: number, ry: number }} Pose */

/** 0 outside `from` to `to`, and one rounded hill of `high` between. */
const hill = (k, from, to, high) => (k > from && k < to ? high * sin((PI * (k - from)) / (to - from)) : 0);

/** The glad moves, from 0 to 1. @type {Record<string, (k: number) => Partial<Pose>>} */
const RIGHT = {
  hop(k) {
    const squash = hill(k, 0, 0.18, 0.12) + hill(k, 0.66, 0.86, 0.1);
    return { y: hill(k, 0.18, 0.66, 0.22), sx: 1 + squash * 0.6, sy: 1 - squash };
  },
  bounce(k) {
    const squash = hill(k, 0.42, 0.56, 0.09) + hill(k, 0.84, 1, 0.06);
    return { y: hill(k, 0, 0.46, 0.18) + hill(k, 0.52, 0.86, 0.11), sx: 1 + squash * 0.6, sy: 1 - squash };
  },
  jelly(k) {
    const wave = sin(k * PI * 5) * (1 - k);
    return { sx: 1 - 0.09 * wave, sy: 1 + 0.14 * wave };
  },
  stretch(k) {
    const tall = hill(k, 0, 0.5, 0.17) - hill(k, 0.5, 0.8, 0.09);
    return { sx: 1 - tall * 0.5, sy: 1 + tall };
  },
  wobble: (k) => ({ rz: 0.09 * sin(k * PI * 6) * (1 - k) }),
  sway: (k) => ({ rz: 0.095 * sin(k * PI * 3) * (1 - k * 0.6) }),
  float: (k) => ({ y: max(0, 0.26 * sin(PI * k)), rz: 0.05 * sin(2 * PI * k) }),
  pop(k) {
    const grown = 0.12 * sin(k * PI * 3) * (1 - k);
    return { sx: 1 + grown, sy: 1 + grown };
  },
};

/** The moves of a house that was the wrong one: slow and small. It shakes its head, or shrugs and sinks a little. */
const WRONG = {
  no: (k) => ({ ry: 0.2 * sin(k * PI * 4) * (1 - k * 0.3) }),
  shrug(k) {
    const up = hill(k, 0, 0.3, 0.035) - hill(k, 0.3, 1, 0.06);
    return { sx: 1 - up * 0.5, sy: 1 + up };
  },
};

export const RIGHT_MOVES = Object.keys(RIGHT);
export const WRONG_MOVES = Object.keys(WRONG);
/** Every move by its name. @type {Record<string, (k: number) => Partial<Pose>>} */
export const MOVES = { ...RIGHT, ...WRONG };

/** @param {string} move @param {number} k 0 to 1 @returns {Pose} */
export function poseAt(move, k) {
  const still = { x: 0, y: 0, sx: 1, sy: 1, rz: 0, ry: 0 };
  return k <= 0 || k >= 1 ? still : { ...still, ...MOVES[move](k) };
}

/** @typedef {{ half: number, deep: number, high: number }} Size of a house: half its width and depth, and its top */

/**
 * The same pose, kept clear of the neighbours: a house that rocks draws itself thinner first, and rocks less
 * when that is not enough. A house that is wider at rest than its room never gets wider.
 * @param {Pose} pose @param {Size} size @param {number} [turn] how the house stands in its street
 * @returns {Pose}
 */
export function within(pose, { half, deep, high }, turn = 0) {
  const across = (angle) => half * abs(cos(angle)) + deep * abs(sin(angle));
  const limit = max(ROOM, across(turn));
  const unit = across(turn + pose.ry);
  const side = abs(pose.x) + high * sin(abs(pose.rz));
  const sx = max(THIN, min(pose.sx, (limit - side) / unit));
  const left = max(0, limit - sx * unit);
  const less = side > left ? left / side : 1;
  return { ...pose, sx, x: pose.x * less, rz: pose.rz * less };
}

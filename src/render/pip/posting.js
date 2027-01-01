/**
 * @file The ways in which Pip posts a letter: what his body does, how far he goes, and where the letter is.
 * Each way fits every letter box, because it asks only how high the slit is. No Three.js, so a test can
 * follow every movement.
 *
 * Heights and places are in Pip's own units (pips-engine/fox/poses.js): two of the world is one of his.
 */

import { crouched, diving, pushing, sitting, standing } from 'pips-engine/fox/poses.js';
import { along, clamp, lerp, mix, paw, PAWS, spine, tail } from 'pips-engine/fox/sheet.js';

/** @typedef {import('pips-engine/fox/sheet.js').Sheet} Sheet */

/** World units in one of his. */
const UNIT = 2;
/** The lowest the middle of a paw may be. */
const PAW_FLOOR = 0.024;
/** His mouth, seen from where his head turns: what the ways below aim at a slit. */
const MOUTH = [-0.03, 0.25];

const { cos, PI, sin } = Math;
const smooth = (k) => { const u = clamp(k); return u * u * (3 - 2 * u); };
/** 0 before `a`, 1 after `b`. */
const from = (k, a, b) => smooth((k - a) / (b - a));

/** Sets his head so that what he holds is `y` high, his nose `tip` down. */
const mouthAt = (s, y, z, tip) => Object.assign(s, {
  hp: tip, hz: z, hy: y - MOUTH[0] * cos(tip) + MOUTH[1] * sin(tip),
});

const HAPPY = [[0, 0.02, -0.04], [0, 0.06, -0.085], [0, 0.118, -0.11], [0, 0.182, -0.11], [0, 0.245, -0.09], [0, 0.29, -0.048]];

/** On his four paws, his body `forth` forward and low, his neck out: his mouth is `y` high. */
function stretched(y, forth, tip = 0.12) {
  const s = standing();
  const low = 0.02 + forth * 0.25;
  spine(s, [[0.292 - low * 0.2, -0.17 + forth], [0.3 - low, -0.07 + forth], [0.285 - low * 1.4, 0.035 + forth], [0.335 - low, 0.1 + forth], [0.5, 0.2]]);
  mouthAt(s, y, 0.17 + forth * 1.5, tip);
  s.ny = lerp(s.ny, s.hy - 0.13, 0.6);
  tail(s, HAPPY);
  s.awake = 1;
  return s;
}

/** Drawn back a little before he goes: chest low, head up. */
function ready() {
  const s = mix(standing(), crouched(), 0.35);
  s.hp = -0.12;
  s.hz -= 0.03;
  s.awake = 1;
  return s;
}

/** Up on his hind legs, leaning with his front paws against the box, his mouth `y` high. `slid`: how far he
 *  has leaned forward from where his hind paws stand. */
function upright(y, tip, out = 0, slid = 0.06) {
  const s = standing();
  spine(s, [[0.262, -0.125], [0.345, -0.075], [0.425, 0], [0.47, 0.05], [0.6, 0.11]]);
  mouthAt(s, y, 0.12 + out, tip);
  s.ny = lerp(0.485, s.hy - 0.08, 0.45);
  s.nz = lerp(0.05, s.hz - 0.08, 0.5);
  Object.assign(s, { knee: 0.3, elbow: 0.7, awake: 1 });
  paw(s, 'fL', 0.115, 0.44, 0.235, -0.5, -0.6);
  paw(s, 'fR', -0.115, 0.43, 0.235, -0.5, -0.6);
  paw(s, 'hL', 0.075, 0.024, -0.13 - slid);
  paw(s, 'hR', -0.075, 0.024, -0.07 - slid);
  tail(s, [[0, 0.0, -0.05], [0, -0.04, -0.1], [0, -0.1, -0.13], [0, -0.165, -0.16], [0, -0.2, -0.22], [0, -0.19, -0.29]]);
  return s;
}

/** His face to the child, glad. */
const glad = (s, turn) => Object.assign({ ...s }, { hw: turn, hp: -0.06, hr: 0.16, mouth: 0.6, neck: 1, awake: 0 });

/**
 * One way of posting.
 * @typedef {Object} Posting
 * @property {number} long seconds
 * @property {number} far from the slit to the middle of him where he stops, in the world
 * @property {(y: number) => [number, Sheet][]} frames what his body goes through, for a slit so high
 * @property {(k: number) => { ahead: number, up: number }} [path] where he goes besides, in the world
 * @property {[number, number]} give when the letter comes to the slit, and when it is in
 * @property {(k: number) => number} push how far the letter is in, 0 to 1
 * @property {{ from: number, to: number, high: number, turns: number }} [fly] when it goes through the air
 */

/** @type {Record<string, Posting>} */
export const POSTINGS = {
  /** He puts it in the slit and pushes it on with his nose, twice. */
  nose: {
    long: 1.5,
    far: 1.06,
    frames: (y) => {
      const near = stretched(y, 0.02);
      const deep = stretched(y, 0.075);
      return [[0, standing()], [0.15, ready()], [0.36, near], [0.5, stretched(y, 0.05)], [0.6, stretched(y + 0.012, 0.015, 0.02)], [0.72, deep], [0.82, stretched(y + 0.03, 0, -0.08)], [1, standing()]];
    },
    give: [0.3, 0.72],
    push: (k) => 0.4 * from(k, 0.37, 0.5) + 0.6 * from(k, 0.62, 0.72),
  },
  /** Up on his hind legs with his paws on the box, as a fox at a fence. */
  upright: {
    long: 1.9,
    far: 0.89,
    frames: (y) => {
      const up = upright(0.6, -0.15, -0.045);
      return [[0, standing()], [0.13, crouched()], [0.32, up], [0.45, upright(y + 0.02, 0.3, -0.045)], [0.54, upright(y, 0.35, 0.03)], [0.63, upright(y + 0.03, 0.3, 0.01)], [0.74, glad(up, -0.8)], [0.86, glad(up, -0.8)], [1, standing()]];
    },
    // He leans in as he comes up, and his hind paws stay where they are.
    path: (k) => ({ ahead: 0.12 * from(k, 0.2, 0.44) * (1 - from(k, 0.87, 1)), up: 0 }),
    give: [0.42, 0.62],
    push: (k) => from(k, 0.49, 0.61),
  },
  /** The leap of a fox after a mouse: high up, nose first down, and the letter is in. */
  pounce: {
    long: 1.95,
    far: 1.78,
    frames: (y) => {
      const wiggle = (way) => { const s = crouched(); s.px += 0.02 * way; s.mx += 0.01 * way; return s; };
      const top = diving();
      spine(top, [[0.36, -0.15], [0.39, -0.05], [0.36, 0.04], [0.375, 0.1], [0.45, 0.18]]);
      top.hp = 0.3;
      return [[0, standing()], [0.12, crouched()], [0.17, wiggle(1)], [0.22, wiggle(-1)], [0.27, wiggle(1)], [0.34, pushing()], [0.46, top], [0.59, diving()], [0.66, stretched(y, 0.05, 0.3)], [0.75, stretched(y, 0.07)], [0.84, stretched(y + 0.04, 0, -0.1)], [1, standing()]];
    },
    path: (k) => {
      const u = clamp((k - 0.32) / 0.3);
      return { ahead: 0.72 * u, up: 1.05 * 4 * u * (1 - u) };
    },
    give: [0.6, 0.75],
    push: (k) => 0.4 * from(k, 0.62, 0.67) + 0.6 * from(k, 0.69, 0.75),
  },
  /** A swing of his head, and it flies. */
  toss: {
    long: 1.6,
    far: 1.6,
    frames: () => {
      const low = mix(standing(), crouched(), 0.8);
      Object.assign(low, { hp: 0.45, hy: 0.33, awake: 1 });
      const up = pushing();
      spine(up, [[0.29, -0.13], [0.33, -0.04], [0.37, 0.045], [0.43, 0.075], [0.575, 0.12]]);
      Object.assign(up, { hp: -0.5, mouth: 0.5, awake: 1 });
      paw(up, 'fL', 0.064, 0.12, 0.12, 0.8, 0.7);
      paw(up, 'fR', -0.064, 0.1, 0.1, 0.8, 0.7);
      const look = standing();
      Object.assign(look, { hp: -0.1, hy: 0.53, awake: 1, mouth: 0.35 });
      return [[0, standing()], [0.2, low], [0.26, low], [0.36, up], [0.48, look], [0.74, look], [0.84, glad(look, -0.9)], [0.92, glad(look, -0.9)], [1, standing()]];
    },
    give: [0.34, 0.75],
    fly: { from: 0.34, to: 0.7, high: 0.75, turns: 2 },
    push: (k) => from(k, 0.67, 0.75),
  },
  /** Half in with his mouth, and then he pats it on with a paw. */
  paw: {
    long: 2,
    far: 1.02,
    frames: (y) => {
      const pat = (up, out) => {
        const s = standing();
        spine(s, [[0.24, -0.16], [0.3, -0.07], [0.345, 0.025], [0.415, 0.05], [0.565, 0.075]]);
        paw(s, 'fR', -0.045, y + up, out, 0.4, 0.1);
        paw(s, 'fL', 0.05, 0.024, 0.1);
        Object.assign(s, { hp: 0.05 - up, hw: -0.3, hr: 0.16, awake: 1, elbow: 0.2, mouth: 0.25 });
        return s;
      };
      return [[0, standing()], [0.13, ready()], [0.3, stretched(y, 0.05)], [0.4, stretched(y + 0.02, 0, -0.05)], [0.49, pat(0.09, 0.2)], [0.56, pat(0, 0.27)], [0.64, pat(0.09, 0.2)], [0.71, pat(0, 0.28)], [0.83, glad(standing(), -0.9)], [0.9, glad(standing(), -0.9)], [1, standing()]];
    },
    give: [0.24, 0.71],
    push: (k) => 0.2 * from(k, 0.29, 0.36) + 0.35 * from(k, 0.52, 0.56) + 0.45 * from(k, 0.67, 0.71),
  },
  /** In it goes, and then he has to see whether it is really there. */
  peek: {
    long: 1.9,
    far: 1.04,
    frames: (y) => {
      const look = (roll, out) => { const s = stretched(y + 0.015, 0.05 + out, 0.05); s.hr = roll; return s; };
      return [[0, standing()], [0.12, ready()], [0.28, stretched(y, 0.06)], [0.38, stretched(y + 0.06, 0, -0.1)], [0.5, look(0.5, 0)], [0.6, look(0.55, 0.01)], [0.7, look(-0.5, 0)], [0.8, glad(standing(), -0.95)], [0.9, glad(standing(), -0.95)], [1, sitting()]];
    },
    give: [0.22, 0.36],
    push: (k) => from(k, 0.27, 0.35),
  },
};

/** What he does at `k` of the way through. @param {Posting} way @param {number} slit how high, in the world */
export function framesOf(way, slit) {
  return way.frames(slit / UNIT);
}

/** For pips-engine: his body on a way of posting. `more.frames` are those of `framesOf`. */
export function postingSheet(k, { frames }) {
  const s = { ...along(frames, k) };
  // Between two poses a paw could dip into the ground.
  for (const end of PAWS) s[`${end}y`] = Math.max(s[`${end}y`], PAW_FLOOR);
  return s;
}

/** Where the letter is between his mouth (0) and the slit (1), and how high it flies above that way. */
export function letterAt(way, k) {
  const [start, end] = way.fly ? [way.fly.from, way.fly.to] : [way.give[0], way.give[0] + 0.1];
  const u = clamp((k - start) / (end - start));
  return {
    to: way.fly ? u : smooth(u),
    // In his mouth he brings it level before he comes near, or a corner would go into the box.
    flat: way.fly ? u : from(k, start - 0.12, start),
    up: way.fly ? way.fly.high * 4 * u * (1 - u) * 0.6 : 0,
    spin: way.fly ? way.fly.turns * 2 * PI * u : 0,
    push: way.push(k),
  };
}

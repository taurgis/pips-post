/**
 * @file What a picked house does. The right one moves gladly, its lights go on and little things fly up,
 * as render/places/taps.js says for its village, another of its three each time. A wrong one thinks "hmm..."
 * and shakes its head: less to see than the right one, no lights and nothing that flies. With calm motion
 * only the lights or the thought show.
 */

import { Color, Matrix4, Mesh, Quaternion, Shape, Vector3 } from 'three';
import { createBurst, BURST_SHAPES } from 'pips-engine/feel/burst.js';
import { cyl, merge, soft } from 'pips-engine/look/geo.js';
import { plainMaterial } from 'pips-engine/look/materials.js';
import { flat } from '../places/villages/parts.js';
import { tapOf } from '../places/taps.js';
import { createBag } from './bag.js';
import { BITS } from './bits.js';
import { poseAt, within, WRONG_MOVES } from './tap.js';

/** How hard what flies up falls, unless its village says otherwise: it hangs about the roof. */
const FALL = 1.2;
/** Seconds a house takes to move and to stay lit, or to think. */
export const TAP_S = 0.9;
const PANE = '#ffe45c';
const SHINE = '#ffa400';
/** Brighter than white, so that the toon light leaves it white and not grey. */
const CLOUD = { dark: new Color(1.5, 1.5, 1.5), light: new Color(1.7, 1.7, 1.7) };
const INK = '#4a5568';
const SIZE = 0.26;
/** Thin shapes, drawn larger so that they can be told apart. */
const LARGE = { note: 0.4, lantern: 0.46, coin: 0.36, ghost: 0.32, flake: 0.32 };

/** What has a top and a bottom does not tumble. */
const UPRIGHT = new Set(['lantern', 'ghost', 'heart', 'note', 'bat', 'butterfly', 'fish']);
const matrix = new Matrix4();
const [spot, facing, turned, scale] = [new Vector3(), new Quaternion(), new Quaternion(), new Vector3()];

/** Turns the pieces of the engine's burst back upright, as it lets each one spin. */
function stand(mesh, camera) {
  camera.getWorldQuaternion(facing);
  for (let i = 0; i < mesh.count; i += 1) {
    mesh.getMatrixAt(i, matrix);
    matrix.decompose(spot, turned, scale);
    mesh.setMatrixAt(i, matrix.compose(spot, facing, scale));
  }
}

/** A lit window or lamp: the pane, and strokes of light round it, so that it is more than a colour. */
function light([x, y, z, wide, high]) {
  const pane = high === undefined
    ? cyl({ c: [x, y, z], r: wide, len: 0.012, axis: 'z', sides: 14 }, soft(PANE))
    : flat([x, y, z], [wide, high, 0.012], PANE);
  const [across, up] = high === undefined ? [wide * 0.8, wide * 0.8] : [wide / 2, high / 2];
  return [pane, ...[-1, 1].flatMap((side) => [-1, 1].map((end) => flat(
    [x + side * (across + 0.07), y + end * (up + 0.07), z], [0.11, 0.035, 0.012], SHINE, [0, 0, side * end * Math.PI / 4],
  )))];
}

/** @param {number[][]} lights as `Tap.lights` gives them */
export const lightShape = (lights) => merge(lights.flatMap(light));

/** An oval, flat against the street. */
const oval = (x, y, z, wide, high, colour) => cyl({ c: [0, 0, 0], r: 1, len: 0.02, axis: 'z', sides: 14 }, colour).scale(wide, high, 1).translate(x, y, z);

/**
 * Where the middle of the thought is, from the floor of its house, so that it is clear of the number plate:
 * above the plate where houses stand side by side, and beside it at the one house, which the camera shows so
 * large that there is no room above.
 */
export const THOUGHT = { above: { x: 0.55, y: 2.56 }, beside: { x: 1.27, y: 2.25 }, z: 0.95 };

/** A thought with three dots in it, and two small clouds beside it: "hmm, not here". Its middle is at 0. */
export function thought() {
  const puffs = [[0, 0, 0.32, 0.2], [-0.38, -0.11, 0.05, 0.05], [-0.48, -0.17, 0.028, 0.028]];
  const made = merge([
    ...puffs.map(([x, y, wide, high]) => oval(x, y, 0, wide + 0.035, high + 0.035, soft(INK))),
    ...puffs.map(([x, y, wide, high]) => oval(x, y, 0.014, wide, high, CLOUD)),
    ...[-0.15, 0, 0.15].map((x) => oval(x, 0, 0.028, 0.05, 0.05, soft(INK))),
  ]);
  made.name = 'thought';
  return made;
}

/**
 * How wide, deep and high a house is, without the bank under it and the box before it.
 * @param {import('three').BufferGeometry} geometry @param {number} floor the height the house stands on
 */
export function sizeOf(geometry, floor) {
  const { array, count } = geometry.attributes.position;
  const size = { half: 0, deep: 0, high: 0 };
  for (let i = 0; i < count; i += 1) {
    const [x, y, z] = [array[i * 3], array[i * 3 + 1], array[i * 3 + 2]];
    size.high = Math.max(size.high, y);
    if (y < floor + 0.15 || z > 0.95) continue;
    size.half = Math.max(size.half, Math.abs(x));
    size.deep = Math.max(size.deep, Math.abs(z));
  }
  return size;
}

/** A house of a street, as `row.home` gives it. @typedef {{ home: import('three').Group, lights: import('three').Mesh, kind: number, x: number, y: number, z: number, turn: number, shape: import('three').BufferGeometry }} Home */

export const lamp = () => {
  const mesh = new Mesh(undefined, plainMaterial);
  mesh.visible = false;
  return mesh;
};

/**
 * @param {import('three').Scene} scene @param {import('three').Camera} camera
 * @param {() => number} [dice] which of its answers a house gives
 */
export function createTaps(scene, camera, dice = Math.random) {
  /** One for each shape and fall, made when first needed: they share one program. */
  const bursts = new Map();
  /** The lights of the place that is shown, by kind of house, and the one thought. */
  const made = new Map();
  /** Whose turn it is: for each place among its three, and among the two ways to say no. */
  const turns = new Map();
  const no = createBag(WRONG_MOVES, dice);
  let place = null;
  /** @type {{ home: Home, size: import('./tap.js').Size, move: string, calm: boolean, at: number } | null} */
  let now = null;
  const top = new Vector3();

  function burstFor(bits, pull) {
    const name = `${bits}:${pull}`;
    if (!bursts.has(name)) {
      const shape = BURST_SHAPES[bits]?.() ?? BITS[bits](new Shape());
      const burst = createBurst({ parent: scene, camera, shape, colours: ['#ffffff'], pull, most: 48 });
      // Drawn before the number plates, so that they go over what flies up: the answer stays readable.
      burst.mesh.renderOrder = -1;
      bursts.set(name, burst);
    }
    return bursts.get(name);
  }

  function shapeFor(name, build) {
    if (!made.has(name)) made.set(name, build());
    return made.get(name);
  }

  /** The whole home: house, box and plate. It squashes from its own floor, also on a bank. */
  function move({ home, x, y, z, turn }, pose) {
    home.position.set(x + pose.x, pose.y + y * (1 - pose.sy), z);
    home.scale.set(pose.sx, pose.sy, pose.sx);
    home.rotation.set(0, turn + pose.ry, pose.rz);
  }

  function stop() {
    if (!now) return;
    move(now.home, poseAt(now.move, 0));
    now.home.lights.visible = false;
    now = null;
  }

  function forget() {
    for (const shape of made.values()) shape.dispose();
    made.clear();
  }

  /** Glad: the lights on, and something flies up. @returns {string} the move */
  function cheer(home, tap, calm) {
    if (!turns.has(tap)) turns.set(tap, createBag(tap.right.map((_, i) => String(i)), dice));
    const [how, bits, colours, pull = FALL] = tap.right[Number(turns.get(tap)())];
    home.lights.geometry = shapeFor(`on:${home.kind}`, () => lightShape(tap.lights(home.kind)));
    if (calm) return how;
    home.home.updateWorldMatrix(true, false);
    const from = /** @type {[number, number, number]} */ (home.home.localToWorld(top.set(0, home.y + 2.15, 0.92)).toArray());
    burstFor(bits, pull).burst(colours.map(() => from), { count: Math.ceil(12 / colours.length), size: LARGE[bits] ?? SIZE, speed: 2.3, long: TAP_S, tint: colours });
    return how;
  }

  // Made before the first tap: no program is made while a child plays.
  const first = burstFor('flower', FALL).mesh;

  return {
    /** What the engine has to make a program for, behind the start screen. */
    first,
    stop,
    /**
     * @param {Home} home @param {import('../places/village.js').Place} look
     * @param {boolean} right @param {boolean} calm
     */
    start(home, look, right, calm) {
      stop();
      if (look !== place) forget();
      place = look;
      const size = sizeOf(home.shape, home.y);
      let how;
      if (right) {
        how = cheer(home, tapOf(look), calm);
        home.lights.position.set(0, home.y, 0);
      } else {
        how = no();
        home.lights.geometry = shapeFor('hmm', thought);
        const [at, higher] = home.alone ? [THOUGHT.beside, 0] : [THOUGHT.above, tapOf(look).higher ?? 0];
        home.lights.position.set(at.x, home.y + at.y + higher, THOUGHT.z);
      }
      home.lights.visible = true;
      now = { home, size, move: how, calm, at: 0 };
    },
    get busy() { return now !== null || [...bursts.values()].some((one) => one.active); },
    /** @param {number} dt seconds */
    update(dt) {
      for (const [name, one] of bursts) {
        one.update(dt);
        if (one.active && UPRIGHT.has(name.split(':')[0])) stand(one.mesh, camera);
      }
      if (!now) return;
      now.at += dt;
      const k = now.at / TAP_S;
      if (k >= 1) {
        stop();
        return;
      }
      if (!now.calm) move(now.home, within(poseAt(now.move, k), now.size, now.home.turn));
    },
    dispose() {
      stop();
      forget();
      for (const one of bursts.values()) one.dispose();
      bursts.clear();
    },
  };
}

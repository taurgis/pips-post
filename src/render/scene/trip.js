/**
 * @file Pip's way to a letter box and back, as numbers: where he is, which way he faces, how far he has
 * walked. No Three.js, so a test can follow the whole walk.
 */

/** Units a second, at a trot. Slower than it could be: children have to see what happens. */
const SPEED = 4;
const TURN = 0.28;
const GIVE = 0.55;
/** After a tap everything goes this much quicker. Nothing is cut off. */
const HURRY = 2.6;

const { abs, atan2, hypot, min, PI, sin } = Math;
const smooth = (k) => k * k * (3 - 2 * k);
/** The short way round from one angle to another. */
const between = (from, to, k) => from + (((to - from + 3 * PI) % (2 * PI)) - PI) * k;

/** @typedef {{ x: number, z: number, turn: number }} Spot */

/**
 * @param {Spot} home where he sits, facing the child
 * @param {{ x: number, z: number }} stop where he stands at the box
 * @param {number} toBox which way he faces there
 */
export function createTrip(home, stop, toBox) {
  const way = hypot(stop.x - home.x, stop.z - home.z);
  const there = atan2(stop.x - home.x, stop.z - home.z);
  const back = there + PI;
  const walk = way / SPEED;
  const parts = [
    { long: TURN, at: (k) => ({ ...home, turn: between(home.turn, there, smooth(k)), how: 'turn', k }) },
    { long: walk, at: (k) => ({ ...along(k), turn: there, how: 'go', far: way * k, k: ease(k) }) },
    { long: TURN / 2, at: (k) => ({ ...stop, turn: between(there, toBox, smooth(k)), how: 'turn', k }) },
    { long: GIVE, at: (k) => ({ ...stop, turn: toBox, how: 'turn', k: 1, give: k }) },
    { long: TURN, at: (k) => ({ ...stop, turn: between(toBox, back, smooth(k)), how: 'turn', k, give: 1 }) },
    { long: walk, at: (k) => ({ ...along(1 - k), turn: back, how: 'go', far: way * (1 + k), k: ease(k), give: 1 }) },
    { long: TURN, at: (k) => ({ ...home, turn: between(back, home.turn, smooth(k)), how: 'turn', k, give: 1 }) },
  ];
  const long = parts.reduce((sum, part) => sum + part.long, 0);
  function along(k) {
    return { x: home.x + (stop.x - home.x) * k, z: home.z + (stop.z - home.z) * k };
  }
  /** Into his trot and out of it again, in a tenth of a second or so. */
  function ease(k) {
    return min(1, sin(PI * k) * (1 + walk * 4));
  }
  let at = 0;
  let pace = 1;
  return {
    hurry() { pace = HURRY; },
    /**
     * @param {number} dt seconds
     * @returns {{ x: number, z: number, turn: number, how: string, k: number, far?: number, give?: number, over: boolean }}
     *   `give`: 0 to 1 while the letter goes into the box, 1 after that
     */
    step(dt) {
      at = min(long, at + dt * pace);
      let left = at;
      for (const part of parts) {
        if (left <= part.long) return { ...part.at(abs(left / part.long)), over: at >= long };
        left -= part.long;
      }
      return { ...home, how: 'stand', k: 1, give: 1, over: true };
    },
  };
}

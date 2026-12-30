/**
 * @file Pip's way to a letter box and back, as numbers: where he is, which way he faces, how far he has
 * walked, and between the two how he posts the letter. No Three.js, so a test can follow the whole walk.
 */

/** Units a second, at a trot. Slower than it could be: children have to see what happens. */
const SPEED = 4;
const TURN = 0.28;
/** After a tap everything goes this much quicker. Nothing is cut off. */
const HURRY = 2.6;
/** So long the letter box takes for its answer. It goes on while Pip walks back. */
const ANSWER = 1.1;

const { abs, atan2, cos, hypot, max, min, PI, sin } = Math;
const smooth = (k) => k * k * (3 - 2 * k);
/** The short way round from one angle to another. */
const between = (from, to, k) => from + (((to - from + 3 * PI) % (2 * PI)) - PI) * k;

/** @typedef {{ x: number, z: number, turn: number }} Spot */

/** Where he sits, facing the child. */
export const HOME = { x: 0, z: 2.1, turn: 0.22 };
/** Which way he faces at a box: to the right, so that the child sees him from the side. */
const TO_BOX = 1.95;

/**
 * Where he stands to post a letter. @param {{ x: number, z: number }} slit in the world
 * @param {number} turn of the house @param {import('../pip/posting.js').Posting} posting
 */
export function standAt(slit, turn, { far }) {
  const toBox = TO_BOX + turn;
  return { stop: { x: slit.x - sin(toBox) * far, z: slit.z - cos(toBox) * far }, toBox };
}

/**
 * @param {Spot} home where he sits, facing the child
 * @param {{ x: number, z: number }} stop where he stands at the box
 * @param {number} toBox which way he faces there
 * @param {import('../pip/posting.js').Posting} posting how he posts the letter
 */
export function createTrip(home, stop, toBox, posting) {
  const { long: give, path = () => ({ ahead: 0, up: 0 }) } = posting;
  /** Where he is while he posts it, and from where he goes back. */
  const at = (k) => {
    const { ahead, up } = path(k);
    return { x: stop.x + sin(toBox) * ahead, y: up, z: stop.z + cos(toBox) * ahead };
  };
  const end = at(1);
  const [there, away] = [leg(home, stop), leg(end, home)];
  const parts = [
    { long: TURN, at: (k) => ({ ...home, turn: between(home.turn, there.turn, smooth(k)), how: 'turn', k }) },
    { long: there.long, at: (k) => ({ ...there.at(k), how: 'go' }) },
    { long: TURN / 2, at: (k) => ({ ...stop, turn: between(there.turn, toBox, smooth(k)), how: 'turn', k }) },
    { long: give, at: (k) => ({ ...at(k), turn: toBox, how: 'post', k, give: k }) },
    { long: TURN, at: (k) => ({ ...end, turn: between(toBox, away.turn, smooth(k)), how: 'turn', k, give: 1 }) },
    { long: away.long, at: (k) => ({ ...away.at(k), how: 'go', give: 1 }) },
    { long: TURN, at: (k) => ({ ...home, turn: between(away.turn, home.turn, smooth(k)), how: 'turn', k, give: 1 }) },
  ];
  const long = parts.reduce((sum, part) => sum + part.long, 0);
  const letterIn = parts[0].long + parts[1].long + parts[2].long + give * posting.give[1];
  /** A walk in a straight line. */
  function leg(a, b) {
    const way = hypot(b.x - a.x, b.z - a.z);
    const seconds = way / SPEED;
    return {
      long: seconds,
      turn: atan2(b.x - a.x, b.z - a.z),
      at: (k) => ({
        x: a.x + (b.x - a.x) * k,
        z: a.z + (b.z - a.z) * k,
        turn: atan2(b.x - a.x, b.z - a.z),
        far: way * k,
        // Into his trot and out of it again, in a tenth of a second or so.
        k: min(1, sin(PI * k) * (1 + seconds * 4)),
      }),
    };
  }
  let now = 0;
  let pace = 1;
  return {
    hurry() { pace = HURRY; },
    /**
     * @param {number} dt seconds
     * @returns {{ x: number, y?: number, z: number, turn: number, how: string, k: number, far?: number, give?: number, answer: number, over: boolean }}
     *   `give`: 0 to 1 while he posts the letter, 1 after that; `answer`: how far the letter box is with its own
     */
    step(dt) {
      now = min(long, now + dt * pace);
      let left = now;
      const answer = min(1, max(0, (now - letterIn) / ANSWER));
      for (const part of parts) {
        if (left <= part.long) return { ...part.at(abs(left / part.long)), answer, over: now >= long };
        left -= part.long;
      }
      return { ...home, how: 'stand', k: 1, give: 1, answer, over: true };
    },
  };
}

/**
 * @file One round after another: takes an answer, asks core/round.js what it means, and tells the
 * screen and the street. No DOM and no Three.js, so a test plays it with a street and a screen of its own.
 */

import { answer, outcome, startRound } from '../core/round.js';
import { stepAfter } from '../core/steps.js';

/** The highest answer has four digits. */
const DIGITS = 4;

/**
 * @param {Object} parts
 * @param {import('../contracts.js').PlayUi} parts.ui
 * @param {import('../contracts.js').Street} parts.street
 * @param {ReturnType<typeof import('./state.js').createState>} parts.state
 * @param {() => number} parts.dice a number from 0 up to 1
 * @param {ReturnType<typeof import('./play-time.js').createPlayTime>} [parts.playTime] counts the time a round is open
 * @param {(name: string) => void} [parts.sfx] plays a sound of audio/effects.js
 * @param {() => void} [parts.onRoom] the buttons left another part of the screen free
 */
export function createGame({ ui, street, state, dice, playTime, onRoom = () => {}, sfx = () => {} }) {
  /** @type {import('../contracts.js').Round | null} */
  let round = null;
  let typed = '';
  /** Pip is on his way, or the round is over: an answer means nothing now. */
  let waiting = true;
  /** The places (0, 1, 2) already tried at this letter, so a key does not take the same answer twice. */
  let tried = new Set();

  const letter = () => round.letters[round.at];
  const dots = () => ({ at: round.at, of: round.letters.length });

  function ask() {
    const now = letter();
    waiting = false;
    typed = '';
    tried = new Set();
    ui.ask(now, dots());
    onRoom();
    street.next(now.options);
  }

  function brought() {
    if (!round.over) {
      ask();
      return;
    }
    const result = outcome(round);
    state.finished(round.step, result.stamp);
    street.cheer();
    sfx(result.stamp ? 'stamp' : 'done');
    const rest = playTime?.done() ?? null;
    ui.end(result, round.way, result.ready ? stepAfter(round.step) : null, rest);
    onRoom();
  }

  /** @param {number} value @param {number} place which house, 0 when it was typed */
  function give(value, place) {
    const { sum } = letter();
    if (round.way === 'pick') tried.add(place);
    const out = answer(round, value, dice);
    round = out.round;
    state.keepSums(round.step, round.kept);
    if (out.what === 'right') {
      waiting = true;
      sfx('right');
      ui.right(place, sum);
      street.bring(place, () => {
        sfx('letter');
        brought();
      });
      return;
    }
    typed = '';
    if (round.way === 'type') {
      ui.type('');
      street.type('');
    }
    street.shake();
    sfx('wrong');
    ui.wrong(place, sum, out.what === 'told', dots());
  }

  const game = {
    /** A new round. @param {string} step @param {import('../contracts.js').Way} way */
    start(step, way) {
      state.chose(step, way);
      round = startRound(step, { way, dice, kept: state.get().kept[step] });
      ui.setStep(step);
      ask();
    },
    /** One of the three. While something moves, a tap makes it go quicker. @param {number} value @param {number} place */
    answer(value, place) {
      if (waiting) street.hurry();
      else if (round.way === 'pick') give(value, place);
    },
    /** A key of the pad or the keyboard. @param {string} key '0' to '9', 'wipe' or 'ok' */
    key(key) {
      if (waiting) {
        street.hurry();
        return;
      }
      if (round.way === 'pick') {
        // Keys 1 to 3 pick the first, second and third answer, but not one already tried.
        if (key >= '1' && key <= '3') {
          const place = Number(key) - 1;
          if (!tried.has(place)) give(letter().options[place], place);
        }
        return;
      }
      if (key === 'ok') {
        if (typed) give(Number(typed), 0);
        return;
      }
      if (key === 'wipe') typed = typed.slice(0, -1);
      else typed = (typed === '0' ? key : typed + key).slice(0, DIGITS);
      sfx('key');
      ui.type(typed);
      street.type(typed);
    },
    /** A finger on the street. @param {number} place 0, 1, 2 or -1 */
    house(place) {
      if (waiting) street.hurry();
      else if (round.way === 'pick' && place >= 0) give(letter().options[place], place);
    },
    help() {
      if (!waiting) ui.help(letter().sum);
    },
    again: () => game.start(round.step, round.way),
    next: () => game.start(stepAfter(round.step) ?? round.step, round.way),
    otherWay: () => game.start(round.step, round.way === 'pick' ? 'type' : 'pick'),
    /** For the screen to choose a step, and for tests. */
    now: () => ({ round, waiting, typed }),
  };
  return game;
}

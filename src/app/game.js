/**
 * @file One round after another: takes an answer, asks core/round.js what it means, and tells the
 * screen and the street. No DOM and no Three.js, so a test plays it with a street and a screen of its own.
 */

import { answer, helped, outcome, startRound } from '../core/round.js';
import { areaOf, stepAfter } from '../core/steps.js';

/** The highest answer has four digits. */
const DIGITS = 4;

/**
 * @param {Object} parts
 * @param {import('../contracts.js').PlayUi} parts.ui
 * @param {import('../contracts.js').Street} parts.street
 * @param {ReturnType<typeof import('./state.js').createState>} parts.state
 * @param {() => number} parts.dice a number from 0 up to 1
 * @param {ReturnType<typeof import('pips-engine/app/play-time.js').createPlayTime>} [parts.playTime] counts the time a round is open
 * @param {(name: string) => void} [parts.sfx] plays a sound of audio/effects.js
 * @param {(area: string) => void} [parts.music] plays the music of an area
 * @param {() => void} [parts.onRoom] the buttons left another part of the screen free
 */
export function createGame({ ui, street, state, dice, playTime, onRoom = () => {}, sfx = () => {}, music = () => {} }) {
  /** @type {import('../contracts.js').Round | null} */
  let round = null;
  let typed = '';
  /** Pip is on his way, or the round is over: an answer means nothing now. */
  let waiting = true;
  /** The places (0, 1, 2) already tried at this letter: one is not taken twice. */
  let tried = new Set();
  /** Counts the rounds started and left, so that what Pip brings for an earlier one is ignored. */
  let visit = 0;
  /** Rounds in a row: which one this is, of how many, and what was right at once in those before. */
  let row = { turn: 1, turns: /** @type {import('../contracts.js').InARow} */ (1), first: 0, of: 0 };

  const letter = () => round.letters[round.at];
  const dots = () => ({ at: round.at, of: round.letters.length, turn: row.turn, turns: row.turns });

  function ask() {
    const now = letter();
    waiting = false;
    typed = '';
    tried = new Set();
    ui.ask(now, dots());
    onRoom();
    street.next(now.options);
  }

  /**
   * The last answer was right: the round counts, also when the child leaves before Pip is there.
   * @returns {() => void} shows the end card
   */
  function close() {
    const result = outcome(round);
    const { step, way } = round;
    const { turn, turns } = row;
    row = { ...row, first: row.first + result.first, of: row.of + result.of };
    // The last card of a row is about all of it: at most one miss a round is still ready for more.
    const last = turn === turns;
    const all = last ? { first: row.first, of: row.of, ready: row.first >= row.of - turns } : {};
    const card = { ...result, ...all, turn, turns };
    state.finished(step, result.stamp);
    const rest = playTime?.done() ?? null;
    // A child who goes home at once never reads the line about the break, so it is not counted as taken yet.
    if (rest === 'break') state.breakOwed(true);
    return () => {
      if (rest === 'break') state.breakOwed(false);
      // When today's time is used up, Pip is tired and does not cheer.
      street.cheer(rest === 'limit');
      sfx(result.stamp ? 'stamp' : 'done');
      const further = last && card.ready ? stepAfter(step) : null;
      // The next step may be in another place.
      if (further) street.prepare([areaOf(further)]);
      ui.end(card, way, further, rest);
      onRoom();
    };
  }

  /** @param {number} value @param {number} place which house, 0 when it was typed */
  function give(value, place) {
    const { sum, step } = letter();
    if (round.way === 'pick') tried.add(place);
    const firstTry = round.misses === 0 && !letter().back;
    const asked = round.help;
    const out = answer(round, value, dice);
    round = out.round;
    /** @type {boolean | 'help'} */
    const atOnce = out.what !== 'right' ? false : asked ? 'help' : true;
    state.keepSums(step, round.kept[step], firstTry ? atOnce : null);
    street.poke(place, out.what === 'right');
    if (out.what === 'right') {
      waiting = true;
      sfx('right');
      ui.right(place, sum);
      // The help went, when it was open: the street gets its room back.
      onRoom();
      const then = round.over ? close() : ask;
      const mine = visit;
      street.bring(place, () => {
        if (mine !== visit) return;
        sfx('letter');
        then();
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
    onRoom();
  }

  /** One round of the row. @param {string} step @param {import('../contracts.js').Way} way */
  function begin(step, way) {
    visit += 1;
    round = startRound(step, { way, dice, kept: state.save.kept });
    ui.setStep(step);
    street.setArea(areaOf(step));
    // Here and not at the button: "Next step" on the end card may cross into another area too.
    music(areaOf(step));
    ask();
  }

  const game = {
    /**
     * A new row of rounds, so many as were chosen last.
     * @param {string} step @param {import('../contracts.js').Way} way @param {import('../contracts.js').InARow} [turns]
     */
    start(step, way, turns = state.save.inARow) {
      row = { turn: 1, turns, first: 0, of: 0 };
      // Not at each round of the row: what was set in Choose meanwhile stays.
      state.chose(step, way, turns);
      begin(step, way);
    },
    /** The next round of the row, from the card at the end of the one before. */
    further() {
      if (!round?.over || row.turn >= row.turns) return;
      row = { ...row, turn: row.turn + 1 };
      begin(round.step, round.way);
    },
    /** The child went away from the round: nothing of it happens any more. */
    leave() {
      visit += 1;
      waiting = true;
    },
    /** One of the three. While something moves, a tap makes it go quicker. @param {number} value @param {number} place */
    answer(value, place) {
      if (waiting) street.hurry();
      else if (round.way === 'pick') {
        // A house that was tried before still answers the finger: it was not the one.
        if (tried.has(place)) street.poke(place, false);
        else give(value, place);
      }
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
          game.answer(letter().options[place], place);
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
      else if (round.way === 'pick' && place >= 0) game.answer(letter().options[place], place);
    },
    help() {
      if (waiting) return;
      round = helped(round);
      ui.help(letter().sum);
      onRoom();
    },
    again: () => game.start(round.step, round.way),
    next: () => game.start(stepAfter(round.step) ?? round.step, round.way),
    otherWay: () => game.start(round.step, round.way === 'pick' ? 'type' : 'pick'),
    /** For the screen to choose a step, and for tests. */
    now: () => ({ round, waiting, typed }),
  };
  return game;
}

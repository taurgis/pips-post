/**
 * @file Which screen is open: the start screen, a round, or the screen to choose a step.
 * Every new round goes through one door here, which stays shut when today's time is used up.
 * Gets everything handed in, so a test runs it without a page.
 */

import { limitReached } from '../shared/play-time.js';

/**
 * @param {Object} parts
 * @param {{ show(): void, hide(): void, room(): import('../contracts.js').Room }} parts.home the start screen
 * @param {{ show(): void, hide(): void, room(): import('../contracts.js').Room }} parts.play the round screen
 * @param {() => void} parts.choose opens the screen to choose a step
 * @param {{ start(step: string, way: import('../contracts.js').Way, turns?: import('../contracts.js').InARow): void, leave(): void }} parts.game one round after another
 * @param {{ home(): void, next(numbers: number[] | null): void, fit(room: import('../contracts.js').Room): void }} parts.street the 3D picture
 * @param {ReturnType<typeof import('./state.js').createState>} parts.state the save
 * @param {{ scene(name: string): void }} parts.audio the music of the start screen; a round picks its own (game.js)
 * @param {(again: () => void) => void} parts.tired says that today's time is used up; `again` is what was asked for
 * @param {() => void} parts.onRoom the open screen left another part free
 * @param {() => void} [parts.onRound] a round starts: playing without answering the question about sound is a no
 * @param {(kind: string, onBack: () => void) => () => void} [parts.onLayer] puts a round on the device's back
 *   button; the start screen is not on it, so back leaves the app there
 * @param {() => void} [parts.onHome] the start screen is there
 */
export function createScreens({
  home, play, choose, game, street, state, audio, tired, onRoom, onRound = () => {}, onLayer = () => () => {},
  onHome = () => {},
}) {
  let open = 'home';
  /** Whether a screen was drawn yet: the first time there is a street to make. */
  let drawn = false;
  /** @type {(() => void) | null} takes the round off the back button */
  let leaveRound = null;

  function fit() {
    const room = open === 'home' ? home.room() : play.room();
    street.fit(room);
    onRoom();
  }

  /** The start screen. When it is open already, nothing moves. */
  function showHome() {
    leaveRound?.();
    leaveRound = null;
    if (!drawn || open !== 'home') {
      drawn = true;
      open = 'home';
      game.leave();
      play.hide();
      home.show();
      street.home();
      audio.scene('menu');
    }
    fit();
    onHome();
  }

  /** @param {string} step @param {import('../contracts.js').Way} way @param {import('../contracts.js').InARow} [turns] */
  function playRound(step, way, turns) {
    drawn = true;
    open = 'play';
    // Before the round goes on the back button: `onRound` may tidy the address of the entry below it.
    onRound();
    leaveRound ??= onLayer('round', showHome);
    home.hide();
    play.show();
    game.start(step, way, turns);
    fit();
  }

  /** The one door to a round. When a grown-up gives time, what was asked for happens. @param {() => void} asked */
  function enter(asked) {
    if (!limitReached(state.save)) {
      asked();
      return;
    }
    // At the start nothing is drawn yet: the card lies over the start screen.
    if (!drawn) showHome();
    tired(asked);
  }

  return {
    showHome,
    /** Play: first visit opens Choose, later visits start the last step. */
    play() {
      enter(() => {
        const save = state.save;
        if (save.step === '') choose();
        else playRound(save.step, save.way);
      });
    },
    /** A step was picked: start its round, or the first of so many. */
    picked(step, way, turns) {
      enter(() => playRound(step, way, turns));
    },
    /** A valid step in the address: start its round at once. */
    start(step, way) {
      enter(() => playRound(step, way));
    },
    /** For tests and the fit observer. */
    fit,
    get open() { return open; },
  };
}

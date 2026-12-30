/**
 * @file Which screen is open: the start screen, a round, or the screen to choose a step.
 * Gets everything handed in, so a test runs it without a page.
 */

import { stepOf } from '../core/steps.js';

/**
 * @param {Object} parts
 * @param {{ show(): void, hide(): void, room(): import('../contracts.js').Room }} parts.home the start screen
 * @param {{ show(): void, hide(): void, room(): import('../contracts.js').Room }} parts.play the round screen
 * @param {() => void} parts.choose opens the screen to choose a step
 * @param {{ start(step: string, way: import('../contracts.js').Way): void }} parts.game one round after another
 * @param {{ home(): void, next(numbers: number[] | null): void, fit(room: import('../contracts.js').Room): void }} parts.street the 3D picture
 * @param {ReturnType<typeof import('./state.js').createState>} parts.state the save
 * @param {{ scene(name: string): void }} parts.audio the music
 * @param {() => void} parts.onRoom the open screen left another part free
 */
export function createScreens({ home, play, choose, game, street, state, audio, onRoom }) {
  let open = 'home';

  function fit() {
    const room = open === 'home' ? home.room() : play.room();
    street.fit(room);
    onRoom();
  }

  function showHome() {
    open = 'home';
    play.hide();
    home.show();
    street.home();
    audio.scene('menu');
    fit();
  }

  function playRound(step, way) {
    open = 'play';
    home.hide();
    play.show();
    audio.scene(stepOf(step)?.area ?? 'city');
    game.start(step, way);
    fit();
  }

  return {
    showHome,
    /** Play: first visit opens Choose, later visits start the last step. */
    play() {
      const save = state.get();
      if (save.step === '') choose();
      else playRound(save.step, save.way);
    },
    choose,
    /** A step was picked: start its round. */
    picked(step, way) {
      playRound(step, way);
    },
    /** A valid step in the address: start its round at once. */
    start(step, way) {
      playRound(step, way);
    },
    /** For tests and the fit observer. */
    fit,
    get open() { return open; },
  };
}

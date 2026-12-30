/** @file What reaches the game without a button: a finger on the street, the keyboard and the address. */

import { isDialogOpen } from 'pips-engine/ui/base/dialog.js';
import { wanted } from './address.js';

/**
 * @param {object} parts
 * @param {HTMLCanvasElement} parts.canvas the street
 * @param {{ ring(x: number, y: number): void, tick(): void }} parts.marks what a tap beside everything shows
 * @param {{ moving: boolean, houseAt(x: number, y: number): number, pet(x: number, y: number): boolean, greet(x: number, y: number, onPosted: () => void): string | null }} parts.street
 * @param {{ settling(): boolean }} parts.ui the round screen
 * @param {{ house(place: number): void, key(key: string): void }} parts.game
 * @param {{ open: string, start(step: string, way: import('../contracts.js').Way): void, showHome(): void }} parts.screens
 * @param {(name: string) => void} parts.sfx
 */
export function listen({ canvas, marks, street, ui, game, screens, sfx }) {
  canvas.addEventListener('pointerdown', (event) => {
    if (screens.open === 'home') {
      // Always a sound: with calm motion that is most of the answer.
      if (street.greet(event.clientX, event.clientY, () => sfx('letter'))) {
        sfx('button');
        return;
      }
      marks.ring(event.clientX, event.clientY);
      marks.tick();
      return;
    }
    // He answers a finger here as on the start screen; to the sum it is nothing. It still hurries him.
    if (street.pet(event.clientX, event.clientY)) {
      sfx('button');
      game.house(-1);
      return;
    }
    // A house waits as the answers do: a finger that was tapping does not pick a sum it has not seen.
    const place = street.moving || ui.settling() ? -1 : street.houseAt(event.clientX, event.clientY);
    if (place < 0) {
      marks.ring(event.clientX, event.clientY);
      marks.tick();
    }
    game.house(place);
  });
  window.addEventListener('keydown', (event) => {
    // Keys belong to a round, and not while a dialog is open over it.
    if (isDialogOpen() || screens.open !== 'play') return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^\d$/.test(event.key)) game.key(event.key);
    else if (event.key === 'Backspace') game.key('wipe');
    // Enter on a button presses that button.
    else if (event.key === 'Enter' && !(event.target instanceof window.HTMLButtonElement)) game.key('ok');
  });
  window.addEventListener('hashchange', () => {
    const next = wanted(window.location.hash);
    if (next) screens.start(next.step, next.way);
    else screens.showHome();
  });
}

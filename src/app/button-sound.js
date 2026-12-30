/**
 * @file A tap on a button is answered with one soft sound, on every screen (pips-engine). Left alone, so
 * that no tap gives two: the buttons that have a sound of their own.
 */

import { watchButtons as watch } from 'pips-engine/app/button-sound.js';

/** `data-key` of the buttons with a sound of their own: the answers, the pad, the sound and the voice. */
const OWN_SOUND = [
  'sound', 'unmute', 'read-aloud', 'answer-0', 'answer-1', 'answer-2',
  ...Array.from({ length: 10 }, (_, digit) => `digit-${digit}`), 'wipe', 'ok',
];

/**
 * @param {Pick<Document, 'addEventListener'>} page
 * @param {() => void} onPress
 */
export const watchButtons = (page, onPress) => watch(page, onPress, { own: OWN_SOUND, settles: true });

/**
 * @file Renderer, scene, camera and lights, from pips-engine (`pips-engine/look/Engine.js`).
 * Here is only what is this game's: where its sun stands and its colours.
 */

import { createEngine as engine } from 'pips-engine/look/Engine.js';
import { FILM, toneCurve } from 'pips-engine/look/tone.js';

/** The sun, what it looks at, and the box that its shadow covers. */
const BOARD = { at: [-5, 9, 11], to: [0, 0, 0], left: -9, right: 9, top: 7, bottom: -7 };

/** @param {HTMLCanvasElement} canvas */
export const createEngine = (canvas) => engine(canvas, { pace: 'auto', fresh: true, tone: toneCurve(FILM), board: BOARD });

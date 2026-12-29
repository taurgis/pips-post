/**
 * @file The sounds of the game, each as a list of steps (pips-engine/audio/steps.js). `k(index, octave)`
 * is a note that fits the music. Nothing here is loud, and a mistake never sounds like a punishment.
 */

import { note, noise, pop } from 'pips-engine/audio/steps.js';

/** @type {Readonly<Record<string, import('pips-engine/audio/effects.js').Sound>>} */
export const SOUNDS = Object.freeze({
  // Any button.
  button: { trim: 1, plan: (k, rng) => [note('marimba', k(1), 0, 0.1, 0.34, rng), pop(0, 760, 0.03)] },
  // A key of the pad.
  key: { trim: 0.8, plan: (k, rng) => [note('kalimba', k(2), 0, 0.08, 0.3, rng)] },
  // A touch where nothing else answers.
  tick: { trim: 0.8, gap: 0.09, plan: (k, rng) => [note('marimba', k(5), 0, 0.03, 0.14, rng), noise(0, 0.012, 2400, 0.06)] },
  right: {
    trim: 1, telling: true, dip: [0.6, 0.8],
    plan: (k, rng) => [note('celesta', k(2), 0, 0.2, 0.4, rng), note('celesta', k(4), 0.11, 0.35, 0.44, rng)],
  },
  // Two soft low notes: "look again", not "wrong".
  wrong: {
    trim: 0.9, telling: true,
    plan: (k, rng) => [note('felt', k(2, -1), 0, 0.2, 0.34, rng), note('felt', k(1, -1), 0.16, 0.35, 0.3, rng)],
  },
  // The letter falls in the box.
  letter: { trim: 0.9, plan: (k, rng) => [noise(0, 0.05, 1500, 0.2), note('marimba', k(0), 0.05, 0.12, 0.36, rng)] },
  // The end of a round.
  done: {
    trim: 1, telling: true, dip: [0.45, 1.8],
    plan: (k, rng) => [0, 2, 3, 5].map((step, i) => note('celesta', k(step), i * 0.13, 0.4, 0.42, rng)),
  },
  // A stamp: a thump on paper, and a small chime after it.
  stamp: {
    trim: 1, telling: true, dip: [0.5, 1.2],
    plan: (k, rng) => [noise(0, 0.07, 700, 0.3), note('marimba', k(0, -1), 0, 0.14, 0.5, rng), note('celesta', k(5), 0.22, 0.5, 0.4, rng)],
  },
});

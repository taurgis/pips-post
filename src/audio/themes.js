/**
 * @file The music: one theme for the start screen and one for each area. The start screen, the Village and
 * the Town have a written tune (tunes.js). The City still has a theme that the engine makes up.
 */

import { TUNES } from './tunes.js';

const LAYERS = { pad: 1, keys: 1, arp: 0.75, melody: 0.75, counter: 1, bass: 0.6, shaker: 0.35, tick: 0.3, bell: 0.35, fill: 0.3 };
const SHARED = {
  harmony: 'major', melody: 'pentatonic', swing: 0, reverb: 0.34, leadOctave: 12, cadence: 4,
};
/** A song writes its own loudness into every note; these only turn a whole layer down. */
const SONG_LAYERS = { pad: 1, keys: 1, arp: 1, melody: 1, counter: 1, bass: 1, shaker: 1, tick: 1, bell: 1, fill: 1 };

/**
 * A theme with a written tune. `band` says which instrument does what; `low` in it is the weight of the
 * bass, and `level` turns the whole theme up or down.
 */
const song = (id, { band, level = 1, reverb }) => {
  const { tonic, bpm, beats, chords, tune } = TUNES[id];
  const layers = Object.fromEntries(Object.entries(SONG_LAYERS).map(([name, weight]) => [name, weight * level]));
  return { ...SHARED, id, tonic, bpm, reverb, swing: (band.swing ?? 0) * 2, layers, song: { beats, chords, tune, band } };
};

export const THEMES = Object.freeze({
  // A morning at the post office: thumb piano over a felt piano, small chimes.
  menu: song('menu', {
    level: 1.14, reverb: 0.4,
    band: { lead: 'kalimba', lead2: 'celesta', keys: 'felt', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.6 },
  }),
  // Village: a clarinet strolls, plucked strings, a wood block for the steps.
  village: song('village', {
    level: 1.11, reverb: 0.34,
    band: { lead: 'clarinet', lead2: 'marimba', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, pad: true, swing: 0.05, low: 0.64 },
  }),
  // Town: a flute along the canal, a small organ as an accordion.
  town: song('town', {
    level: 0.81, reverb: 0.46,
    band: { lead: 'flute', lead2: 'organ', keys: 'pizz', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.58 },
  }),
  // City: made up by the engine, until it gets a tune of its own.
  street: {
    ...SHARED, id: 'street', tonic: 67, bpm: 92, layers: LAYERS, leads: ['clarinet', 'marimba'], arps: ['kalimba', 'pluck'],
    progressions: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]],
    arpPatterns: [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 2, 0, 1, 2, 1]],
    bass: [[{ step: 0, kind: 'root' }, { step: 8, kind: 'fifth' }]],
    perc: [{ shaker: [], tick: [] }, { shaker: [4, 12], tick: [] }],
  },
});

/** @param {string} scene 'menu' or an area: 'village', 'town' or 'city' */
export function themeForScene(scene) {
  if (scene === 'city') return 'street';
  return Object.prototype.hasOwnProperty.call(THEMES, scene) ? scene : 'menu';
}

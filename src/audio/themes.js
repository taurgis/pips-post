/** @file The music: one calm theme for the start screen, one for the street. The engine makes the tunes up from these settings. */

const LAYERS = { pad: 1, keys: 1, arp: 0.75, melody: 0.75, counter: 1, bass: 0.6, shaker: 0.35, tick: 0.3, bell: 0.35, fill: 0.3 };
const SHARED = {
  harmony: 'major', melody: 'pentatonic', swing: 0, reverb: 0.34, leadOctave: 12, cadence: 4, layers: LAYERS,
  progressions: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]],
  arpPatterns: [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 2, 0, 1, 2, 1]],
  bass: [[{ step: 0, kind: 'root' }, { step: 8, kind: 'fifth' }]],
  perc: [{ shaker: [], tick: [] }, { shaker: [4, 12], tick: [] }],
};

export const THEMES = Object.freeze({
  menu: { ...SHARED, id: 'menu', tonic: 65, bpm: 84, leads: ['kalimba', 'felt'], arps: ['kalimba', 'pluck'] },
  street: { ...SHARED, id: 'street', tonic: 67, bpm: 92, leads: ['clarinet', 'marimba'], arps: ['kalimba', 'pluck'] },
});

/** @param {string} scene 'menu' or 'street' */
export const themeForScene = (scene) => (scene === 'street' ? 'street' : 'menu');

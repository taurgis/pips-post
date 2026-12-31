/**
 * @file The save: what this game keeps, and under which key. The storage itself, with its backup copy,
 * export and restore, is the engine's (`pips-engine/platform/store.js`).
 * The other Pip games live on the same origin: only the key below and its backup are ever read or
 * written, and storage is never cleared.
 *
 * A field that is not listed in `sanitize()` is not stored.
 */

import { createFields, isObject } from 'pips-engine/platform/save-fields.js';
import { cleanLog } from 'pips-engine/platform/play-log.js';
import { createStore } from 'pips-engine/platform/store.js';
import { MOST_KEPT, ROUND_CHOICES } from '../core/round.js';
import { practiceOf, STEPS, sumOf } from '../core/steps.js';
import { LOCALE_IDS } from '../i18n/index.js';
import { BREAK_CHOICES, LIMIT_CHOICES } from '../shared/play-time.js';
import { DEFAULT_VOLUMES, QUALITY_CHOICES } from '../shared/settings.js';

const KEY = 'pip-post.v1';
/** In every copy, and part of its checksum: a copy of another Pip game is refused here, and ours there. */
const GAME = 'pips-post';
/** Never raise it on its own: a new field needs no new version. */
const VERSION = 1;

/** The fields that every Pip game keeps in the same way. This game has no clever moments. */
const fields = createFields({
  volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES,
  feats: [],
});

/**
 * @typedef {Object} Save
 * @property {string} step what was practised last, a step or a mix (`practiceOf`); '' on the first visit
 * @property {import('../contracts.js').Way} way how it was answered
 * @property {import('../contracts.js').InARow} inARow how many rounds in a row were asked for
 * @property {Record<string, string[]>} kept for each step, the sums to ask again (`keyOf`)
 * @property {string[]} stamps the steps with a stamp
 * @property {Record<string, number>} rounds how many rounds were finished. Never shown as a score
 * @property {Record<string, string>} recent for each step, the last first tries (`addRecent`)
 * @property {import('pips-engine/platform/play-log.js').PlayLog} playLog the days before today, the last 28 with play
 * @property {boolean} muted sound starts off, so that nothing plays unasked
 * @property {boolean} soundChosen someone switched the sound on or off themselves
 * @property {{ master: number, music: number, sfx: number }} mix the volume sliders, each from 0 to 1
 * @property {string} locale only used when `localeChosen`
 * @property {boolean} localeChosen someone picked a language
 * @property {'auto'|'high'|'balanced'|'saver'} quality graphics
 * @property {boolean} calm less motion
 * @property {boolean} extraClear a calmer street and thicker lines
 * @property {boolean} readAloud show the read-aloud buttons
 * @property {boolean} leftHanded buttons on the other side
 * @property {{ limitMin: number, breakEvery: number }} parental daily limit and break reminder, 0 = off
 * @property {{ day: string, seconds: number, bonus: number, levels: number, sinceBreak: number }} playToday today's counters
 * @property {boolean} crashReports always false: this game reports nothing
 * @property {boolean} crashPromptDismissed always false: nothing is asked
 */

/** Only steps that exist, each value checked by `read`, which gives undefined for "leave it out". */
function perStep(input, read) {
  const raw = isObject(input) ? input : {};
  return Object.fromEntries(STEPS.map(({ id }) => [id, read(raw[id])]).filter(([, value]) => value !== undefined));
}

const keptList = (value) => {
  const list = Array.isArray(value) ? value.filter((key) => typeof key === 'string' && sumOf(key)) : [];
  return list.length ? [...new Set(list)].slice(-MOST_KEPT) : undefined;
};

/**
 * Any value in, a complete and safe save out. A bad field falls back on its own. The order of the fields
 * is part of the checksum of a save: never sort them.
 *
 * @param {unknown} input
 * @returns {Save}
 */
// Exported for the tests, which make saves with it.
// fallow-ignore-next-line unused-export
export function sanitize(input) {
  const outer = isObject(input) ? input : {};
  // A save from before the engine's store arrives with its envelope: `isOld` has checked its seal.
  const raw = 'seal' in outer ? (isObject(outer.data) ? outer.data : {}) : outer;
  return {
    // Also a mix in another order, or with a step that is no longer there.
    step: typeof raw.step === 'string' ? practiceOf(raw.step.split('+')) : '',
    way: raw.way === 'type' ? 'type' : 'pick',
    inARow: ROUND_CHOICES.find((n) => n === raw.inARow) ?? ROUND_CHOICES[0],
    kept: perStep(raw.kept, keptList),
    stamps: STEPS.map(({ id }) => id).filter((id) => Array.isArray(raw.stamps) && raw.stamps.includes(id)),
    rounds: perStep(raw.rounds, (n) => (Number.isInteger(n) && n > 0 ? Math.min(n, 99999) : undefined)),
    // This game has always taken `muted: false` for sound on, with or without `soundChosen`.
    ...fields.settings({ ...raw, muted: raw.muted !== false, soundChosen: raw.soundChosen === true || raw.muted === false }),
    // New fields go last: an old save has none of them, and keeps its checksum.
    recent: perStep(raw.recent, (value) => (typeof value === 'string' && /^[01h]{1,16}$/.test(value) ? value : undefined)),
    playLog: cleanLog(raw.playLog),
  };
}

/** The check of a save from before the engine's store: djb2 over the name of the game and the data. */
function oldSeal(data) {
  const text = `${GAME}${JSON.stringify(data)}`;
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

/** Whether a text without the engine's check is a whole save of this game from before. */
const isOld = (parsed) => parsed.game === GAME && parsed.version === VERSION && parsed.seal === oldSeal(parsed.data);

/** What the game does with its save: `pips-engine/platform/store.js` says what each does. */
export const {
  loadStore, readStored, watchStore, saveStore, storageWorks, exportSave, importSave, resetProgress,
} = createStore({
  key: KEY,
  game: GAME,
  version: VERSION,
  sanitize,
  beforeEnvelopes: isOld,
  // What starting again empties; the grown-up's choices and today's play time stay.
  fresh: () => ({ step: '', kept: {}, stamps: [], rounds: {}, recent: {}, playLog: {} }),
});

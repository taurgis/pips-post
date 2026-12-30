/**
 * @file The save, kept in the browser under one key with a backup copy. The only file that touches
 * browser storage. The other Pip games live on the same origin: only the two keys below are ever read
 * or written, and storage is never cleared. A field that is not in `sanitize()` is not stored.
 */

import { MOST_KEPT } from '../core/round.js';
import { STEPS, stepOf, sumOf } from '../core/steps.js';
import { LOCALE_IDS } from '../i18n/index.js';
import { BREAK_CHOICES, LIMIT_CHOICES } from '../shared/play-time.js';
import { DEFAULT_VOLUMES, QUALITY_CHOICES } from '../shared/settings.js';

const KEY = 'pip-post.v1';
const BACKUP_KEY = 'pip-post.v1.backup';
/** In every copy, and part of its checksum: a copy of another Pip game is refused here, and ours there. */
const GAME = 'pips-post';
/** Never raise it on its own: a new field needs no new version. */
const VERSION = 1;

/**
 * @typedef {Object} Save
 * @property {string} step what was practised last; '' on the first visit
 * @property {import('../contracts.js').Way} way how it was answered
 * @property {Record<string, string[]>} kept for each step, the sums to ask again (`keyOf`)
 * @property {string[]} stamps the steps with a stamp
 * @property {Record<string, number>} rounds how many rounds were finished. Never shown as a score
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
 */

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** A whole number from 0 to `max`, or 0. @param {unknown} value @param {number} max */
const count = (value, max) => (Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(/** @type {number} */ (value)))) : 0);

/** Only steps that exist, each value checked by `read`, which gives undefined for "leave it out". */
function perStep(input, read) {
  const raw = isObject(input) ? input : {};
  return Object.fromEntries(STEPS.map(({ id }) => [id, read(raw[id])]).filter(([, value]) => value !== undefined));
}

const keptList = (value) => {
  const list = Array.isArray(value) ? value.filter((key) => typeof key === 'string' && sumOf(key)) : [];
  return list.length ? [...new Set(list)].slice(-MOST_KEPT) : undefined;
};

/** The volume sliders, each from 0 to 1; a odd value falls back on its own default. */
function mix(input) {
  const raw = isObject(input) ? input : {};
  return /** @type {{ master: number, music: number, sfx: number }} */ (Object.fromEntries(
    Object.entries(DEFAULT_VOLUMES).map(([name, fallback]) => (
      [name, Number.isFinite(raw[name]) ? Math.max(0, Math.min(1, raw[name])) : fallback])),
  ));
}

/** The daily limit and the break reminder; a value that is not a choice falls back on 0 (off). */
function parental(input) {
  const raw = isObject(input) ? input : {};
  return {
    limitMin: LIMIT_CHOICES.includes(raw.limitMin) ? /** @type {number} */ (raw.limitMin) : 0,
    breakEvery: BREAK_CHOICES.includes(raw.breakEvery) ? /** @type {number} */ (raw.breakEvery) : 0,
  };
}

/** Today's counters; a day that is not YYYY-MM-DD and numbers that are not whole count for nothing. */
function playToday(input) {
  const raw = isObject(input) ? input : {};
  return {
    day: typeof raw.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.day) ? raw.day : '',
    seconds: count(raw.seconds, 86400),
    bonus: count(raw.bonus, 1440),
    levels: count(raw.levels, 9999),
    sinceBreak: count(raw.sinceBreak, 9999),
  };
}

/** Whatever was stored, as a save that the game can use. @returns {Save} */
export function sanitize(input) {
  const raw = isObject(input) ? input : {};
  const localeChosen = raw.localeChosen === true && LOCALE_IDS.includes(raw.locale);
  return {
    step: stepOf(raw.step) ? raw.step : '',
    way: raw.way === 'type' ? 'type' : 'pick',
    kept: perStep(raw.kept, keptList),
    stamps: STEPS.map(({ id }) => id).filter((id) => Array.isArray(raw.stamps) && raw.stamps.includes(id)),
    rounds: perStep(raw.rounds, (n) => (Number.isInteger(n) && n > 0 ? Math.min(n, 99999) : undefined)),
    muted: raw.muted !== false,
    soundChosen: raw.soundChosen === true,
    mix: mix(raw.mix),
    locale: localeChosen ? /** @type {string} */ (raw.locale) : 'en',
    localeChosen,
    quality: /** @type {any} */ (QUALITY_CHOICES.includes(raw.quality) ? raw.quality : 'auto'),
    calm: raw.calm === true,
    extraClear: raw.extraClear === true,
    readAloud: raw.readAloud !== false,
    leftHanded: raw.leftHanded === true,
    parental: parental(raw.parental),
    playToday: playToday(raw.playToday),
  };
}

function checksum(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

const sealOf = (data) => checksum(`${GAME}${JSON.stringify(data)}`);

/** The save as text. @param {Partial<Save>} save */
export function pack(save) {
  const data = sanitize(save);
  return JSON.stringify({ game: GAME, version: VERSION, data, seal: sealOf(data) });
}

/** The save out of a text, or null when it is not a whole copy of this game. @param {string | null} text */
export function unpack(text) {
  try {
    const copy = JSON.parse(text ?? '');
    return copy.game === GAME && copy.seal === sealOf(copy.data) ? sanitize(copy.data) : null;
  } catch {
    return null;
  }
}

/** @param {Storage | undefined} [storage] tests hand in their own */
export function createStore(storage = globalThis.localStorage) {
  const read = (key) => {
    try { return storage?.getItem(key) ?? null; } catch { return null; }
  };
  return {
    /** @returns {Save} */
    load: () => unpack(read(KEY)) ?? unpack(read(BACKUP_KEY)) ?? sanitize({}),
    /** @param {Save} save @returns {boolean} whether it was stored: a full or closed storage never stops the game */
    store(save) {
      try {
        const before = read(KEY);
        // Only a whole copy replaces the backup.
        if (unpack(before)) storage.setItem(BACKUP_KEY, before);
        storage.setItem(KEY, pack(save));
        return true;
      } catch {
        return false;
      }
    },
    /** The save of now as text, for an adult to keep. @returns {string} */
    exportText: () => pack(unpack(read(KEY)) ?? unpack(read(BACKUP_KEY)) ?? sanitize({})),
    /**
     * A copy that an adult kept, put back. An import that is not whole changes nothing.
     * @param {string} text @returns {'ok'|'invalid'|'storage_failed'}
     */
    importText(text) {
      const save = unpack(text);
      if (!save) return 'invalid';
      try {
        const before = read(KEY);
        if (unpack(before)) storage.setItem(BACKUP_KEY, before);
        storage.setItem(KEY, pack(save));
        return 'ok';
      } catch {
        return 'storage_failed';
      }
    },
    /** @returns {boolean} whether a store and a read back succeeded */
    works() {
      try {
        const before = read(KEY);
        storage.setItem(KEY, before ?? pack(sanitize({})));
        return read(KEY) !== null;
      } catch {
        return false;
      }
    },
    /**
     * Starting again: the progress goes, the choices and today's play time stay.
     * @param {Save} save @returns {Save}
     */
    reset: (save) => ({ ...save, step: '', kept: {}, stamps: [], rounds: {} }),
  };
}

/**
 * @file The save, kept in the browser under one key with a backup copy. The only file that touches
 * browser storage. The other Pip games live on the same origin: only the two keys below are ever read
 * or written, and storage is never cleared. A field that is not in `sanitize()` is not stored.
 */

import { MOST_KEPT } from '../core/round.js';
import { STEPS, stepOf, sumOf } from '../core/steps.js';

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
 */

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Only steps that exist, each value checked by `read`, which gives undefined for "leave it out". */
function perStep(input, read) {
  const raw = isObject(input) ? input : {};
  return Object.fromEntries(STEPS.map(({ id }) => [id, read(raw[id])]).filter(([, value]) => value !== undefined));
}

const keptList = (value) => {
  const list = Array.isArray(value) ? value.filter((key) => typeof key === 'string' && sumOf(key)) : [];
  return list.length ? [...new Set(list)].slice(-MOST_KEPT) : undefined;
};

/** Whatever was stored, as a save that the game can use. @returns {Save} */
export function sanitize(input) {
  const raw = isObject(input) ? input : {};
  return {
    step: stepOf(raw.step) ? raw.step : '',
    way: raw.way === 'type' ? 'type' : 'pick',
    kept: perStep(raw.kept, keptList),
    stamps: STEPS.map(({ id }) => id).filter((id) => Array.isArray(raw.stamps) && raw.stamps.includes(id)),
    rounds: perStep(raw.rounds, (n) => (Number.isInteger(n) && n > 0 ? Math.min(n, 99999) : undefined)),
    muted: raw.muted !== false,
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
  };
}

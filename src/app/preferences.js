/** @file Apply the saved choices to the page, the sound, the street and the board. */

import { applyCalm } from 'pips-engine/ui/base/calm.js';
import { isExtraClear } from 'pips-engine/ui/base/contrast.js';
import { detectLocale, setLocale } from '../i18n/index.js';

/**
 * Every stored setting changes the game at once. Called at the start and on
 * every change of the state, with the parts it may touch handed in.
 *
 * @param {import('../platform/store.js').Save} save
 * @param {Object} parts
 * @param {{ setVolumes(mix: { master: number, music: number, sfx: number }): void, setMuted(muted: boolean): void }} parts.audio
 * @param {{ setQuality(quality: string): void, setExtraClear(on: boolean): void }} parts.engine
 * @param {{ setCalm(calm: boolean): void }} parts.street
 * @param {{ setMuted(muted: boolean): void }} parts.ui the round screen
 * @param {{ setMuted(muted: boolean): void }} parts.homeUi the start screen
 * @param {import('../platform/store.js').Save | null} [previous] the save these parts got last, null at the start
 * @returns {boolean} whether motion is calm now, for the ring of T02
 */
export function applyPreferences(save, { audio, engine, street, ui, homeUi }, previous = null) {
  setLocale(save.localeChosen ? save.locale : detectLocale());
  const calm = applyCalm(save.calm);
  street.setCalm(calm);
  audio.setVolumes(save.mix);
  audio.setMuted(save.muted);
  ui.setMuted(save.muted);
  homeUi.setMuted(save.muted);
  // Only a change is passed on: setting 'auto' again would undo a step down the
  // engine worked out by itself. At the start the engine has picked, which is
  // what 'auto' means.
  if (save.quality !== (previous?.quality ?? 'auto')) engine.setQuality(save.quality);
  engine.setExtraClear(isExtraClear(save.extraClear));
  document.documentElement.classList.toggle('left-handed', Boolean(save.leftHanded));
  return calm;
}

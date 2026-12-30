/** @file The settings, the grown-ups corner and the cards: pips-engine's `app/around.js`, with this game's parts. */

import { createAround } from 'pips-engine/app/around.js';
import { levelLimits } from 'pips-engine/platform/play-limits.js';
import { exportSave, importSave, resetProgress, storageWorks } from '../platform/store.js';
import { progressOf } from './progress.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/** Built into the game by tools/privacy/: the page about what is kept. */
const privacyPage = () => './privacy.html';

/** The screens as they are; a test passes its own, so that it needs no page. */
const SCREENS = { createPrompts, createSettings };

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back the device's back button
 * @param {ReturnType<typeof import('pips-engine/platform/shell.js').createInstall>} deps.install
 * @param {() => ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {() => boolean} deps.playing a round is on the screen
 * @param {(name: any, detail?: any) => void} deps.sfx
 * @param {() => void} deps.onClose the settings were closed
 * @param {ReturnType<typeof import('pips-engine/audio/read-aloud.js').createReader>} deps.reader
 * @param {typeof SCREENS} [deps.screens]
 */
export function createMenus({ root, back, install, state, playing, sfx, onClose, reader, screens = SCREENS }) {
  const around = createAround({
    back, install, state, playing, sfx,
    reader,
    privacyPage,
    createPrompts: screens.createPrompts,
    createSettings: (callbacks) => screens.createSettings(root, callbacks),
    limits: levelLimits,
    store: { exportSave, importSave, resetProgress, storageWorks },
    // This game sends no crash reports.
    crashAvailable: () => false,
    onSettingsClosed: onClose,
    more: { progress: () => progressOf(state().save) },
  });
  around.mountSettings();
  return around;
}

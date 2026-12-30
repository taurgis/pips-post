/** @file The settings and the grown-ups corner: the engine's screens, with this game's callbacks. */

import { createSettings } from '../ui/settings/index.js';

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {ReturnType<typeof import('../audio/index.js').createAudio>} deps.audio
 * @param {ReturnType<typeof import('../platform/store.js').createStore>} deps.store
 * @param {() => void} deps.onClose the start screen draws itself again
 * @param {typeof createSettings} [deps.createSettings] a test passes its own
 * @returns {{ openSettings(name: string): void }}
 */
export function createMenus({ root, state, audio, store, onClose, createSettings: makeSettings = createSettings }) {
  const settings = makeSettings(root, {
    getSave: () => state.get(),
    onChange(patch) {
      const next = { ...patch };
      if ('muted' in next) next.soundChosen = true;
      state.change(next);
      if (patch.muted === false) audio.sfx('button', { keep: true });
    },
    onReset: () => {
      state.reset();
      onClose();
    },
    onExport: () => store.exportText(),
    onImport: (text) => store.importText(text),
    storageWorks: () => store.works(),
    hasVoice: () => false,
    onVoices: () => {},
    onSfx: (name) => audio.sfx(name),
    installWay: () => 'browser',
    offlineReady: () => false,
    onInstall: () => {},
    onInstallChange: () => {},
    crashAvailable: () => false,
    onExtraTime: () => {},
    onLayer: () => () => {},
    onClose,
  });

  return {
    /** @param {string} name 'settings' for the gear, 'language' for the globe */
    openSettings: (name) => settings.open(name === 'language' ? 'language' : 'settings'),
  };
}

/** @file The settings and the grown-ups corner: the engine's screens, with this game's callbacks. */

import { levelLimits } from 'pips-engine/platform/play-limits.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {ReturnType<typeof import('../audio/index.js').createAudio>} deps.audio
 * @param {ReturnType<typeof import('../platform/store.js').createStore>} deps.store
 * @param {ReturnType<typeof import('pips-engine/platform/shell.js').createInstall>} deps.install
 * @param {() => void} deps.onClose the start screen draws itself again
 * @param {typeof createSettings} [deps.createSettings] a test passes its own
 * @param {typeof createPrompts} [deps.createPrompts] a test passes its own
 * @returns {{ openSettings(name: string): void, moreTime(granted: () => void): void, tired(again: () => void): void }}
 */
export function createMenus({
  root, state, audio, store, install, onClose,
  createSettings: makeSettings = createSettings,
  createPrompts: makePrompts = createPrompts,
}) {
  const onLayer = () => () => {};
  const prompts = makePrompts({
    onLayer,
    onReadAloud: () => {},
    canReadAloud: () => false,
  });

  /** More play time today, stored at once. */
  function giveExtraTime() {
    state.keep({ playToday: levelLimits.more(state.get()) });
    state.store();
  }

  /** The sum, and then more time. @param {() => void} granted runs after the right answer only */
  function moreTime(granted) {
    prompts.askGrownUp(() => {
      giveExtraTime();
      granted();
    });
  }

  /** Today's time is used up: say so, and a grown-up can add some right there.
   *  @param {() => void} again what was asked for */
  function tired(again) {
    prompts.tired({ onMoreTime: () => moreTime(() => prompts.added({ onPlay: again })) });
  }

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
    installWay: () => install.way(),
    offlineReady: () => install.offlineReady(),
    onInstall: () => install.ask(),
    onInstallChange: (listener) => install.onChange(listener),
    crashAvailable: () => false,
    onExtraTime: giveExtraTime,
    onLayer,
    onClose,
  });

  return {
    /** @param {string} name 'settings' for the gear, 'language' for the globe */
    openSettings: (name) => settings.open(name === 'language' ? 'language' : 'settings'),
    moreTime,
    tired,
  };
}

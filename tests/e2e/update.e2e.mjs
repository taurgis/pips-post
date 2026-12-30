/**
 * The update path in a real browser (pips-engine's test kit): a new version is served while the game is
 * open. It must not reload in plain sight, over a dialog or over a round, and the step, the settings and
 * everything of the other Pip games on the same origin stay.
 */
import { updateTests } from 'pips-engine/testing/browser/update.mjs';
import { exportSave, loadStore } from '../../src/platform/store.js';

updateTests({
  folder: 'pips-post',
  saveKey: 'pip-post.v1',
  save: exportSave({ ...loadStore(), step: 'plus-10', soundChosen: true, muted: true }),
  kept: { step: 'plus-10', leftHanded: true, calm: true },
  others: {
    storage: {
      'pip-pocket-forts.v2': 'of Pocket Forts', 'pip-wind-ups.v1': 'of Wind-Ups', 'pip-fireflies.v1': 'of Fireflies',
      'pip-starfish.v1': 'of Starfish', 'pip-penguins.v1': 'of Penguins',
    },
    folders: ['pips-pocket-forts', 'pips-wind-ups', 'pips-fireflies', 'pips-starfish', 'pips-penguins'],
  },
  settings: { choose: ['leftHanded', 'calm'], classes: ['left-handed', 'calm'] },
});

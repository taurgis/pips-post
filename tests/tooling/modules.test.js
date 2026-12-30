/** @file Every module of docs/architecture.md exists and keeps its interface. */
import { moduleRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

const MODULES = {
  'core/choices.js': ['choices'],
  'core/hint.js': ['hint'],
  'core/picture.js': ['picture'],
  'core/round.js': ['startRound', 'answer', 'outcome'],
  'core/steps.js': ['stepOf', 'stepAfter', 'keyOf', 'sumOf'],
  'app/game.js': ['createGame'],
  'app/address.js': ['wanted', 'clearAddress'],
  'app/button-sound.js': ['watchButtons'],
  'app/recovery.js': ['watchContext'],
  'app/screens.js': ['createScreens'],
  'app/startup-error.js': ['showStartupError'],
  'app/menus.js': ['createMenus'],
  'app/state.js': ['createState'],
  'render/engine/Engine.js': ['createEngine'],
  'render/pip/Pip.js': ['createPip'],
  'render/scene/StreetScene.js': ['createStreet'],
  'render/scene/fit.js': ['fitCamera'],
  'audio/index.js': ['createAudio'],
  'ui/home/index.js': ['createHomeUi'],
  'ui/play/index.js': ['createPlayUi'],
  'ui/play/picture.js': ['drawPicture'],
  'ui/choose/index.js': ['openChoose'],
  'ui/settings/index.js': ['createSettings'],
  'ui/prompts/index.js': ['createPrompts'],
  'platform/store.js': ['loadStore', 'readStored', 'watchStore', 'saveStore', 'exportSave', 'importSave', 'resetProgress', 'storageWorks'],
  'platform/pwa.js': ['registerPwa'],
  'i18n/index.js': ['t', 'setLocale', 'detectLocale', 'registerMessages', 'onLocale'],
};

moduleRules({ repo, modules: MODULES, lists: [['core/steps.js', 'STEPS'], ['core/steps.js', 'AREAS']] });

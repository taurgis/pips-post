/** @file Makes the parts and connects them. Under 200 lines: what happens in a round is in app/game.js. */

import './polyfills.js';
import './ui/base/index.css';
import 'pips-engine/ui/base/register.js';
import { createLoop } from 'pips-engine/app/loop.js';
import { createPlayTime } from 'pips-engine/app/play-time.js';
import { createBackNavigation } from 'pips-engine/platform/back-navigation.js';
import { isCalm, onSystemCalm } from 'pips-engine/ui/base/calm.js';
import { onSystemContrast } from 'pips-engine/ui/base/contrast.js';
import { isDialogOpen } from 'pips-engine/ui/base/dialog.js';
import { guardGhostTaps } from 'pips-engine/ui/base/ghost-taps.js';
import { countSlidTaps } from 'pips-engine/ui/base/slid-taps.js';
import { createTouchMarks } from 'pips-engine/feel/touch.js';
import { createInstall } from 'pips-engine/platform/shell.js';
import { wanted } from './app/address.js';
import { createGame } from './app/game.js';
import { createAudio } from './audio/index.js';
import { createMenus } from './app/menus.js';
import { registerPwa } from './platform/pwa.js';
import { createScreens } from './app/screens.js';
import { createState } from './app/state.js';
import { createEngine } from './render/engine/Engine.js';
import { createStreet } from './render/scene/StreetScene.js';
import { openChoose } from './ui/choose/index.js';
import { createHomeUi } from './ui/home/index.js';
import { createPlayUi } from './ui/play/index.js';

/** The number plates are drawn with the letters of the game, so those come first. Not for longer than this. */
const FONT_MS = 2000;

async function start() {
  // First: the browser offers to install early, and only once.
  const install = createInstall();
  let pwa = null;
  guardGhostTaps();
  countSlidTaps();
  const font = document.fonts.load('800 98px "Bricolage Grotesque Variable"').catch(() => []);
  await Promise.race([font, new Promise((go) => { window.setTimeout(go, FONT_MS); })]);

  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('scene'));
  const root = document.getElementById('ui-root');
  const engine = createEngine(canvas);
  const street = createStreet(engine);
  const audio = createAudio();
  const marks = createTouchMarks({ sound: () => audio.sfx('tick'), calm: isCalm });
  const parts = {
    audio,
    board: { setCalm: (calm) => street.setCalm(calm), setExtraClear: (on) => engine.setExtraClear(on), setQuality: (quality) => engine.setQuality(quality) },
  };
  // What hears of a change is made below, and there before the first one.
  let screens = null;
  let ui = null;
  let homeUi = null;
  const state = createState(parts, {
    onApplied(save) {
      ui.setMuted(save.muted);
      homeUi.sync();
      // A change can move a button (the other hand, thicker lines, another language): the street makes room.
      screens.fit();
    },
  });
  const playTime = createPlayTime(() => state);

  const onSound = () => {
    state.change({ muted: !state.save.muted, soundChosen: true });
    audio.sfx('button', { keep: true });
  };

  const openChooseScreen = () => openChoose({
    step: state.save.step,
    way: state.save.way,
    stamps: state.save.stamps,
    onPick: (step, way) => screens.picked(step, way),
  });

  const menus = createMenus({
    root,
    back: createBackNavigation(),
    install,
    state: () => state,
    playing: () => screens.open === 'play',
    sfx: (name, detail) => audio.sfx(name, detail),
    onClose: () => screens.showHome(),
  });

  homeUi = createHomeUi(root, {
    getState: () => state.save,
    onSound: (muted) => state.change({ muted, soundChosen: true }),
    onSfx: (sound) => audio.sfx(sound, { keep: true }),
    onPlay: () => screens.play(),
    onChoose: openChooseScreen,
    onLanguage: () => menus.openSettings('language'),
    onSettings: () => menus.openSettings('settings'),
  });
  ui = createPlayUi(root, {
    onAnswer: (value, place) => game.answer(value, place),
    onKey: (key) => game.key(key),
    onHelp: () => game.help(),
    onAgain: () => game.again(),
    onNext: () => game.next(),
    onOtherWay: () => game.otherWay(),
    onChoose: openChooseScreen,
    onSound,
    onHome: () => {
      // The address goes too; `hashchange` then finds the start screen open already.
      window.location.hash = '';
      screens.showHome();
    },
    onMoreTime: (granted) => menus.moreTime(granted),
  });

  // A test may hand in dice of its own.
  const hook = /** @type {any} */ (window).__PIP_TEST__;
  const game = createGame({ ui, street, state, dice: hook?.dice ?? Math.random, playTime, onRoom: () => screens.fit(), sfx: audio.sfx });

  screens = createScreens({
    home: homeUi,
    play: ui,
    choose: openChooseScreen,
    game,
    street,
    state,
    audio,
    tired: (again) => menus.tired(again),
    onRound: () => menus.noIfUnasked(),
    // The street's room changed: the next picture is drawn, also when nothing moves.
    onRoom: () => {
      loop.cover('room', true);
      loop.cover('room', false);
    },
  });

  const loop = createLoop({
    beat: () => engine.beat,
    motion: () => ({ lively: street.busy, calm: isCalm() }),
    board(dt, lively) {
      street.update(dt);
      engine.render(lively);
    },
    always(dt) {
      // Seconds count only while a round is open and the page is visible.
      if (screens.open === 'play' && game.now().round && !game.now().round.over) playTime.add(dt);
    },
    onHidden: () => audio.suspend(),
    onVisible: () => audio.resume(),
  });

  canvas.addEventListener('pointerdown', (event) => {
    // A house waits as the answers do: a finger that was tapping does not pick a sum it has not seen.
    const place = street.moving || ui.settling() ? -1 : street.houseAt(event.clientX, event.clientY);
    if (place < 0) {
      marks.ring(event.clientX, event.clientY);
      marks.tick();
    }
    game.house(place);
  });
  window.addEventListener('keydown', (event) => {
    // Keys belong to a round, and not while a dialog is open over it.
    if (isDialogOpen() || screens.open !== 'play') return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^\d$/.test(event.key)) game.key(event.key);
    else if (event.key === 'Backspace') game.key('wipe');
    // Enter on a button presses that button.
    else if (event.key === 'Enter' && !(event.target instanceof window.HTMLButtonElement)) game.key('ok');
  });
  window.addEventListener('hashchange', () => {
    const next = wanted(window.location.hash);
    if (next) screens.start(next.step, next.way);
    else screens.showHome();
  });

  onSystemCalm(() => state.apply());
  onSystemContrast(() => state.apply());
  // Every stored setting changes the game at once, from the start on.
  state.apply();

  const first = wanted(window.location.hash);
  if (first) screens.start(first.step, first.way);
  else screens.showHome();
  new window.ResizeObserver(() => screens.fit()).observe(root);
  for (const touch of ['pointerdown', 'keydown']) window.addEventListener(touch, () => audio.unlock(), { once: true });
  loop.start();
  document.getElementById('loading')?.classList.add('is-done');
  hook?.attach?.({ game, street, engine, screens, state, home: homeUi, play: ui });

  // A reload would lose the round, or what a grown-up is typing in a dialog.
  registerPwa({
    canApply: () => screens.open !== 'play' && !isDialogOpen(),
    onUpdateReady: () => {
      homeUi.updateReady(() => pwa?.applyUpdate());
      // The bar may take a row of its own, so the street has less room.
      screens.fit();
    },
  })
    .then((registered) => { pwa = registered; })
    .catch((error) => console.warn('No offline support this time', error));
}

// unsupported.js has already said that this browser is too old.
if (!(/** @type {any} */ (window).__PIP_UNSUPPORTED__)) void start();

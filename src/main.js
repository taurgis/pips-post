/** @file Makes the parts and connects them. Under 200 lines: what happens in a round is in app/game.js. */

import './polyfills.js';
import './ui/base/index.css';
import 'pips-engine/ui/base/register.js';
import { onSystemCalm } from 'pips-engine/ui/base/calm.js';
import { onSystemContrast } from 'pips-engine/ui/base/contrast.js';
import { isDialogOpen } from 'pips-engine/ui/base/dialog.js';
import { guardGhostTaps } from 'pips-engine/ui/base/ghost-taps.js';
import { countSlidTaps } from 'pips-engine/ui/base/slid-taps.js';
import { createTouchMarks } from 'pips-engine/feel/touch.js';
import { createInstall } from 'pips-engine/platform/shell.js';
import { createGame } from './app/game.js';
import { createAudio } from './audio/index.js';
import { createLoop } from './app/loop.js';
import { createMenus } from './app/menus.js';
import { createPlayTime } from './app/play-time.js';
import { applyPreferences } from './app/preferences.js';
import { registerPwa } from './app/pwa.js';
import { createScreens } from './app/screens.js';
import { createState } from './app/state.js';
import { stepOf } from './core/steps.js';
import { createStore } from './platform/store.js';
import { createEngine } from './render/engine/Engine.js';
import { createStreet } from './render/scene/StreetScene.js';
import { openChoose } from './ui/choose/index.js';
import { createHomeUi } from './ui/home/index.js';
import { createPlayUi } from './ui/play/index.js';

/** The number plates are drawn with the letters of the game, so those come first. Not for longer than this. */
const FONT_MS = 2000;

/**
 * What the address asks for, as in `#times-7`, or `#times-7/type` to type the answer.
 * @returns {{ step: string, way: import('./contracts.js').Way } | null} null: no valid step, the start screen opens
 */
function wanted() {
  const [step, way] = window.location.hash.slice(1).split('/');
  if (stepOf(step)) return { step, way: /** @type {import('./contracts.js').Way} */ (way === 'type' ? 'type' : 'pick') };
  return null;
}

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
  const store = createStore();
  const state = createState(store);
  const playTime = createPlayTime(() => state);
  const audio = createAudio();
  let calm = false;
  const marks = createTouchMarks({ sound: () => audio.sfx('tick'), calm: () => calm });

  const onSound = () => {
    state.change({ muted: !state.get().muted, soundChosen: true });
    audio.sfx('button', { keep: true });
  };

  const openChooseScreen = () => openChoose({
    step: state.get().step,
    way: state.get().way,
    stamps: state.get().stamps,
    onPick: (step, way) => screens.picked(step, way),
  });

  const menus = createMenus({
    root,
    state,
    audio,
    store,
    install,
    onClose: () => screens.showHome(),
  });

  const homeUi = createHomeUi(root, {
    onPlay: () => screens.play(),
    onChoose: openChooseScreen,
    onSound,
    onLanguage: () => menus.openSettings('language'),
    onSettings: () => menus.openSettings('settings'),
  });
  const ui = createPlayUi(root, {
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

  const screens = createScreens({
    home: homeUi,
    play: ui,
    choose: openChooseScreen,
    game,
    street,
    state,
    audio,
    tired: (again) => menus.tired(again),
    onRoom: () => loop.redraw(),
  });

  const loop = createLoop({
    beat: () => engine.beat,
    motion: () => ({ lively: street.busy, calm }),
    draw(dt, lively) {
      // Seconds count only while a round is open and the page is visible.
      if (screens.open === 'play' && game.now().round && !game.now().round.over) playTime.add(dt);
      street.update(dt);
      engine.render(lively);
    },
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
    const next = wanted();
    if (next) screens.start(next.step, next.way);
    else screens.showHome();
  });

  // Every stored setting changes the game at once, at the start and on every change.
  let previous = null;
  const apply = () => {
    const save = state.get();
    calm = applyPreferences(save, { audio, engine, street, ui, homeUi }, previous);
    previous = save;
  };
  apply();
  // A change can move a button (the other hand, thicker lines, another language): the street makes room.
  const changed = () => {
    apply();
    screens.fit();
  };
  state.onChange(changed);
  onSystemCalm(changed);
  onSystemContrast(changed);

  const first = wanted();
  if (first) screens.start(first.step, first.way);
  else screens.showHome();
  new window.ResizeObserver(() => screens.fit()).observe(root);
  for (const touch of ['pointerdown', 'keydown']) window.addEventListener(touch, () => audio.unlock(), { once: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? audio.suspend() : audio.resume()));
  loop.start();
  document.getElementById('loading')?.classList.add('is-done');
  hook?.attach?.({ game, street, engine, screens, state, home: homeUi });

  // A reload would lose the round, or what a grown-up is typing in a dialog.
  registerPwa({
    canApply: () => screens.open !== 'play' && !isDialogOpen(),
    onUpdateReady: () => homeUi.updateReady(() => pwa?.applyUpdate()),
  })
    .then((registered) => { pwa = registered; })
    .catch((error) => console.warn('No offline support this time', error));
}

// public/unsupported.js has already said that this browser is too old.
if (!(/** @type {any} */ (window).__PIP_UNSUPPORTED__)) void start();

/**
 * @file The start screen: Pip before a house with a `?`, the drawn name, one large Play that says which sums
 * it starts, and Choose sums with the stamps that were earned.
 */

import './home.css';
import {
  languageButton, playButton, playLine, settingsButton, soundButton, titleOf, topRow,
} from 'pips-engine/ui/home/parts.js';
import { updateBanner } from 'pips-engine/ui/update/index.js';
import { getLocale, LOCALES, onLocale, registerMessages, t } from '../../i18n/index.js';
import { wordmark } from '../base/brand.js';
import { el } from '../base/dom.js';
import { exampleOf, signsOf } from '../base/examples.js';
import { sumsSign } from './art.js';
import messages from './messages.js';

registerMessages('home', messages);

/**
 * @param {HTMLElement} root
 * @param {Object} callbacks
 * @param {() => { muted: boolean, soundChosen: boolean, step: string, stamps: string[] }} callbacks.getState the save
 * @param {(muted: boolean) => void} callbacks.onSound
 * @param {(name: string) => void} callbacks.onSfx
 * @param {() => void} callbacks.onPlay
 * @param {() => void} callbacks.onChoose
 * @param {() => void} callbacks.onLanguage
 * @param {() => void} callbacks.onSettings
 * @returns {{ show(): void, hide(): void, room(): import('../../contracts.js').Room, sync(): void, updateReady(onUpdate: () => void): void }}
 */
export function createHomeUi(root, { getState, onSound, onSfx, onPlay, onChoose, onLanguage, onSettings }) {
  const language = languageButton(onLanguage);
  const sound = soundButton({ getState, onSound, onSfx });
  const settings = settingsButton(onSettings);

  // The drawing for the eye, the words for a screen reader.
  const name = el('span', { class: 'brand-words' });
  const title = titleOf({ mark: el('span', {}, [name, wordmark()]) });

  // The street is drawn on the page canvas; this reserves the room for it.
  const stage = el('div', { class: 'home-stage' });

  // Which sums Play starts, as a child knows them: "8 + 6". Nothing before the first choice.
  const sums = el('span', { dir: 'ltr' });
  const line = playLine(sums);
  const play = playButton({ onClick: onPlay, words: line });
  const chooseSaid = el('span');
  const choose = el('button', { class: 'btn home-place', 'data-key': 'home-choose', onClick: onChoose }, [sumsSign(), chooseSaid]);
  const count = el('span', { 'aria-hidden': 'true' });
  const countSaid = el('span', { class: 'brand-words' });
  const stamps = el('span', { class: 'home-stamps' }, [count, countSaid]);
  choose.append(stamps);
  const actions = el('div', { class: 'home-actions' }, [play, choose]);

  const top = topRow(language, sound.node, settings);
  // Four buttons where the whole screen is offered: the bar of a new version then gets less room beside them.
  const screen = el('main', { class: top.querySelector('.home-fullscreen') ? 'home home--start home--four' : 'home home--start' }, [top, title, stage, actions]);
  root.append(screen);

  let updateShown = false;

  /** What the save says: the sums of last time, the stamps and the sound. */
  function sync() {
    const { step, stamps: earned } = getState();
    line.hidden = step === '';
    if (step) sums.textContent = step.includes('+') ? signsOf(step) : exampleOf(step);
    stamps.hidden = earned.length === 0;
    count.textContent = String(earned.length);
    countSaid.textContent = t('home.stamps', { n: earned.length });
    sound.sync();
  }

  function texts() {
    name.textContent = t('home.name');
    play.querySelector('.home-play-text > span').textContent = t('home.play');
    chooseSaid.textContent = t('home.choose');
    const own = LOCALES.find((locale) => locale.id === getLocale())?.name ?? '';
    language.querySelector('.home-lang-name').textContent = own;
    language.setAttribute('aria-label', `${t('home.language')}: ${own}`);
    settings.setAttribute('aria-label', t('home.settings'));
    sync();
  }
  onLocale(texts);
  texts();

  return {
    show() {
      sync();
      screen.hidden = false;
    },
    hide() { screen.hidden = true; },
    sync,
    room() {
      const box = stage.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    },
    updateReady(onUpdate) {
      if (updateShown) return;
      updateShown = true;
      // Before the name: on a small screen the bar gets a row of its own there.
      screen.insertBefore(updateBanner({ onUpdate }), title);
    },
  };
}

/** @file The start screen: Pip before a house with a `?`, the name, one large Play, and Choose sums. */

import './home.css';
import { languageButton, playButton, settingsButton, soundButton, titleOf, topRow } from 'pips-engine/ui/home/parts.js';
import { updateBanner } from 'pips-engine/ui/update/index.js';
import { getLocale, LOCALES, onLocale, registerMessages, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import messages from './messages.js';

registerMessages('home', messages);

/**
 * @param {HTMLElement} root
 * @param {Object} callbacks
 * @param {() => { muted: boolean, soundChosen: boolean }} callbacks.getState how the sound stands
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

  const name = el('span');
  const title = titleOf({ mark: name });

  // The street is drawn on the page canvas; this reserves the room for it.
  const stage = el('div', { class: 'home-stage' });

  const play = playButton({ onClick: onPlay });
  const choose = el('button', { class: 'btn home-choose', 'data-key': 'home-choose', onClick: onChoose });
  const actions = el('div', { class: 'home-actions' }, [play, choose]);

  const screen = el('main', { class: 'home home--start' }, [topRow(language, sound.node, settings), title, stage, actions]);
  root.append(screen);

  let updateShown = false;

  function texts() {
    name.textContent = t('home.name');
    play.querySelector('.home-play-text > span').textContent = t('home.play');
    choose.textContent = t('home.choose');
    const own = LOCALES.find((locale) => locale.id === getLocale())?.name ?? '';
    language.querySelector('.home-lang-name').textContent = own;
    language.setAttribute('aria-label', `${t('home.language')}: ${own}`);
    settings.setAttribute('aria-label', t('home.settings'));
    sound.sync();
  }
  onLocale(texts);
  texts();

  return {
    show() { screen.hidden = false; },
    hide() { screen.hidden = true; },
    sync: sound.sync,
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

/** @file The start screen: Pip before a house with a `?`, the name, one large Play, and Choose sums. */

import './home.css';
import { onLocale, registerMessages, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import messages from './messages.js';

registerMessages('home', messages);

/**
 * @param {HTMLElement} root
 * @param {Object} callbacks
 * @param {() => void} callbacks.onPlay
 * @param {() => void} callbacks.onChoose
 * @param {() => void} callbacks.onSound
 * @returns {{ show(): void, hide(): void, room(): import('../../contracts.js').Room, setMuted(muted: boolean): void }}
 */
export function createHomeUi(root, { onPlay, onChoose, onSound }) {
  const sound = el('button', { class: 'btn btn--small home-sound', 'data-key': 'home-sound', onClick: onSound });
  const top = el('div', { class: 'home-top' }, [sound]);

  const title = el('h1', { class: 'home-title', dir: 'ltr', text: t('home.name') });

  // The street is drawn on the page canvas; this reserves the room for it.
  const stage = el('div', { class: 'home-stage' });

  const play = el('button', { class: 'btn btn--primary home-play', 'data-key': 'play', onClick: onPlay }, [
    icon('play', 'home'),
    el('span', { text: t('home.play') }),
  ]);
  const choose = el('button', { class: 'btn home-choose', 'data-key': 'home-choose', onClick: onChoose, text: t('home.choose') });
  const actions = el('div', { class: 'home-actions' }, [play, choose]);

  const screen = el('main', { class: 'home home--start' }, [top, title, stage, actions]);
  root.append(screen);

  let muted = true;

  function texts() {
    title.textContent = t('home.name');
    play.replaceChildren(icon('play', 'home'), el('span', { text: t('home.play') }));
    choose.textContent = t('home.choose');
    sound.replaceChildren(icon(muted ? 'soundOff' : 'soundOn', 'home'));
    sound.setAttribute('aria-label', t(muted ? 'play.soundOn' : 'play.soundOff'));
  }
  onLocale(texts);
  texts();

  return {
    show() { screen.hidden = false; },
    hide() { screen.hidden = true; },
    setMuted(silent) { muted = silent; texts(); },
    room() {
      const box = stage.getBoundingClientRect();
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
    },
  };
}

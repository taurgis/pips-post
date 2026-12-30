/** @file The number pad. The keys are the digits, one that wipes and one that is done. */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const WIPE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="m11.500 9.500 5 5m0-5-5 5"/></svg>';

/** @param {(key: string) => void} onKey '0' to '9', 'wipe' or 'ok' */
export function createPad(onKey) {
  const digits = DIGITS.map((digit) => el('button', { class: 'btn play-key', 'data-key': `digit-${digit}`, text: digit, onClick: () => onKey(digit) }));
  const wipe = el('button', { class: 'btn play-key play-wipe', 'data-key': 'wipe', onClick: () => onKey('wipe') });
  wipe.innerHTML = WIPE;
  const ok = el('button', { class: 'btn btn--primary play-key play-ok', 'data-key': 'ok', onClick: () => onKey('ok') });
  return {
    node: el('div', { class: 'play-pad', dir: 'ltr' }, [...digits, wipe, ok]),
    /** @param {boolean} can whether there is something to hand in */
    ready(can) {
      // Not `disabled`: Enter on Done must not throw the focus away. Without a number it does nothing.
      ok.setAttribute('aria-disabled', String(!can));
    },
    texts() {
      wipe.setAttribute('aria-label', t('play.wipe'));
      ok.textContent = t('play.ready');
    },
  };
}

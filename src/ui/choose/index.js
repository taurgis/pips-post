/**
 * @file The screen to choose a step and how to answer; nothing is locked. One card that scrolls: the title,
 * the close button and the ways stay in sight, and the sign of `more-below.js` says that there is more.
 */

import 'pips-engine/ui/base/more-below.css';
import './choose.css';
import { openDialog } from 'pips-engine/ui/base/dialog.js';
import { watchMore } from 'pips-engine/ui/base/more-below.js';
import { AREAS, STEPS } from '../../core/steps.js';
import { registerMessages, t } from '../../i18n/index.js';
import { stepName } from '../../i18n/sums.js';
import { el } from '../base/dom.js';
import { exampleOf } from './examples.js';
import messages from './messages.js';

registerMessages('choose', messages);

/** So much of the foot of the card lies under the sign that there is more. */
const FOOT = 48;

/**
 * The step of now is in sight when Choose opens: under the title that stays at the top, not below the card.
 * @param {HTMLElement} card
 */
function reveal(card) {
  const now = card.querySelector('.choose-step[aria-current]');
  if (!now) return;
  const [whole, step] = [card.getBoundingClientRect(), now.getBoundingClientRect()];
  if (step.bottom <= whole.bottom - FOOT) return;
  const top = card.querySelector('.choose-head').getBoundingClientRect().bottom;
  card.scrollTop += step.top - (top + (whole.bottom - top - step.height) / 2);
}

/**
 * The dialog in which a child or a parent picks a step and a way of answering.
 * @param {{ step: string, way: import('../../contracts.js').Way, stamps: string[],
 *   onPick: (step: string, way: import('../../contracts.js').Way) => void, onClose?: () => void }} options
 * @returns {{ close(): void }}
 */
export function openChoose({ step, way, stamps, onPick, onClose }) {
  let current = way;
  let unwatch = () => {};
  const { card, close } = openDialog({
    label: t('choose.title'),
    closeLabel: t('base.close'),
    cardClass: 'choose',
    onClose: () => {
      unwatch();
      onClose?.();
    },
  });

  /** @type {HTMLButtonElement[]} */
  const ways = [];
  for (const id of /** @type {const} */ (['pick', 'type'])) {
    const button = el('button', {
      class: 'btn choose-way',
      'data-key': `way-${id}`,
      'aria-pressed': String(current === id),
      text: t(`choose.${id}`),
      onClick: () => {
        current = id;
        for (const other of ways) other.setAttribute('aria-pressed', String(other === button));
      },
    });
    ways.push(button);
  }

  /** A name as it breaks well: a list of numbers stays whole, and no word stands alone on the last line. */
  const spaced = (name) => name
    .replace(/\d+,.*\d/, (list) => list.replace(/ /g, '\u00a0'))
    .replace(/ (\S+)$/, '\u00a0$1');

  const stepButton = (id) => {
    const button = el('button', {
      class: 'btn choose-step',
      'data-key': `step-${id}`,
      onClick: () => {
        close();
        onPick(id, current);
      },
    }, [
      el('span', { class: 'choose-example', dir: 'ltr', text: exampleOf(id) }),
      el('span', { class: 'choose-name', text: spaced(stepName(id)) }),
    ]);
    if (id === step) button.setAttribute('aria-current', 'true');
    // A stamp is drawn in CSS; a step without one shows nothing, never an empty place.
    if (stamps.includes(id)) {
      button.append(el('span', { class: 'choose-stamp' }, [
        el('span', { class: 'only-read', text: t('choose.stamp') }),
      ]));
    }
    return button;
  };

  card.append(
    el('div', { class: 'choose-head' }, [
      el('h2', { text: t('choose.title') }),
      el('div', { class: 'choose-ways' }, ways),
    ]),
    ...AREAS.map((area) => el('section', { class: 'choose-area' }, [
      el('h3', {}, [
        el('span', { text: t(`sums.area.${area.id}`) }),
        el('span', { class: 'choose-most', text: t('sums.area.upTo', { most: area.most }) }),
      ]),
      el('div', { class: 'choose-steps' }, STEPS.filter((s) => s.area === area.id).map((s) => stepButton(s.id))),
    ])),
  );
  reveal(card);
  unwatch = watchMore(card);
  return { close };
}

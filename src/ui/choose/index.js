/**
 * @file The screen to choose a step, or several to mix, and how to answer; nothing is locked. One card that scrolls: the title,
 * the close button and the ways stay in sight, and the sign of `more-below.js` says that there is more.
 */

import 'pips-engine/ui/base/more-below.css';
import './choose.css';
import { openDialog } from 'pips-engine/ui/base/dialog.js';
import { watchMore } from 'pips-engine/ui/base/more-below.js';
import { ROUND_CHOICES } from '../../core/round.js';
import { AREAS, practiceOf, STEPS, stepsOf } from '../../core/steps.js';
import { registerMessages, t } from '../../i18n/index.js';
import { stepName } from '../../i18n/sums.js';
import { el } from '../base/dom.js';
import { exampleOf, signsOf } from '../base/examples.js';
import { icon } from '../base/icons.js';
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
 * While mixing, a whole row of steps is in sight above Play: a phone on its side scrolls just so far.
 * @param {HTMLElement} card
 */
function showRow(card) {
  const step = card.querySelector('.choose-step');
  const foot = /** @type {HTMLElement | null} */ (card.querySelector('.choose-foot'));
  if (!step || !foot || foot.hidden) return;
  const over = step.getBoundingClientRect().bottom - foot.getBoundingClientRect().top;
  if (over > 0) card.scrollTop += over + 6;
}

/**
 * The dialog in which a child or a parent picks a step, a way of answering and how many rounds in a row.
 * @param {{ step: string, way: import('../../contracts.js').Way, inARow: import('../../contracts.js').InARow, stamps: string[],
 *   onPick: (step: string, way: import('../../contracts.js').Way, inARow: import('../../contracts.js').InARow) => void,
 *   onClose?: (way: import('../../contracts.js').Way, inARow: import('../../contracts.js').InARow) => void }} options
 *   `onClose` is told what stood chosen, also when no step was picked
 * @returns {{ close(): void }}
 */
export function openChoose({ step, way, inARow, stamps, onPick, onClose }) {
  let current = way;
  let many = inARow;
  let unwatch = () => {};
  const { card, close } = openDialog({
    label: t('choose.title'),
    closeLabel: t('base.close'),
    cardClass: 'choose',
    onClose: () => {
      unwatch();
      onClose?.(current, many);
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

  /** @type {HTMLButtonElement[]} */
  const counts = ROUND_CHOICES.map((n) => {
    const button = el('button', {
      class: 'btn choose-count',
      'data-key': `rounds-${n}`,
      'aria-pressed': String(many === n),
      'aria-label': n === 1 ? t('choose.oneRound') : t('choose.nRounds', { n }),
      text: String(n),
      onClick: () => {
        many = n;
        for (const other of counts) other.setAttribute('aria-pressed', String(other === button));
      },
    });
    return button;
  });

  /** A name as it breaks well: a list of numbers stays whole, and no word stands alone on the last line. */
  const spaced = (name) => name
    .replace(/\d+,.*\d/, (list) => list.replace(/ /g, '\u00a0'))
    .replace(/ (\S+)$/, '\u00a0$1');

  /** Mixing: a tap ticks a step, and Play starts. After a mix it opens like that, with its ticks. After one step
   * nothing is ticked: that tick could be out of sight, and would come along unasked. */
  const before = stepsOf(step).map(({ id }) => id);
  const readyMade = AREAS.some(({ mix }) => mix === step);
  let mixing = before.length > 1 && !readyMade;
  const ticked = new Set(before.length > 1 ? before : []);
  const start = (practice) => {
    close();
    onPick(practice, current, many);
  };

  /** @type {Map<string, HTMLButtonElement>} */
  const buttons = new Map();
  const stepButton = (id) => {
    const button = el('button', {
      class: 'btn choose-step',
      'data-key': `step-${id}`,
      onClick: () => {
        if (!mixing) {
          start(id);
          return;
        }
        if (!ticked.delete(id)) ticked.add(id);
        draw();
      },
    }, [
      el('span', { class: 'choose-tick' }, [icon('tick', 'choose')]),
      el('span', { class: 'choose-example', dir: 'ltr', text: exampleOf(id) }),
      el('span', { class: 'choose-name', text: spaced(stepName(id)) }),
    ]);
    // A stamp is drawn in CSS; a step without one shows nothing, never an empty place.
    if (stamps.includes(id)) {
      button.append(el('span', { class: 'choose-stamp' }, [
        el('span', { class: 'only-read', text: t('choose.stamp') }),
      ]));
    }
    buttons.set(id, button);
    return button;
  };

  const idsOf = (area) => STEPS.filter((s) => s.area === area).map((s) => s.id);
  const wholes = AREAS.map(({ id }) => el('button', {
    class: 'btn btn--small choose-all',
    'data-key': `all-${id}`,
    'aria-label': t('choose.allOf', { area: t(`sums.area.${id}`) }),
    text: t('choose.all'),
    onClick: () => {
      const all = idsOf(id);
      const full = all.every((one) => ticked.has(one));
      for (const one of all) if (full) ticked.delete(one); else ticked.add(one);
      draw();
    },
  }));

  /** One tap, one mix: for who does not want to put one together. */
  const readyMixes = AREAS.map(({ id, mix: practice }) => el('button', {
    class: 'btn choose-step choose-ready',
    'data-key': `mix-${id}`,
    ...(practice === step ? { 'aria-current': 'true' } : {}),
    onClick: () => start(practice),
  }, [
    el('span', { class: 'choose-example', dir: 'ltr', text: signsOf(practice) }),
    el('span', { class: 'choose-name', text: stepName(practice) }),
  ]));

  const mix = el('button', {
    class: 'btn choose-mix',
    'data-key': 'mix',
    onClick: () => {
      mixing = !mixing;
      draw();
      showRow(card);
    },
  }, [el('span', { class: 'choose-tick' }, [icon('tick', 'choose')]), el('span', { text: t('choose.mix') })]);
  const help = el('p', { class: 'choose-help', text: t('choose.mixHelp') });
  const play = el('button', {
    class: 'btn btn--primary choose-play',
    'data-key': 'play-mix',
    onClick: () => {
      if (ticked.size) start(practiceOf([...ticked]));
    },
  }, [icon('play', 'choose'), el('span', { text: t('choose.play') })]);
  const foot = el('div', { class: 'choose-foot' }, [play]);

  function draw() {
    card.classList.toggle('is-mixing', mixing);
    mix.setAttribute('aria-pressed', String(mixing));
    help.hidden = foot.hidden = !mixing;
    play.setAttribute('aria-disabled', String(ticked.size === 0));
    for (const [id, button] of buttons) {
      button.toggleAttribute('aria-current', false);
      button.toggleAttribute('aria-pressed', false);
      if (mixing) button.setAttribute('aria-pressed', String(ticked.has(id)));
      else if (id === step) button.setAttribute('aria-current', 'true');
    }
    AREAS.forEach(({ id }, i) => {
      wholes[i].hidden = !mixing;
      readyMixes[i].hidden = mixing;
      wholes[i].setAttribute('aria-pressed', String(idsOf(id).every((one) => ticked.has(one))));
    });
  }

  card.append(
    el('div', { class: 'choose-head' }, [
      el('h2', { text: t('choose.title') }),
      el('div', { class: 'choose-ways' }, ways),
    ]),
    // Under the head and not in it: a phone on its side has no height to hold them in sight too.
    el('div', { class: 'choose-many', role: 'group', 'aria-label': t('choose.manyLabel') }, [
      el('span', { class: 'choose-many-name', 'aria-hidden': 'true', text: t('choose.rounds') }),
      ...counts,
    ]),
    mix,
    help,
    ...AREAS.map((area, i) => el('section', { class: 'choose-area' }, [
      el('h3', {}, [
        el('span', { text: t(`sums.area.${area.id}`) }),
        el('span', { class: 'choose-most', text: t('sums.area.upTo', { most: area.most }) }),
        wholes[i],
      ]),
      el('div', { class: 'choose-steps' }, [...idsOf(area.id).map(stepButton), readyMixes[i]]),
    ])),
    foot,
  );
  draw();
  reveal(card);
  showRow(card);
  unwatch = watchMore(card);
  return { close };
}

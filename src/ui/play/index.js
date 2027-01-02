/** @file What a child reads and taps in a round: the sum, three answers or the pad, the picture with its tip, the end card. */

import './play.css';
import { hint } from '../../core/hint.js';
import { picture } from '../../core/picture.js';
import { isDialogOpen } from 'pips-engine/ui/base/dialog.js';
import { createSettle } from 'pips-engine/ui/play/settle.js';
import { onLocale, registerMessages, t } from '../../i18n/index.js';
import { stepName, sumSpoken, sumText, tipSpoken, tipText, toldSpoken, wholeSum } from '../../i18n/sums.js';
import { el } from '../base/dom.js';
import { balance } from './balance.js';
import { icon } from '../base/icons.js';
import messages from './messages.js';
import { createPad } from './pad.js';
import { drawPicture } from './picture.js';

registerMessages('play', messages);

/** Room between the street and what lies round it, in px. */
const GAP = 8;
/** The street gets at least this part of the height, also when a high card then covers some of it. */
const LEAST = 0.36;
/** How high the street must be above the help to be worth moving there, in CSS px. */
const LOWEST = 96;

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @returns {import('../../contracts.js').PlayUi}
 */
export function createPlayUi(root, { onAnswer, onKey, onHelp, onFurther, onAgain, onNext, onOtherWay, onSound, onChoose, onHome, onMoreTime, reader }) {
  const settle = createSettle(document);
  const stepLabel = el('span');
  // Which round of the row this is; only said when there is more than one.
  const rowLabel = el('span', { class: 'play-row', hidden: '' });
  const homeButton = el('button', { class: 'btn btn--small play-home', 'data-key': 'home', onClick: onHome }, [icon('home', 'play')]);
  const name = el('button', { class: 'card play-step', 'data-key': 'choose', onClick: onChoose }, [el('span', { class: 'play-name' }, [stepLabel, rowLabel]), icon('chevronNext', 'play')]);
  const sound = el('button', { class: 'btn btn--small play-sound', 'data-key': 'sound', onClick: onSound });
  const bar = el('div', { class: 'play-bar' }, [homeButton, name, sound]);
  let muted = true;

  const question = el('span', { class: 'play-question' });
  const answer = el('span', { class: 'play-answer' });
  // What stands behind the open place: "= 10", "rest 2".
  const after = el('span', { class: 'play-after', hidden: '' });
  // In every language a sum runs from left to right.
  const line = el('p', { class: 'play-line', dir: 'ltr' }, [question, answer, after]);
  const helpButton = el('button', { class: 'btn btn--small play-help', 'data-key': 'help', text: '?', onClick: onHelp });
  const dots = el('div', { class: 'play-dots', role: 'img' });
  /** What the voice reads now: the sum, or the tip once the picture is shown. Asked then, so in the language of then. */
  let words = () => '';
  const readButton = el('button', { class: 'btn btn--small play-read', 'data-key': 'read-aloud', hidden: '', onClick: () => reader.speak(words()) }, [icon('read', 'play')]);
  const sumCard = el('div', { class: 'card play-sum' }, [readButton, line, helpButton, dots]);

  const drawing = el('div', { class: 'play-drawing', dir: 'ltr' });
  const tip = el('p', { class: 'play-tip' });
  const picCard = el('div', { class: 'card play-picture', hidden: '' }, [drawing, tip]);

  const three = el('div', { class: 'play-three', dir: 'ltr' });
  const options = [0, 1, 2].map((place) => {
    const button = el('button', { class: 'btn play-option', 'data-key': `answer-${place}`, onClick: () => onAnswer(Number(button.textContent), place) });
    // The game writes `aria-disabled` itself, so the wait of `settle` leaves it alone.
    button.setAttribute('aria-disabled', 'false');
    three.append(button);
    return button;
  });
  const pad = createPad(onKey);
  const dock = el('div', { class: 'play-dock' }, [picCard, sumCard, three, pad.node]);

  const doneTitle = el('h2');
  const doneText = el('p');
  const stamp = el('p', { class: 'play-stamp' });
  const restLine = el('p', { class: 'play-break', hidden: '' });
  const further = el('button', { class: 'btn btn--primary', 'data-key': 'next-round', onClick: onFurther });
  const again = el('button', { class: 'btn', 'data-key': 'again', onClick: onAgain });
  const next = el('button', { class: 'btn', 'data-key': 'next-step', onClick: onNext });
  const other = el('button', { class: 'btn', 'data-key': 'other-way', onClick: onOtherWay });
  const grownUp = el('button', { class: 'btn', 'data-key': 'grown-up', hidden: '' });
  const end = el('div', { class: 'card play-end', role: 'dialog', hidden: '' }, [doneTitle, doneText, stamp, restLine, further, next, again, other, grownUp]);
  settle.guard(dock);
  settle.guard(end);

  /** A sum stays on one line: it gives up the room beside it first, and only then some of its size. */
  function fitLine() {
    if (!sumCard.clientWidth) return;
    // With no button on the card there is nothing to keep room for, and the sum stands in the middle.
    const read = !readButton.hidden;
    const help = !helpButton.hidden;
    sumCard.classList.toggle('has-read', read);
    sumCard.classList.toggle('is-bare', !read && !help);
    sumCard.classList.remove('is-wide', 'is-under');
    line.style.fontSize = '';
    const room = () => {
      const { paddingLeft, paddingRight } = window.getComputedStyle(sumCard);
      return sumCard.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    };
    if (line.scrollWidth <= room()) return;
    // With the voice's button there is no side to take: both buttons go under the sum, beside the dots.
    if (read) sumCard.classList.add('is-under');
    else if (help) sumCard.classList.add('is-wide');
    const space = room();
    if (line.scrollWidth <= space) return;
    let size = Math.floor(parseFloat(window.getComputedStyle(line).fontSize) * space / line.scrollWidth);
    line.style.fontSize = `${size}px`;
    // Letters do not shrink evenly on every device (the box keeps its border): a step more until it fits.
    while (line.scrollWidth > space && size > 20) line.style.fontSize = `${size -= 1}px`;
  }
  // The series' letters arrive after the first sum, and are wider.
  document.fonts?.ready.then(() => {
    fitLine();
    balance(tip);
  });

  /** What a screen reader says of an answer. */
  const said = el('p', { class: 'only-read', 'aria-live': 'polite' });
  const screen = el('main', { class: 'play' }, [bar, dock, end, said]);
  root.append(screen);

  let step = '';
  let row = { turn: 1, turns: 1 };
  /** @type {(() => void) | null} the end card, written again in another language */
  let endTexts = null;
  /** @type {{ outcome: import('../../contracts.js').Outcome, way: import('../../contracts.js').Way, following: string | null } | null} the last end card, to show again after more time */
  let lastEnd = null;

  /** The end card after a round: the outcome, then a line about a break, or that today's time is used up. */
  function renderEnd(outcome, way, following, rest) {
    const { first, of, stamp: earned, ready, turn, turns } = outcome;
    // Between two rounds of a row there is one thing to do.
    const more = turn < turns;
    const title = () => (more ? t('play.roundDone', { turn, turns }) : t('play.done'));
    lastEnd = { outcome, way, following };
    const tired = rest === 'limit';
    endTexts = () => {
      doneTitle.textContent = title();
      further.textContent = t('play.further');
      doneText.textContent = `${t('play.all')} ${t('play.first', { first, of })}`;
      stamp.textContent = t('play.stamp');
      restLine.textContent = tired ? t('play.tired') : t('play.breakLine');
      again.textContent = t('play.again');
      next.textContent = following ? t('play.next', { step: stepName(following) }) : '';
      other.textContent = t(way === 'type' ? 'play.toPick' : 'play.toType');
      grownUp.replaceChildren(icon('lock', 'play'), el('span', { text: t('base.rest.more') }));
      end.setAttribute('aria-label', title());
    };
    endTexts();
    said.textContent = `${more ? `${title()} ` : ''}${t('play.all')} ${t('play.first', { first, of })}${tired ? ` ${t('play.tired')}` : ''}`;
    stamp.hidden = !earned;
    restLine.hidden = !rest;
    further.hidden = tired || !more;
    next.hidden = tired || more || !following;
    again.hidden = other.hidden = tired || more;
    grownUp.hidden = !tired;
    // One button is yellow: what fits best after this round.
    const best = tired ? grownUp : more ? further : ready && way === 'pick' ? other : following ? next : again;
    for (const button of [again, next, other]) button.classList.toggle('btn--primary', button === best);
    dock.hidden = true;
    end.hidden = false;
    // Not while a dialog lies over the card: Enter would press a button behind it.
    if (!isDialogOpen()) best.focus({ preventScroll: true });
    settle.wait([further, next, again, other, grownUp], { card: true });
  }

  // A grown-up gives more time: the sum, and then the end card as it would have been.
  grownUp.addEventListener('click', () => {
    onMoreTime(() => {
      if (lastEnd) renderEnd(lastEnd.outcome, lastEnd.way, lastEnd.following, null);
    });
  });

  /** The name of the step on the button, and what a screen reader says of it. */
  function nameTexts() {
    stepLabel.textContent = stepName(step);
    const { turn, turns } = row;
    rowLabel.hidden = turns === 1;
    rowLabel.textContent = t('play.round', { turn, turns });
    name.classList.toggle('has-row', turns > 1);
    // The name starts with all that is seen on the button, the round too.
    const seen = turns > 1 ? `${stepName(step)}. ${rowLabel.textContent}` : stepName(step);
    name.setAttribute('aria-label', t('play.choose', { step: seen }));
  }

  function texts() {
    pad.texts();
    helpButton.setAttribute('aria-label', t('play.help'));
    readButton.setAttribute('aria-label', t('play.read'));
    homeButton.setAttribute('aria-label', t('play.home'));
    if (step) nameTexts();
    sound.replaceChildren(icon(muted ? 'soundOff' : 'soundOn', 'play'));
    sound.setAttribute('aria-label', t(muted ? 'play.soundOn' : 'play.soundOff'));
    endTexts?.();
  }
  onLocale(texts);
  texts();

  function drawDots({ at, of }) {
    dots.replaceChildren(...Array.from({ length: of }, (_, i) => el('i', { class: i < at ? 'is-done' : i === at ? 'is-now' : '' })));
    dots.setAttribute('aria-label', t('play.letter', { n: Math.min(at + 1, of), of }));
  }

  function showPicture(sum, text) {
    drawing.innerHTML = drawPicture(picture(sum));
    tip.textContent = text;
    picCard.hidden = false;
    helpButton.hidden = true;
    fitLine();
    balance(tip);
  }

  const tipOf = (sum) => tipText(hint(sum));

  /** The sum once more and then the tip: who cannot read yet needs both. */
  function sumAndTip(sum) {
    const first = sumSpoken(sum);
    return `${first}${/[.?]$/.test(first) ? '' : '.'} ${tipSpoken(hint(sum))}`;
  }

  /** Whether the button that reads aloud belongs on the card: the switch, the sound and a voice of the device. */
  function voice() {
    readButton.hidden = !reader.canSpeak();
    fitLine();
  }

  return {
    voice,
    ask({ sum, options: numbers }, howFar) {
      reader.stop();
      words = () => sumSpoken(sum);
      const sides = sumText(sum);
      question.textContent = sides.before;
      after.textContent = sides.after;
      after.hidden = !sides.after;
      answer.textContent = '?';
      sumCard.className = 'card play-sum';
      picCard.hidden = end.hidden = true;
      dock.hidden = helpButton.hidden = false;
      three.hidden = !numbers;
      pad.node.hidden = Boolean(numbers);
      pad.ready(false);
      options.forEach((button, i) => {
        button.className = 'btn play-option';
        button.setAttribute('aria-disabled', 'false');
        button.textContent = numbers ? String(numbers[i]) : '';
      });
      if (numbers) settle.wait(options);
      fitLine();
      drawDots(howFar);
      row = { turn: howFar.turn, turns: howFar.turns };
      nameTexts();
      const which = howFar.turns > 1 && howFar.at === 0 ? `${t('play.round', row)}. ` : '';
      said.textContent = `${which}${t('play.letter', { n: howFar.at + 1, of: howFar.of })}. ${wholeSum(sum, '?')}`;
      // After each sum, the focus goes to the first answer only when it was on an answer or on nothing.
      // It never takes the focus away from the home, sound or choose button.
      if (numbers) {
        const active = document.activeElement;
        const wasOnAnswer = options.some((btn) => btn === active);
        if (wasOnAnswer || active === document.body) options[0].focus({ preventScroll: true });
      }
    },
    type(text) {
      answer.textContent = text || '?';
      fitLine();
      pad.ready(Boolean(text));
      said.textContent = text ? t('play.typed', { typed: text }) : t('play.empty');
    },
    right(place, sum) {
      reader.stop();
      answer.textContent = String(sum.answer);
      fitLine();
      sumCard.classList.add('is-right');
      picCard.hidden = true;
      options.forEach((button, i) => button.classList.add(i === place ? 'is-yes' : 'is-off'));
      said.textContent = t('play.right', { sum: wholeSum(sum, sum.answer) });
    },
    wrong(place, sum, told, howFar) {
      if (!three.hidden) {
        // `aria-disabled` and not `disabled`: a button that loses the focus leaves a keyboard nowhere.
        const held = document.activeElement;
        options[place].classList.add('is-off');
        options[place].setAttribute('aria-disabled', 'true');
        if (held === options[place] || held === document.body) {
          options.find((button) => !button.classList.contains('is-off'))?.focus({ preventScroll: true });
        }
      }
      drawDots(howFar);
      const text = told ? t('play.told', { sum: wholeSum(sum, sum.answer) }) : tipOf(sum);
      words = told ? () => toldSpoken(sum) : () => sumAndTip(sum);
      showPicture(sum, text);
      said.textContent = text;
    },
    help(sum) {
      words = () => sumAndTip(sum);
      showPicture(sum, tipOf(sum));
      said.textContent = tip.textContent;
    },
    end: renderEnd,
    setMuted(silent) {
      muted = silent;
      texts();
    },
    setStep(id) {
      step = id;
      nameTexts();
    },
    show() { screen.hidden = false; },
    hide() {
      reader.stop();
      screen.hidden = true;
    },
    settling: () => options.some((button) => button.hasAttribute('data-settling')),
    room() {
      // Asked again when the screen turns or changes size.
      fitLine();
      balance(tip);
      const [wide, high] = [window.innerWidth, window.innerHeight];
      const card = (end.hidden ? sumCard : end).getBoundingClientRect();
      const under = bar.getBoundingClientRect().bottom + GAP;
      // On its side the buttons stand beside the street (play.css), and it gets the whole height.
      const onSide = card.left > wide * 0.35;
      // Left-handed: the buttons stand at the left, the street at the right.
      const atLeft = !onSide && card.right < wide * 0.65;
      const [left, right] = [atLeft ? card.right + GAP : GAP, onSide ? card.left - GAP : wide - GAP];
      const bottom = onSide || atLeft ? high - GAP : Math.max(card.top, high * LEAST) - GAP;
      // The help can lie over the street: above the sum upright, beside it on a phone on its side. The street
      // then ends above it, so that no number is hidden. Where hardly any street is left there, it stays.
      const help = picCard.hidden ? null : picCard.getBoundingClientRect();
      const over = help !== null && (onSide ? help.right <= card.left : atLeft ? help.left >= card.right : help.top < card.top);
      const whole = over && help.top - GAP - under >= LOWEST;
      return { left, top: under, right, bottom: whole ? help.top - GAP : bottom, whole };
    },
  };
}

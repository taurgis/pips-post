/**
 * @file What the grown-ups corner says about the practising (docs/research/parents.md of pips-engine):
 * the steps with how they go, the sums that come back, and a question to ask the child. Never a score.
 */

import { hint } from '../core/hint.js';
import { AREAS, STEPS, sumOf } from '../core/steps.js';
import { goesWell, withHelp } from '../core/recent.js';
import { t } from '../i18n/index.js';
import { stepName, sumText, tipText, wholeSum } from '../i18n/sums.js';
import './progress-messages.js';

/** So many sums are shown: enough to help with, and never a list of everything that went wrong. */
const MOST_SHOWN = 6;

/** The sums to ask again, those that went wrong last first, one of each step in turn. */
function comeBack({ kept, step }) {
  // The steps of now by their whole names: 'times-10' is not 'times-10-100'.
  const now = step.split('+');
  const lists = Object.entries(kept).sort(([a], [b]) => Number(now.includes(b)) - Number(now.includes(a))).map(([, keys]) => [...keys].reverse());
  const out = [];
  for (let i = 0; out.length < MOST_SHOWN && lists.some((keys) => i < keys.length); i += 1) {
    for (const keys of lists) if (i < keys.length && out.length < MOST_SHOWN) out.push(sumOf(keys[i]));
  }
  return out.filter(Boolean);
}

/** "8 + 6", and "7 + ? = 10" when the open place is not at the end. */
const asked = (sum) => (sum.op === 'fill' ? wholeSum(sum, '?') : sumText({ ...sum, op: ['rest', 'whole'].includes(sum.op) ? 'divide' : sum.op }).before.replace(/ =$/, ''));

/** @param {import('../platform/store.js').Save} save @returns {import('pips-engine/ui/settings/corner-progress.js').Progress} */
export function progressOf(save) {
  // A save from before the last tries were kept may hold only sums that come back.
  const touched = STEPS.filter(({ id }) => save.rounds[id] || save.recent[id] || save.kept[id]?.length);
  const well = touched.filter(({ id }) => goesWell(save.recent[id]));
  const busy = touched.filter((step) => !well.includes(step));
  const byArea = (steps, tick) => [...AREAS].reverse().map(({ id, most }) => ({
    title: `${t(`sums.area.${id}`)}, ${t('sums.area.upTo', { most })}`,
    rows: steps.filter((step) => step.area === id).map((step) => ({
      text: stepName(step.id), tick, ...(save.stamps.includes(step.id) && { mark: t('progress.stamp') }),
      ...(withHelp(save.recent[step.id]) && { end: t('progress.helped') }),
    })),
  })).filter(({ rows }) => rows.length);
  const sums = comeBack(save);
  const [first] = sums;
  const back = first ? [{ title: t('progress.back'), chips: sums.map((sum) => wholeSum(sum, sum.answer)), help: t('progress.backHelp') }] : [];
  return {
    tiles: [
      ...(well.length ? [{
        id: 'well', drawing: /** @type {const} */ ('check'), figure: String(well.length), text: t('progress.well'),
        // The sums that come back stand behind "practising", and here when every step goes well.
        details: [...byArea(well, true), { help: t('progress.wellHelp') }, ...(busy.length ? [] : back)],
      }] : []),
      ...(busy.length ? [{
        id: 'busy', drawing: /** @type {const} */ ('pencil'), figure: String(busy.length), text: t('progress.busy'),
        details: [...byArea(busy, false), ...back],
      }] : []),
    ],
    ask: first
      // Isolated: in a language from right to left a sum would read the other way round.
      ? { text: t('progress.askSum', { sum: `\u2066${asked(first)}\u2069` }), more: t('progress.askTip', { tip: tipText(hint(first)) }) }
      : { text: t('progress.askAny'), more: t('progress.askMore') },
  };
}

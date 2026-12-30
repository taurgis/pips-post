/**
 * All eighteen steps played in a real browser, one way at a time: steps-pick.e2e.mjs and
 * steps-type.e2e.mjs. Two files so that they run beside each other; one file would take too long.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../../src/core/steps.js';
import { PHONE, serveGame, shot } from './game.mjs';

/**
 * Real taps on the buttons, at their own spots. The dock hangs from the bottom of the screen, so the
 * buttons do not move while a round is played and their centres are read once. Waiting for frames is
 * slow without a graphics chip, so a tap goes straight to its spot. New answers take no tap for a
 * moment, so a tap on one waits until they are free.
 * @param {import('playwright').Page} page
 */
function tapper(page) {
  /** @type {Map<string, { x: number, y: number }>} */
  const spots = new Map();
  return async (name) => {
    if (name.startsWith('answer-')) await page.waitForFunction(() => !document.querySelector('.play-three [data-settling]'));
    let at = spots.get(name);
    if (!at) {
      at = await page.evaluate((k) => {
        const box = document.querySelector(`[data-key="${k}"]`).getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      }, name);
      spots.set(name, at);
    }
    await page.touchscreen.tap(at.x, at.y);
  };
}

/**
 * The sum on the screen now, its letter, and whether its line stays on one line inside the screen.
 * @param {import('playwright').Page} page
 */
const asked = (page) => page.evaluate(() => {
  const { round } = /** @type {any} */ (window).__pip.game.now();
  if (!round || round.over) return null;
  const { sum, options } = round.letters[round.at];
  const line = document.querySelector('.play-line');
  const box = line.getBoundingClientRect();
  return {
    at: round.at,
    sum,
    options,
    line: {
      one: box.height < parseFloat(getComputedStyle(line).fontSize) * 1.6,
      inside: box.left >= -1 && box.top >= -1 && box.right <= window.innerWidth + 1 && box.bottom <= window.innerHeight + 1,
    },
  };
});

/** The height of the picture's svg and the tip's text. @param {import('playwright').Page} page */
const shown = (page) => page.evaluate(() => {
  const card = document.querySelector('.play-picture');
  const svg = card.querySelector('.play-drawing svg');
  return { high: svg ? svg.getBoundingClientRect().height : 0, tip: card.querySelector('.play-tip').textContent };
});

/** Whether the end card is up. @param {import('playwright').Page} page */
const ended = (page) => page.evaluate(() => !document.querySelector('.play-end').hidden);

/**
 * The right answer: a tap on its button, or its digits and Done.
 * @param {(name: string) => Promise<void>} tap @param {string} way @param {import('../../src/core/steps.js').Sum} sum @param {number[] | null} options
 */
async function right(tap, way, sum, options) {
  if (way === 'pick') {
    await tap(`answer-${options.indexOf(sum.answer)}`);
    return;
  }
  for (const digit of String(sum.answer)) await tap(`digit-${digit}`);
  await tap('ok');
}

/**
 * A wrong answer: a tap on a wrong button, or one wrong digit and Done. `off` picks which wrong one.
 * @param {(name: string) => Promise<void>} tap @param {string} way @param {import('../../src/core/steps.js').Sum} sum @param {number[] | null} options @param {number} off
 */
async function wrongAnswer(tap, way, sum, options, off) {
  if (way === 'pick') {
    const wrongs = options.map((n, i) => (n === sum.answer ? -1 : i)).filter((i) => i >= 0);
    await tap(`answer-${wrongs[off]}`);
    return;
  }
  // One wrong digit: with a multi-digit answer any digit do, with a single-digit answer the next one.
  const digit = sum.answer >= 10 ? String(off) : String((sum.answer + 1 + off) % 10);
  await tap(`digit-${digit}`);
  await tap('ok');
}

/**
 * One step, from its hash to the end card: two wrong answers, then the round out. Returns what went wrong.
 * @param {import('playwright').Page} page @param {string} way @param {string} id @param {(name: string) => Promise<void>} tap
 */
async function playStep(page, way, id, tap) {
  const wrong = [];
  const note = (what) => wrong.push(`${id}: ${what}`);
  await page.evaluate((h) => { location.hash = h; }, way === 'type' ? `${id}/type` : id);
  await page.waitForFunction((step) => {
    const { round, waiting } = /** @type {any} */ (window).__pip.game.now();
    return round && round.step === step && round.at === 0 && !waiting;
  }, id);

  // The first letter: one wrong answer, a second, then the right one.
  let now = await asked(page);
  if (!now.line.one || !now.line.inside) note(`line at letter 0: ${JSON.stringify(now.line)}`);
  const { sum, options } = now;

  await wrongAnswer(tap, way, sum, options, 0);
  const first = await shown(page);
  if (first.high <= 40) note(`picture svg only ${first.high}px high`);
  if (!first.tip || first.tip.includes('{')) note(`tip after one mistake: ${JSON.stringify(first.tip)}`);
  await shot(page, `${way}-${id}-mistake`);

  await wrongAnswer(tap, way, sum, options, 1);
  const second = await shown(page);
  if (!second.tip.includes(String(sum.answer))) note(`tip after two mistakes holds no answer: ${JSON.stringify(second.tip)}`);

  await right(tap, way, sum, options);

  // The other eight letters (the mistaken sum comes back), each right at once.
  for (let at = 1; at < 9; at += 1) {
    now = await asked(page);
    if (!now) break;
    if (now.at !== at) note(`letter ${at} not asked, at ${now.at}`);
    if (!now.line.one || !now.line.inside) note(`line at letter ${at}: ${JSON.stringify(now.line)}`);
    await right(tap, way, now.sum, now.options);
  }
  if (!await ended(page)) note('no end card after nine letters');
  await shot(page, `${way}-${id}-end`);
  return wrong;
}

/** All eighteen steps one way, each with a mistake, played to the end card. @param {string} way */
export function playSteps(way) {
  const open = serveGame();
  test(`all eighteen steps, ${way === 'pick' ? 'three answers' : 'typed'}, each with a mistake`, async () => {
    const { page, problems } = await open(PHONE);
    // Pip brings the letter at once: this test is about the sums, not his walk.
    await page.evaluate(() => {
      /** @type {any} */ (window).__pip.street.bring = (_, done) => done();
    });
    const tap = tapper(page);
    /** Everything that went wrong, over all steps, so that one run shows all of it. */
    const wrong = [];
    for (const { id } of STEPS) {
      try {
        wrong.push(...await playStep(page, way, id, tap));
      } catch (error) {
        wrong.push(`${id}: ${String(error).split('\n')[0]}`);
      }
    }
    assert.deepEqual(wrong, []);
    assert.deepEqual(problems, []);
    await page.close();
  });
}

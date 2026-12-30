/**
 * The start screen, Choose sums, the settings, a round, a mistake and the end card, opened on the built game
 * on a phone and a tablet (pips-engine, tools/check/screens.mjs). Run: npm run screens [-- webkit]
 */
import axe from 'axe-core';
import * as playwright from 'playwright';
import * as vite from 'vite';
import { screensCli } from 'pips-engine/check/screens.mjs';

const key = (name) => `[data-key="${name}"]`;
/** A machine that draws without a graphics chip is slow. */
const SLOW = { timeout: 90_000 };

/** The three answers can be tapped: they wait a moment when they appear. */
const free = (page) => page.waitForFunction(() => !document.querySelector('[data-settling], .play-sum.is-right'), null, SLOW);

/** From the start screen into the first round. */
async function round(page) {
  await page.click(key('home-choose'));
  await page.click(key('step-plus-10'));
  await page.waitForSelector(key('answer-0'), SLOW);
  await free(page);
}

/** The place of an answer that is right, or of one that is not: the sum is read from the card. */
const answer = (page, right) => page.evaluate((wanted) => {
  const [a, b] = document.querySelector('.play-question').textContent.match(/\d+/g).map(Number);
  return [0, 1, 2].find((place) => (Number(document.querySelector(`[data-key="answer-${place}"]`).textContent) === a + b) === wanted);
}, right);

/** Choose with a few steps ticked, to mix them. */
async function mixing(page) {
  await page.click(key('home-choose'));
  await page.click(key('mix'));
  await page.click(key('step-plus-10'));
  await page.click(key('step-minus-10'));
}

async function mistake(page) {
  await round(page);
  await page.click(key(`answer-${await answer(page, false)}`));
}

async function end(page) {
  await round(page);
  for (let letter = 0; letter < 8; letter += 1) {
    await free(page);
    await page.click(key(`answer-${await answer(page, true)}`));
    // A tap on the street makes Pip hurry.
    await page.mouse.click(20, 120);
    await page.waitForFunction(() => !document.querySelector('.play-sum.is-right') || document.querySelector('.play-end:not([hidden])'), null, SLOW);
  }
}

await screensCli({
  root: new URL('..', import.meta.url),
  playwright,
  vite,
  axe,
  screens: {
    start: null,
    choose: { open: 'home-choose', until: '.choose' },
    mix: { open: mixing, until: '.choose.is-mixing' },
    settings: { open: 'settings', until: '.modal' },
    round: { open: round, until: 'main.play' },
    mistake: { open: mistake, until: '.play-picture:not([hidden])' },
    end: { open: end, until: '.play-end:not([hidden])' },
  },
});

/** Several steps mixed, at four sizes: tick, play, and the ticks are there again. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { PHONE, SIDEWAYS, SMALL, TABLET, key, serveGame, shot, still } from './game.mjs';

const open = serveGame();
/** The smallest phone that still runs the game, on its side. */
const LOW = { width: 568, height: 320 };
const pressed = (page, name) => page.getAttribute(key(name), 'aria-pressed');
/** At a child's pace: the series drops a second tap that comes too soon (`ghost-taps.js`). */
const tap = async (page, name) => {
  await page.locator(key(name)).scrollIntoViewIfNeeded();
  await page.tap(key(name));
  await page.waitForTimeout(500);
};

describe('mixing', { concurrency: 4 }, () => {
  for (const size of [SMALL, PHONE, SIDEWAYS, LOW, TABLET]) {
    test(`at ${size.width}x${size.height}`, async () => {
      const { page, problems } = await open(size, 'times-5');
      await still(page);
      await tap(page, 'choose');
      await tap(page, 'mix');
      // Also on its side: a whole row of steps is in sight above Play, without a child scrolling.
      const inSight = await page.evaluate(() => {
        const card = document.querySelector('.modal-card.choose');
        const foot = card.querySelector('.choose-foot').getBoundingClientRect();
        return [...card.querySelectorAll('.choose-step[data-key^="step-"]')]
          .filter((step) => step.getBoundingClientRect().top >= card.getBoundingClientRect().top
            && step.getBoundingClientRect().bottom <= foot.top).length;
      });
      assert.ok(inSight >= 2, `${inSight} steps in sight at ${size.width}x${size.height}`);
      // Nothing comes along unasked, and without a tick Play does nothing.
      assert.equal(await pressed(page, 'step-times-5'), 'false');
      assert.equal(await page.getAttribute(key('play-mix'), 'aria-disabled'), 'true');
      await page.tap(key('play-mix'), { force: true });
      await page.waitForTimeout(500);
      await tap(page, 'all-village');
      assert.equal(await pressed(page, 'step-minus-20'), 'true');
      await tap(page, 'all-village');
      assert.equal(await pressed(page, 'step-minus-20'), 'false');
      for (const id of ['plus-100', 'times-5', 'divide-2-5-10']) await tap(page, `step-${id}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      await shot(page, `mix-${size.width}x${size.height}`);
      await tap(page, 'play-mix');
      await page.waitForSelector('.choose', { state: 'detached' });
      assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().round.step), 'plus-100+times-5+divide-2-5-10');
      await still(page);
      await tap(page, 'choose');
      assert.equal(await pressed(page, 'step-times-5'), 'true');
      // One kind again: a tap on a step starts it.
      await tap(page, 'mix');
      await tap(page, 'step-plus-10');
      assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().round.step), 'plus-10');
      // A ready-made mix starts at one tap, and Choose then marks it and has no boxes.
      await still(page);
      await tap(page, 'choose');
      await tap(page, 'mix-town');
      assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().round.step), 'times-2+times-10+times-5+divide-2-5-10');
      await still(page);
      await tap(page, 'choose');
      assert.equal(await page.getAttribute(key('mix-town'), 'aria-current'), 'true');
      assert.equal(await pressed(page, 'mix'), 'false');
      await page.locator(key('mix-town')).scrollIntoViewIfNeeded();
      await shot(page, `ready-mix-${size.width}x${size.height}`);
      assert.deepEqual(problems, []);
      await page.close();
    });
  }
});

/** Offline: after one visit the game works without a connection. The update bar covers no button. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, PHONE, serveGame, shot, SMALL, TABLET } from './game.mjs';

const PORTRAIT_TABLET = { width: 768, height: 1024 };
const open = serveGame();

test('after one visit the game plays without a connection', async () => {
  const { page, problems } = await open(PHONE);
  // Wait until the worker has stored every file.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  // One sum still plays.
  await page.tap(key('play'));
  await page.waitForSelector(key('way-pick'));
  await page.tap(key('step-plus-10'));
  await page.waitForSelector(key('answer-0'));
  const { sum, options } = await page.evaluate(() => {
    const { round } = /** @type {any} */ (window).__pip.game.now();
    const letter = round.letters[round.at];
    return { sum: letter.sum, options: letter.options };
  });
  const place = options.indexOf(sum.answer);
  await page.tap(key(`answer-${place}`));
  assert.deepEqual(problems, []);
  await page.context().setOffline(false);
  await page.close();
});

test('the update bar lies over no button, at four sizes', async () => {
  for (const [name, size] of Object.entries({
    small: SMALL,
    phone: PHONE,
    portrait: PORTRAIT_TABLET,
    tablet: TABLET,
  })) {
    const { page, problems } = await open(size);
    // Show the bar through the test hook, as a new version would.
    await page.evaluate(() => {
      /** @type {any} */ (window).__pip.home.updateReady(() => {});
    });
    await page.waitForSelector('.update-banner');
    await shot(page, `update-${name}`);
    const overlaps = await page.evaluate(() => {
      const banner = document.querySelector('.update-banner');
      const bar = banner.getBoundingClientRect();
      return [...document.querySelectorAll('button')]
        .filter((button) => button.getClientRects().length)
        .filter((button) => !banner.contains(button))
        .filter((button) => {
          const box = button.getBoundingClientRect();
          return box.left < bar.right && box.right > bar.left && box.top < bar.bottom && box.bottom > bar.top;
        })
        .map((button) => button.dataset.key ?? button.className);
    });
    assert.deepEqual(overlaps, [], `${name}: the bar covers ${overlaps.join(', ')}`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

/** The screen to choose a step, at four sizes: everything fits, every step is there, and a pick starts that round. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../../src/core/steps.js';
import { PHONE, SIDEWAYS, SMALL, TABLET, key, serveGame, shot, still } from './game.mjs';

const open = serveGame();
const SIZES = [SMALL, PHONE, SIDEWAYS, TABLET];
const LAST = STEPS[STEPS.length - 1].id;

for (const size of SIZES) {
  test(`choosing a step at ${size.width}x${size.height}`, async () => {
    const { page, problems } = await open(size, 'plus-10');
    await still(page);
    await page.tap(key('choose'));
    await page.waitForSelector(key('way-pick'));
    // Nothing scrolls sideways, and every step is there.
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    for (const { id } of STEPS) assert.equal(await page.locator(key(`step-${id}`)).count(), 1, id);
    // The way of answering changes only which button is pressed; the dialog stays open.
    await page.tap(key('way-type'));
    assert.equal(await page.getAttribute(key('way-type'), 'aria-pressed'), 'true');
    assert.equal(await page.getAttribute(key('way-pick'), 'aria-pressed'), 'false');
    await page.waitForSelector(key('way-pick'));
    // The last step scrolls into view and can be tapped.
    await page.locator(key(`step-${LAST}`)).scrollIntoViewIfNeeded();
    await shot(page, `choose-${size.width}x${size.height}`);
    await page.tap(key(`step-${LAST}`));
    await page.waitForSelector(key('way-pick'), { state: 'detached' });
    // The round is then that step, typed because way-type was tapped first.
    await page.waitForFunction((id) => {
      const { round } = /** @type {any} */ (window).__pip.game.now();
      return round.step === id && round.way === 'type';
    }, LAST);
    await page.waitForSelector(key('digit-7'), { state: 'visible' });
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('Choose opens with the step of now in sight, on every size', async () => {
  for (const size of SIZES) {
    const { page, problems } = await open(size, 'plus-10');
    await still(page);
    for (const { id } of [STEPS[0], STEPS[Math.floor(STEPS.length / 2)], STEPS[STEPS.length - 1]]) {
      await page.evaluate((hash) => { location.hash = hash; }, id);
      await page.waitForFunction((step) => /** @type {any} */ (window).__pip.game.now().round.step === step, id);
      await page.waitForTimeout(600);
      await page.tap(key('choose'));
      await page.waitForSelector(key(`step-${id}`));
      // Wait for the card to stand still: it grows in.
      await page.waitForTimeout(600);
      const seen = await page.evaluate((k) => {
        const button = document.querySelector(k);
        const [box, head] = [button.getBoundingClientRect(), document.querySelector('.choose-head').getBoundingClientRect()];
        const card = button.closest('.modal-card').getBoundingClientRect();
        return box.top >= head.bottom - 1 && box.bottom <= card.bottom + 1;
      }, key(`step-${id}`));
      assert.ok(seen, `${id} at ${size.width}x${size.height}`);
      await shot(page, `choose-now-${id}-${size.width}x${size.height}`);
      await page.keyboard.press('Escape');
      await page.waitForSelector(key('way-pick'), { state: 'detached' });
    }
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('while the dialog is open, the number keys do not type into the round behind it', async () => {
  const { page, problems } = await open(PHONE, 'plus-10/type');
  await still(page);
  await page.tap(key('choose'));
  await page.waitForSelector(key('way-pick'));
  await page.keyboard.press('5');
  await page.keyboard.press('Backspace');
  const { typed, round } = await page.evaluate(() => /** @type {any} */ (window).__pip.game.now());
  assert.equal(typed, '');
  assert.equal(round.at, 0);
  // Escape closes the dialog, and the keys type again.
  await page.keyboard.press('Escape');
  await page.waitForSelector(key('way-pick'), { state: 'detached' });
  await page.keyboard.press('5');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().typed), '5');
  assert.deepEqual(problems, []);
  await page.close();
});

test('what was set and closed without choosing a step is still set the next time', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  await page.tap(key('choose'));
  await page.tap(key('way-type'));
  await page.tap(key('rounds-3'));
  await page.keyboard.press('Escape');
  await page.waitForSelector(key('way-pick'), { state: 'detached' });
  // The round under way keeps its own way.
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().round.way), 'pick');
  // The address no longer names a step, so the game comes back at the start screen.
  await page.reload();
  await page.tap(key('home-choose'));
  await page.waitForSelector(key('way-pick'));
  assert.equal(await page.getAttribute(key('way-type'), 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute(key('rounds-3'), 'aria-pressed'), 'true');
  assert.deepEqual(problems, []);
  await page.close();
});

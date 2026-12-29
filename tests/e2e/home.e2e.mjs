/** The start screen at four sizes: everything fits, two taps lead to a sum, one tap after a reload. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PHONE, SIDEWAYS, SMALL, TABLET, key, serveGame, shot, still } from './game.mjs';

const open = serveGame();
const SIZES = [SMALL, PHONE, SIDEWAYS, TABLET];

for (const size of SIZES) {
  test(`the start screen at ${size.width}x${size.height}`, async () => {
    const { page, problems } = await open(size);
    await still(page);
    // Nothing falls off the screen.
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight));
    // The name, Play and Choose sums are there.
    await page.waitForSelector(key('play'));
    await page.waitForSelector(key('home-choose'));
    await shot(page, `home-${size.width}x${size.height}`);
    // Two taps from a fresh device lead to a sum: Play opens Choose, a step starts the round.
    await page.tap(key('play'));
    await page.waitForSelector(key('way-pick'));
    await page.tap(key('step-plus-10'));
    await page.waitForSelector(key('way-pick'), { state: 'detached' });
    await still(page);
    await page.waitForSelector(key('answer-0'));
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('after a reload, one tap on Play starts the last step', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  // Play a round to save the step, then go home.
  for (let i = 0; i < 8; i += 1) {
    const { sum, options } = await page.evaluate(() => {
      const { round } = /** @type {any} */ (window).__pip.game.now();
      const letter = round.letters[round.at];
      return { sum: letter.sum, options: letter.options };
    });
    const place = options.indexOf(sum.answer);
    await page.tap(key(`answer-${place}`));
    await still(page);
  }
  await page.waitForSelector(key('again'));
  // Go home, then reload without the hash: Play starts the last step at once.
  await page.tap(key('home'));
  await page.waitForSelector(key('play'));
  await page.goto(page.url().split('#')[0]);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  await still(page);
  await page.tap(key('play'));
  await still(page);
  await page.waitForSelector(key('answer-0'));
  assert.deepEqual(problems, []);
  await page.close();
});

test('the home button in the round goes back to the start screen', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  await page.waitForSelector(key('home'));
  await page.tap(key('home'));
  await page.waitForSelector(key('play'));
  await page.waitForSelector(key('home-choose'));
  assert.deepEqual(problems, []);
  await page.close();
});

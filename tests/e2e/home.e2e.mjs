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

/** Where Pip, the letter box and the roof are on the screen, and a spot beside them all. */
const spots = (page) => page.evaluate(() => {
  const { street, engine } = /** @type {any} */ (window).__pip;
  const { left, top, right, bottom } = engine.canvas.getBoundingClientRect();
  const found = {};
  for (let y = top + 90; y < bottom; y += 6) {
    for (let x = left + 6; x < right; x += 6) {
      if (document.elementFromPoint(x, y) !== engine.canvas) continue;
      const who = street.under(x, y) ?? 'none';
      (found[who] ??= []).push([x, y]);
    }
  }
  return Object.fromEntries(Object.entries(found).map(([who, all]) => [who, all[Math.floor(all.length / 2)]]));
});

for (const size of [SMALL, SIDEWAYS, TABLET]) {
  test(`Pip, the letter box and the house answer a finger at ${size.width}x${size.height}`, async () => {
    const { page, problems } = await open(size);
    await still(page);
    const at = await spots(page);
    for (const who of ['pip', 'box', 'house', 'none']) assert.ok(at[who], `${who} can be touched`);
    const busy = () => page.evaluate(() => /** @type {any} */ (window).__pip.street.busy);
    const rest = () => page.waitForFunction(() => !/** @type {any} */ (window).__pip.street.busy, null, { timeout: 60_000 });
    await rest();
    await page.touchscreen.tap(...at.pip);
    assert.ok(await busy(), 'Pip leaps');
    await rest();
    // The letter goes into the box, and he comes back with the next one.
    await page.touchscreen.tap(...at.box);
    assert.ok(await page.evaluate(() => /** @type {any} */ (window).__pip.street.moving), 'Pip brings the letter');
    await still(page);
    await rest();
    await page.touchscreen.tap(...at.house);
    assert.ok(await busy(), 'the house moves');
    // Play in the middle of it all still starts at once.
    await page.tap(key('play'));
    await page.waitForSelector(key('way-pick'));
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('the start screen shows the sums of last time and the stamps, and nothing of them on a first visit', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  const shown = () => page.evaluate(() => ['.home-play-level', '.home-stamps'].map((name) => {
    const node = document.querySelector(name);
    return node.getClientRects().length ? node.textContent : null;
  }));
  assert.deepEqual(await shown(), [null, null]);
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ step: 'plus-20', stamps: ['plus-10', 'minus-10'] }));
  const [sums, stamps] = await shown();
  assert.equal(sums, '8 + 6');
  assert.match(stamps, /^2/);
  assert.deepEqual(problems, []);
  await page.close();
});

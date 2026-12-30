/** Whole rounds in a real browser, with real taps and keys. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { houseSpot, key, letter, PHONE, serveGame, shot, SMALL, still, TABLET } from './game.mjs';

const open = serveGame();

test('a round with three answers, with one mistake, to the end card', async () => {
  const { page, problems } = await open(PHONE, 'plus-20');
  const { sum, options } = await letter(page);
  await page.tap(key(`answer-${options.findIndex((n) => n !== sum.answer)}`));
  await page.waitForSelector('.play-picture:not([hidden])');
  await shot(page, 'mistake');
  // The sum that went wrong comes back: nine letters.
  for (let i = 0; i < 9; i += 1) {
    const now = await letter(page);
    await still(page);
    await page.tap(key(`answer-${now.options.indexOf(now.sum.answer)}`));
    await page.waitForFunction((at) => /** @type {any} */ (window).__pip.game.now().round.at > at, i);
    // A tap makes Pip hurry.
    await page.tap('#scene', { position: { x: 180, y: 200 } });
    await still(page);
  }
  await page.waitForSelector('.play-end:not([hidden])');
  await shot(page, 'end');
  await page.tap(key('other-way'));
  await page.waitForSelector(key('digit-7'), { state: 'visible' });
  assert.deepEqual(problems, []);
  await page.close();
});

test('a round typed on a keyboard', async () => {
  const { page, problems } = await open(TABLET, 'times-10/type');
  for (let i = 0; i < 8; i += 1) {
    await still(page);
    const { sum } = await letter(page);
    await page.keyboard.type(String(sum.answer));
    await page.keyboard.press('Enter');
    await page.waitForFunction((at) => /** @type {any} */ (window).__pip.game.now().round.at > at, i);
    await page.keyboard.press('5');
  }
  await page.waitForSelector('.play-end:not([hidden])', { timeout: 60_000 });
  assert.deepEqual(problems, []);
  await page.close();
});

test('a finger on a house is an answer', async () => {
  const { page } = await open(PHONE, 'plus-10');
  const { sum, options } = await letter(page);
  const place = options.indexOf(sum.answer);
  await still(page);
  // New answers wait a moment before a finger counts, the houses with them.
  await page.waitForFunction(() => !document.querySelector('[data-settling]'));
  const spot = await houseSpot(page, place);
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip.game.now().round.at === 1);
  await page.close();
});

test('the sky, the ground and Pip are no answer', async () => {
  for (const size of [PHONE, TABLET]) {
    const { page, problems } = await open(size, 'plus-10');
    await still(page);
    await page.waitForFunction(() => !document.querySelector('[data-settling]'));
    // Above and under the middle house as far as the canvas is free, and on Pip.
    const { x: middle } = await houseSpot(page, 1);
    const spots = await page.evaluate((across) => {
      const { street } = /** @type {any} */ (window).__pip;
      const found = { sky: [], pip: [], ground: [] };
      for (let y = 70; y < window.innerHeight * 0.9; y += 6) {
        for (const x of [across - 12, across, across + 12]) {
          if (document.elementFromPoint(x, y)?.id !== 'scene') continue;
          if (street.pet(x, y)) found.pip.push({ x, y });
          else if (street.houseAt(x, y) < 0) found[found.pip.length ? 'ground' : 'sky'].push({ x, y });
        }
      }
      // The middle of each, away from the edges.
      return Object.fromEntries(Object.entries(found).map(([what, all]) => [what, all[Math.floor(all.length / 2)]]));
    }, middle);
    // Looking at him made him move; he sits still again.
    await page.waitForTimeout(2000);
    for (const [what, spot] of Object.entries(spots)) {
      assert.ok(spot, `${what} at ${size.width}`);
      await page.touchscreen.tap(spot.x, spot.y);
      await page.waitForTimeout(700);
      const { round } = await page.evaluate(() => /** @type {any} */ (window).__pip.game.now());
      assert.deepEqual([round.at, round.misses], [0, 0], `${what} at ${size.width}`);
    }
    await shot(page, `${size.width}-tap-on-pip`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('the sound is off at first, and the button remembers what was chosen', async () => {
  const { page, problems } = await open(SMALL, 'divide-2-5-10');
  const muted = () => page.evaluate(() => JSON.parse(localStorage.getItem('pip-post.v1')).data.muted);
  assert.equal(await muted(), true);
  await page.tap('.play [data-key="sound"]');
  assert.equal(await muted(), false);
  // The music is made and plays for a moment.
  await page.waitForTimeout(3000);
  await shot(page, 'sound-on');
  await page.reload();
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  assert.equal(await muted(), false);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a tap beside the houses makes a ring and is no answer', async () => {
  const { page, problems } = await open(PHONE, 'plus-20');
  await still(page);
  // A point on the canvas itself where no house stands.
  const spot = await page.evaluate(() => {
    const { street } = /** @type {any} */ (window).__pip;
    for (let y = 80; y < window.innerHeight; y += 16) {
      for (let x = 0; x < window.innerWidth; x += 16) {
        if (street.houseAt(x, y) < 0 && document.elementFromPoint(x, y)?.id === 'scene') return { x, y };
      }
    }
    return null;
  });
  assert.ok(spot);
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForSelector('.pip-ring.is-a, .pip-ring.is-b', { state: 'attached' });
  const { round } = await page.evaluate(() => /** @type {any} */ (window).__pip.game.now());
  assert.equal(round.at, 0);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a screen reader hears the whole sum after a right answer, in the right order', async () => {
  /** What the game should say, for a sum in Dutch. */
  const whole = ({ op, a, b, answer, whole: times, left }) => ({
    fill: `${a} + ${answer} = ${b}`,
    rest: `${a} : ${b} = ${times} rest ${answer}`,
    whole: `${a} : ${b} = ${answer} rest ${left}`,
  })[op];
  const heard = new Set();
  for (const step of ['fill-10', 'fill-20', 'rest']) {
    const { page, problems } = await open(PHONE, `${step}/type`);
    for (let i = 0; i < 8; i += 1) {
      await still(page);
      const { sum } = await letter(page);
      await page.keyboard.type(String(sum.answer));
      await page.keyboard.press('Enter');
      assert.equal(await page.textContent('.play [aria-live]'), `${whole(sum)}. Juist!`);
      assert.equal((await page.textContent('.play-line')).replace(/\s/g, ''), whole(sum).replace(/\s/g, ''));
      heard.add(sum.op);
      await page.waitForFunction((at) => /** @type {any} */ (window).__pip.game.now().round.at > at, i);
      // A key makes Pip hurry.
      await page.keyboard.press('5');
    }
    assert.deepEqual(problems, []);
    await page.close();
  }
  // Both ways round a remainder were asked.
  assert.deepEqual([...heard].sort(), ['fill', 'rest', 'whole']);
});

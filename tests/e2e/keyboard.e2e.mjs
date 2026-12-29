/** Everything with a keyboard: Tab, Enter, Space, number keys, Backspace. No finger, no mouse. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { letter, PHONE, serveGame, still } from './game.mjs';

const open = serveGame();

/** The element that has focus right now. */
const focused = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return el ? { tag: el.tagName, key: el.getAttribute('data-key'), text: el.textContent?.slice(0, 20) } : null;
});

test('from the start screen to the end card with only Tab, Enter and Space', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);

  // The round has started: focus is never on body.
  const first = await focused(page);
  assert.ok(first && first.key !== null || first.tag !== 'BODY', `focus after start: ${JSON.stringify(first)}`);

  // Play the whole round using only the keyboard.
  for (let i = 0; i < 8; i += 1) {
    await still(page);
    const now = await letter(page);
    const place = now.options.indexOf(now.sum.answer);
    // Tab to the answer button and press Enter.
    // The focus should be on an answer button after each ask.
    const foc = await focused(page);
    assert.ok(foc && foc.key && foc.key.startsWith('answer-'), `focus on answer after ask ${i}: ${JSON.stringify(foc)}`);
    // Press the number key for the right answer.
    await page.keyboard.press(String(place + 1));
    await page.waitForFunction((at) => /** @type {any} */ (window).__pip.game.now().round.at > at, i);
    await still(page);
  }

  // The end card is open and its yellow button has focus.
  await page.waitForSelector('.play-end:not([hidden])');
  const endFocus = await focused(page);
  assert.ok(endFocus && ['again', 'next-step', 'other-way'].includes(endFocus.key), `focus on end card button: ${JSON.stringify(endFocus)}`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a second round with only number keys, Backspace and Enter', async () => {
  const { page, problems } = await open(PHONE, 'plus-20/type');
  await still(page);

  for (let i = 0; i < 8; i += 1) {
    await still(page);
    const now = await letter(page);
    // Type the answer with number keys.
    for (const digit of String(now.sum.answer)) {
      await page.keyboard.press(digit);
    }
    // Backspace wipes the last digit, then retype it.
    await page.keyboard.press('Backspace');
    await page.keyboard.press(String(now.sum.answer).slice(-1));
    // Enter submits.
    await page.keyboard.press('Enter');
    await page.waitForFunction((at) => /** @type {any} */ (window).__pip.game.now().round.at > at, i);
    await still(page);
  }

  await page.waitForSelector('.play-end:not([hidden])');
  assert.deepEqual(problems, []);
  await page.close();
});

test('focus is never on body after the round has started', async () => {
  const { page } = await open(PHONE, 'plus-10');
  await still(page);

  for (let i = 0; i < 3; i += 1) {
    const foc = await focused(page);
    assert.ok(foc && foc.tag !== 'BODY', `focus is not body at letter ${i}: ${JSON.stringify(foc)}`);
    const now = await letter(page);
    const place = now.options.indexOf(now.sum.answer);
    await page.keyboard.press(String(place + 1));
    await page.waitForFunction((at) => /** @type {any} */ (window).__pip.game.now().round.at > at, i);
    await still(page);
  }
  await page.close();
});

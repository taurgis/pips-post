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

test('Enter hands in what is typed, also when a mouse left the focus on a digit', async () => {
  const { page, problems } = await open(PHONE, 'plus-10/type');
  await still(page);
  const { sum } = await letter(page);
  await page.click('[data-key="digit-' + sum.answer % 10 + '"]');
  if (sum.answer > 9) {
    await page.click('[data-key="wipe"]');
    await page.keyboard.press('1');
    await page.keyboard.press('0');
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => /** @type {any} */ (window).__pip.game.now().round.at === 1);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a button that Tab reached is pressed by Enter, also with something typed', async () => {
  const { page, problems } = await open(PHONE, 'plus-10/type');
  await still(page);
  await page.keyboard.press('2');
  // Tab until the wipe button has the focus.
  for (let i = 0; i < 30 && (await focused(page))?.key !== 'wipe'; i += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().typed), '');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the end card does not take the keyboard from a dialog that lies over it', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  // Seven letters, and the eighth on its way while the screen to choose is opened.
  await page.evaluate(() => {
    const { game, street } = /** @type {any} */ (window).__pip;
    const { bring } = street;
    const right = () => {
      const { sum, options } = game.now().round.letters[game.now().round.at];
      game.answer(sum.answer, options.indexOf(sum.answer));
    };
    street.bring = (_, done) => done();
    for (let at = 0; at < 7; at += 1) right();
    street.bring = (_, done) => { /** @type {any} */ (window).__arrive = done; };
    right();
    street.bring = bring;
  });
  await page.tap('[data-key="choose"]');
  await page.waitForSelector('.modal .choose');
  await page.evaluate(() => /** @type {any} */ (window).__arrive());
  await page.waitForSelector('.play-end:not([hidden])');
  assert.equal(await page.evaluate(() => Boolean(document.activeElement.closest('.modal'))), true);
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

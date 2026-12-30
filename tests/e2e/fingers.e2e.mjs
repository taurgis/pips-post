/**
 * What children's hands do by accident: two fingers on two buttons, taps that come with the end card, a
 * hand that rests on the street. Real touches from pips-engine's test kit, which Playwright cannot send.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pinch, swipeUp, tapBeside } from 'pips-engine/testing/browser/fingers.mjs';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';
import { key, letter, PHONE, serveGame, still } from './game.mjs';

const open = serveGame();
const TABLET = { width: 768, height: 1024 };

const scale = (page) => page.evaluate(() => window.visualViewport.scale);
const free = (page) => page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });

const middleOf = async (page, name) => {
  const box = await page.locator(key(name)).boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Two fingers that move apart, and time for the browser to show what came of it. */
async function apart(page, from, factor = 1.6) {
  await pinch(page, from, factor);
  await page.waitForTimeout(500);
}

for (const viewport of [PHONE, TABLET]) {
  test(`two fingers on two buttons do not zoom, at ${viewport.width}x${viewport.height}`, async () => {
    const { page, problems } = await open(viewport);
    await still(page);
    // The start screen: a button and Play.
    await apart(page, [await middleOf(page, 'settings'), await middleOf(page, 'play')]);
    assert.equal(await scale(page), 1, 'the start screen is not zoomed');
    await page.evaluate(() => { window.location.hash = 'plus-10'; });
    await page.waitForSelector(key('answer-0'));
    await free(page);
    await apart(page, [await middleOf(page, 'help'), await middleOf(page, 'answer-1')]);
    assert.equal(await scale(page), 1, 'the round is not zoomed');
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('the grown-ups corner zooms as any page does', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  await page.click(key('settings'));
  await page.click('.modal [data-key="grownups"]');
  await answerGate(page, { locale: 'nl' });
  await page.waitForSelector('.settings--grownups');
  const card = await page.locator('.modal-card').boundingBox();
  const x = card.x + card.width / 2;
  await apart(page, [{ x, y: card.y + card.height * 0.4 }, { x, y: card.y + card.height * 0.6 }]);
  assert.ok((await scale(page)) > 1.05, 'the corner is zoomed');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the settings still scroll with a finger', async () => {
  const { page, problems } = await open({ width: 320, height: 460 });
  await still(page);
  await page.click(key('settings'));
  await page.waitForSelector('.modal-card');
  assert.ok(await page.locator('.modal-card').evaluate((card) => card.scrollHeight > card.clientHeight), 'there is something to scroll');
  await swipeUp(page, { x: 60, y: 380 }, 280);
  await page.waitForFunction(() => document.querySelector('.modal-card').scrollTop > 0);
  assert.deepEqual(problems, []);
  await page.close();
});

test('taps that come with the end card start nothing', async () => {
  const { page, problems } = await open(PHONE, 'plus-10/type');
  await still(page);
  for (let i = 0; i < 8; i += 1) {
    const { sum } = await letter(page);
    await page.keyboard.type(String(sum.answer));
    await page.keyboard.press('Enter');
    await page.waitForFunction((at) => {
      const { round, waiting } = /** @type {any} */ (window).__pip.game.now();
      return round.over || (round.at > at && !waiting);
    }, i, { timeout: 60_000 });
  }
  // A tap that is already on its way when the card appears.
  await page.waitForFunction(() => {
    const again = document.querySelector('.play-end:not([hidden]) [data-key="again"]');
    again?.dispatchEvent(new window.MouseEvent('click', { bubbles: true, detail: 1 }));
    return Boolean(again);
  }, null, { timeout: 60_000 });
  await page.waitForTimeout(300);
  assert.ok(await page.isVisible('.play-end'), 'the card is still there');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a hand that rests on the street does not keep a finger on a house from answering', async () => {
  const { page, problems } = await open(TABLET, 'plus-10');
  await still(page);
  await free(page);
  const { sum, options } = await letter(page);
  // The palm low on the street, between nothing: no house there. The finger on the right house.
  const spots = await page.evaluate((wanted) => {
    const { street } = /** @type {any} */ (window).__pip;
    const found = (place) => {
      for (let x = 4; x < window.innerWidth; x += 4) if (street.houseAt(x, 250) === place) return { x: x + 30, y: 250 };
      return null;
    };
    return { palm: { x: 4, y: 250 }, under: street.houseAt(4, 250), house: found(wanted) };
  }, options.indexOf(sum.answer));
  assert.equal(spots.under, -1, 'the palm lies beside the houses');
  await tapBeside(page, spots.palm, spots.house);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip.game.now().round.at === 1, null, { timeout: 30_000 });
  assert.deepEqual(problems, []);
  await page.close();
});

/** Rounds in a row: picked on Choose, one button between two rounds, the whole row on the last card. */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { close, key, letter, PHONE, serveGame, shot, SIDEWAYS, SMALL, still } from './game.mjs';

const open = serveGame();
/** The smallest phone that still runs the game, on its side. */
const LOW = { width: 568, height: 320 };

/** Answers right until the card stands. Pip brings the letter at once: this is about the rounds, not his walk. */
async function playRound(page) {
  await page.evaluate(() => {
    /** @type {any} */ (window).__pip.street.bring = (_, done) => done();
  });
  for (let now = await letter(page); now; now = await letter(page)) {
    await page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
    await page.click(key(`answer-${now.options.indexOf(now.sum.answer)}`));
  }
  await page.waitForSelector('.play-end:not([hidden])', { timeout: 60_000 });
  await page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
}

const text = (page, selector) => page.textContent(selector);

test('three rounds in a row are picked, played and counted together', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  await page.tap(key('home-choose'));
  await page.waitForTimeout(600);
  assert.equal(await page.getAttribute(key('rounds-1'), 'aria-pressed'), 'true');
  await page.tap(key('rounds-3'));
  await page.waitForTimeout(600);
  await page.tap(key('step-plus-10'));
  await page.waitForSelector('.choose', { state: 'detached' });
  for (const turn of [1, 2]) {
    assert.equal(await text(page, '.play-row'), `Ronde ${turn} van 3`);
    await playRound(page);
    assert.equal(await text(page, '.play-end h2'), `Ronde ${turn} van 3 klaar!`);
    assert.equal(await page.locator('.play-end .btn:visible').count(), 1);
    await shot(page, `round-${turn}-of-3`);
    await page.tap(key('next-round'));
    await page.waitForSelector('.play-end', { state: 'hidden' });
  }
  await playRound(page);
  assert.equal(await text(page, '.play-end h2'), 'Klaar!');
  assert.match(await text(page, '.play-end p'), /24 van de 24/);
  assert.equal(await page.locator(key('next-round')).isVisible(), false);
  assert.equal(await page.locator(key('next-step')).isVisible(), true);
  // Once more is a new row, and the number is still there after a reload.
  await page.tap(key('again'));
  await page.waitForSelector('.play-end', { state: 'hidden' });
  assert.equal(await text(page, '.play-row'), 'Ronde 1 van 3');
  await page.reload();
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  await still(page);
  await page.tap(key('home-choose'));
  await page.waitForTimeout(600);
  assert.equal(await page.getAttribute(key('rounds-3'), 'aria-pressed'), 'true');
  await close(page);
  assert.deepEqual(problems, []);
  await page.close();
});

test('on the smallest phone on its side the card stands beside the street, and Pip is in sight', async () => {
  const { page, problems } = await open(LOW, 'plus-10');
  await playRound(page);
  const room = await page.evaluate(() => /** @type {any} */ (window).__pip.play.room());
  assert.ok(room.right - room.left > 200 && room.bottom - room.top > 200, `the street has ${JSON.stringify(room)}`);
  await shot(page, 'end-low');
  assert.deepEqual(problems, []);
  await page.close();
});

describe('the number of rounds on Choose', { concurrency: 4 }, () => {
  for (const size of [SMALL, SIDEWAYS, LOW]) {
    test(`fits at ${size.width}x${size.height}, with a row of steps in sight`, async () => {
      const { page, problems } = await open(size);
      await still(page);
      await page.tap(key('home-choose'));
      await page.waitForTimeout(600);
      const found = await page.evaluate(() => {
        const card = document.querySelector('.modal-card.choose').getBoundingClientRect();
        const name = document.querySelector('.choose-many-name');
        const box = name.getBoundingClientRect();
        const counts = [...document.querySelectorAll('.choose-count')].map((b) => b.getBoundingClientRect());
        return {
          clear: name.scrollWidth <= name.clientWidth + 1 && counts.every((c) => c.left >= box.right || c.top >= box.bottom),
          least: Math.min(...counts.map((c) => Math.min(c.width, c.height))),
          rows: [...document.querySelectorAll('.choose-step[data-key^="step-"]')].filter((s) => s.getBoundingClientRect().bottom <= card.bottom).length,
        };
      });
      assert.ok(found.clear, 'the name of the row lies under a number');
      assert.ok(found.least >= 44, `a number is ${found.least}px`);
      assert.ok(found.rows >= 2, `${found.rows} steps in sight`);
      await shot(page, `rounds-${size.width}x${size.height}`);
      assert.deepEqual(problems, []);
      await page.close();
    });
  }
});

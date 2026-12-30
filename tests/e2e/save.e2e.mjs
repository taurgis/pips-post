/** The save through the buttons: a copy that is put back, and two tabs on one device. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';
import { close, key, letter, PHONE, serveGame, shot, still } from './game.mjs';

const open = serveGame();

const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pip-post.v1')).data);
const language = (page) => page.evaluate(() => document.documentElement.lang);
const calm = (page) => page.evaluate(() => document.documentElement.classList.contains('calm'));

/** A whole round, typed: every sum right at once earns the stamp. */
async function typedRound(page) {
  for (let i = 0; i < 8; i += 1) {
    const { sum } = await letter(page);
    await page.keyboard.type(String(sum.answer));
    await page.keyboard.press('Enter');
    await page.waitForFunction((at) => {
      const now = /** @type {any} */ (window).__pip.game.now();
      return now.round.over || (now.round.at > at && !now.waiting);
    }, i, { timeout: 60_000 });
  }
  await page.waitForSelector('.play-end:not([hidden])', { timeout: 60_000 });
}

/** A tap inside the settings, at a child's pace: the page before may have had another button at this spot. */
async function press(page, name) {
  await page.waitForTimeout(600);
  await page.click(key(name));
}

async function chooseLanguage(page, id) {
  // At a child's pace: the home button of a round stands where the globe is.
  await page.waitForTimeout(600);
  await page.click('.home [data-key="language"]');
  await page.click(`.modal [data-key="lang-${id}"]`);
  await page.waitForFunction((lang) => document.documentElement.lang === lang, id);
  await page.waitForSelector('.modal', { state: 'detached' });
}

/** The gear, the corner, its sum, and the part with the copies. */
async function openSaves(page) {
  await page.click('.home [data-key="settings"]');
  await page.click('.modal [data-key="grownups"]');
  await answerGate(page, { locale: await language(page) });
  await press(page, 'tab-saves');
}

async function toggleCalm(page) {
  await page.click('.home [data-key="settings"]');
  await page.click('.modal [data-key="calm"]');
  await close(page);
}

test('a copy, start again, and the copy put back: all of it is there at once', async () => {
  const { page, problems } = await open(PHONE, 'plus-10/type');
  await still(page);
  await typedRound(page);
  await page.click(key('home'));
  await chooseLanguage(page, 'en');
  await toggleCalm(page);
  assert.equal(await calm(page), true);

  await openSaves(page);
  await press(page, 'backup');
  const copy = await page.inputValue('.settings-field');
  await press(page, 'back');
  await press(page, 'reset');
  await answerGate(page, { locale: 'en' });
  await press(page, 'reset-yes');
  await close(page);
  assert.deepEqual((await stored(page)).stamps, []);
  // Other choices than in the copy.
  await chooseLanguage(page, 'nl');
  await toggleCalm(page);
  assert.equal(await calm(page), false);

  await openSaves(page);
  await press(page, 'restore');
  await page.fill('.settings-field', copy);
  await press(page, 'restore-now');
  await page.waitForFunction(() => document.documentElement.lang === 'en');
  assert.equal(await calm(page), true);
  await close(page);
  await page.click(key('home-choose'));
  await page.waitForSelector(`${key('step-plus-10')} .choose-stamp`);
  await shot(page, 'restored');
  await close(page);
  // The next change mixes nothing in from before.
  await toggleCalm(page);
  const save = await stored(page);
  assert.deepEqual([save.locale, save.stamps, save.calm], ['en', ['plus-10'], false]);
  assert.deepEqual(problems, []);
  await page.close();
});

test('two tabs: starting again in one stays so when a round is played in the other', async () => {
  const { page, problems, another } = await open(PHONE, 'plus-10/type');
  await still(page);
  await typedRound(page);
  const second = await another();
  await openSaves(second);
  await press(second, 'reset');
  await answerGate(second, { locale: 'nl' });
  await press(second, 'reset-yes');
  // The first tab plays on, and counts its play time.
  await page.bringToFront();
  await page.click(key('again'));
  await still(page);
  await typedRound(page);
  const save = await stored(page);
  assert.deepEqual([save.rounds, save.stamps], [{ 'plus-10': 1 }, ['plus-10']], 'only what was played since');
  assert.deepEqual(problems, []);
  await page.close();
});

test('two tabs: the play time of both is added up', async () => {
  const { page, problems, another } = await open(PHONE, 'plus-10');
  await still(page);
  // The second tab is opened before the first has stored anything, and counts nothing on the start screen.
  const second = await another();
  const storedSeconds = async () => (await stored(page)).playToday.seconds;
  /** A round open until three seconds are counted, then home: what was counted is stored. */
  async function sit(tab) {
    await tab.bringToFront();
    const seconds = () => /** @type {any} */ (window).__pip.state.save.playToday.seconds || 0;
    const from = await tab.evaluate(seconds);
    // Not a fixed wait: a machine without a graphics chip draws few frames, and each counts a tenth at most.
    await tab.waitForFunction((since) => /** @type {any} */ (window).__pip.state.save.playToday.seconds > since + 3, from, { timeout: 90_000 });
    await tab.evaluate(() => { window.location.hash = ''; window.dispatchEvent(new Event('pagehide')); });
  }
  await sit(page);
  const first = await storedSeconds();
  await second.evaluate(() => { window.location.hash = 'times-5'; });
  await sit(second);
  // From the tab that wrote last: the other one may see it a moment later.
  const total = (await stored(second)).playToday.seconds;
  assert.ok(first > 2 && total > first + 2, `both count: ${first} first, ${total} after the second`);
  assert.deepEqual(problems, []);
  await page.close();
});

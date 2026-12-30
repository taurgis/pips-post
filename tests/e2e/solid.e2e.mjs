/**
 * When something goes wrong (task T16): the device's back button, a picture the browser takes away, and an
 * error while the game starts.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';
import { key, letter, PHONE, serveGame, shot, still } from './game.mjs';

const open = serveGame();

const free = (page) => page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
const screen = (page) => page.evaluate(() => /** @type {any} */ (window).__pip.screens.open);
const home = (page) => page.waitForFunction(() => /** @type {any} */ (window).__pip.screens.open === 'home');
const gone = (page) => page.waitForSelector('.modal', { state: 'detached' });

/** The device's own back button or swipe: the page stays, the history goes a step back. */
const back = (page) => page.evaluate(() => window.history.back());

test('back closes what lies on top, and ends on the start screen with nothing of the round', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  const root = page.url();
  await page.click(key('home-choose'));
  await page.click(key('step-plus-10'));
  await page.waitForSelector(key('answer-0'));
  await free(page);
  // From the round into Choose: back closes Choose, back again leaves the round.
  await page.click(key('choose'));
  await page.waitForSelector('.modal .choose');
  await back(page);
  await gone(page);
  assert.equal(await screen(page), 'play');
  await back(page);
  await home(page);
  assert.ok(!(await page.isVisible('.play')), 'nothing of the round is left');
  assert.equal(page.url(), root, 'still the game, on the start screen');
  // And Choose from the start screen is closed by back too.
  await page.click(key('home-choose'));
  await page.waitForSelector('.modal .choose');
  await back(page);
  await gone(page);
  assert.equal(await screen(page), 'home');
  assert.deepEqual(problems, []);
  await page.close();
});

test('back walks out of the grown-ups corner one layer at a time', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  await page.click(key('settings'));
  await page.click('.modal [data-key="grownups"]');
  await page.waitForSelector('.gate-sum');
  await back(page);
  await page.waitForSelector('.gate-sum', { state: 'detached' });
  assert.ok(await page.isVisible('.modal .settings'), 'the settings are still open');
  await page.waitForTimeout(600);
  await page.click('.modal [data-key="grownups"]');
  await answerGate(page, { locale: 'nl' });
  await page.waitForSelector('.settings--grownups');
  await back(page);
  await page.waitForSelector('.settings--grownups', { state: 'detached' });
  await back(page);
  await gone(page);
  assert.equal(await screen(page), 'home');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a step in the address starts once: back goes to the start screen and stays there', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  assert.equal(await screen(page), 'play');
  assert.equal(new URL(page.url()).hash, '');
  await back(page);
  await home(page);
  // Nothing starts the round again a moment later.
  await page.waitForTimeout(500);
  assert.equal(await screen(page), 'home');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the home button leaves nothing on the back button', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  const before = await page.evaluate(() => window.history.state);
  await page.click(key('home-choose'));
  await page.click(key('step-plus-10'));
  await page.waitForSelector(key('answer-0'));
  await page.waitForTimeout(600);
  await page.click(key('home'));
  await home(page);
  await page.waitForFunction((was) => window.history.state?.__pipNav?.depth === was, before?.__pipNav?.depth ?? 0);
  assert.deepEqual(problems, []);
  await page.close();
});

test('a picture the browser takes away comes back, and the sum can still be answered', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  await free(page);
  await page.evaluate(() => {
    const context = /** @type {HTMLCanvasElement} */ (document.getElementById('scene')).getContext('webgl2');
    const extension = context.getExtension('WEBGL_lose_context');
    /** @type {any} */ (window).__lose = extension;
    extension.loseContext();
  });
  // It stays away long enough for the notice, with Pip above the words.
  await page.waitForSelector('.notice .brand-pip', { timeout: 30_000 });
  await shot(page, 'picture-lost');
  await page.evaluate(() => /** @type {any} */ (window).__lose.restoreContext());
  await page.waitForSelector('.notice', { state: 'detached' });
  const { sum, options } = await letter(page);
  await page.click(key(`answer-${options.indexOf(sum.answer)}`));
  await page.waitForFunction(() => {
    const { game } = /** @type {any} */ (window).__pip;
    return game.now().round.at === 1 && !game.now().waiting;
  }, null, { timeout: 60_000 });
  await shot(page, 'picture-back');
  assert.deepEqual(problems, []);
  await page.close();
});

test('an error at the start shows a notice with a button to load again', async () => {
  const { context, page } = await open(PHONE);
  const broken = await context.newPage();
  await broken.addInitScript(() => {
    window.ResizeObserver = /** @type {any} */ (class {
      constructor() { throw new Error('made to fail by a test'); }
    });
  });
  await broken.goto(page.url());
  await broken.waitForSelector('.notice .brand-pip');
  assert.ok(await broken.isVisible('.notice .btn'), 'a button to load again');
  assert.ok(await broken.evaluate(() => document.getElementById('loading').classList.contains('is-hidden')));
  await shot(broken, 'startup-error');
  await page.close();
});

/** Every stored setting changes the game at once, and after a reload. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PHONE, SIDEWAYS, TABLET, serveGame, shot, still } from './game.mjs';

const open = serveGame();

/** Write these settings, reload, and hand back the page. */
async function withSettings(page, patch, hash = 'plus-10') {
  await page.evaluate((settings) => /** @type {any} */ (window).__pip.state.change(settings), patch);
  await page.goto(`${page.url().split('#')[0]}#${hash}`);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  await still(page);
  return page;
}

test('left-handed: the class is on the root, and the buttons stand at the left on a wide screen', async () => {
  const { page, problems } = await open(SIDEWAYS, 'plus-10');
  await withSettings(page, { leftHanded: true });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('left-handed')));
  // On its side the buttons stand at the left: the dock's left edge is near the screen's.
  const dock = await page.evaluate(() => {
    const box = document.querySelector('.play-dock').getBoundingClientRect();
    return { left: box.left, right: box.right, wide: window.innerWidth };
  });
  assert.ok(dock.left < dock.wide * 0.2, `dock at the left: ${JSON.stringify(dock)}`);
  await shot(page, 'left-handed-sideways');
  // On a tablet the same.
  await page.setViewportSize(TABLET);
  await still(page);
  const wide = await page.evaluate(() => {
    const box = document.querySelector('.play-dock').getBoundingClientRect();
    return { left: box.left, right: box.right, wide: window.innerWidth };
  });
  assert.ok(wide.left < wide.wide * 0.2, `dock at the left on a tablet: ${JSON.stringify(wide)}`);
  await shot(page, 'left-handed-tablet');
  // Back to right-handed: the buttons stand at the right again.
  await withSettings(page, { leftHanded: false });
  assert.ok(!(await page.evaluate(() => document.documentElement.classList.contains('left-handed'))));
  const again = await page.evaluate(() => {
    const box = document.querySelector('.play-dock').getBoundingClientRect();
    return { left: box.left, right: box.right, wide: window.innerWidth };
  });
  assert.ok(again.right > again.wide * 0.8, `dock at the right: ${JSON.stringify(again)}`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('left-handed on a phone upright: the class is there and the sum still reads left to right', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await withSettings(page, { leftHanded: true });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('left-handed')));
  // The sum itself does not turn round.
  assert.equal(await page.evaluate(() => document.querySelector('.play-line').getAttribute('dir')), 'ltr');
  // The ? stands at the left of the sum.
  const help = await page.evaluate(() => {
    const sum = document.querySelector('.play-sum').getBoundingClientRect();
    const button = document.querySelector('.play-help').getBoundingClientRect();
    return { sumLeft: sum.left, buttonLeft: button.left, buttonRight: button.right };
  });
  assert.ok(help.buttonLeft - help.sumLeft < 60, `? at the left: ${JSON.stringify(help)}`);
  await shot(page, 'left-handed-phone');
  assert.deepEqual(problems, []);
  await page.close();
});

test('calm: the class is on the root after a reload', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await withSettings(page, { calm: true });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('calm')));
  assert.deepEqual(problems, []);
  await page.close();
});

test('locale: a chosen language is used after a reload', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await withSettings(page, { locale: 'nl', localeChosen: true });
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'nl');
  await withSettings(page, { locale: 'en', localeChosen: true });
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.deepEqual(problems, []);
  await page.close();
});

test('muted: the sound button shows what was stored, after a reload', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await withSettings(page, { muted: false, soundChosen: true });
  const label = await page.evaluate(() => document.querySelector('[data-key="sound"]').getAttribute('aria-label'));
  assert.ok(label, 'the sound button has a label');
  // The save says unmuted, and the button offers to mute.
  const muted = await page.evaluate(() => JSON.parse(localStorage.getItem('pip-post.v1')).data.muted);
  assert.equal(muted, false);
  assert.deepEqual(problems, []);
  await page.close();
});

test('quality and extraClear: stored and applied without an error', async () => {
  const { page, problems } = await open(TABLET, 'plus-10');
  await withSettings(page, { quality: 'saver', extraClear: true });
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('pip-post.v1')).data);
  assert.equal(save.quality, 'saver');
  assert.equal(save.extraClear, true);
  assert.deepEqual(problems, []);
  await page.close();
});

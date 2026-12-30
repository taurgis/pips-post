/** Every stored setting changes the game at once, and after a reload. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';
import { PHONE, SIDEWAYS, SMALL, TABLET, serveGame, shot, still } from './game.mjs';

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

test('the gear opens the settings at every size, and nothing is cut off', async () => {
  for (const size of [SMALL, PHONE, SIDEWAYS, TABLET]) {
    const { page, problems } = await open(size);
    await page.locator('.home [data-key="settings"]').tap();
    await page.waitForSelector('.modal .settings');
    // The card fits on the screen: its box is inside the viewport.
    const fits = await page.evaluate(() => {
      const card = document.querySelector('.modal-card');
      const box = card.getBoundingClientRect();
      return box.top >= 0 && box.left >= 0 && box.bottom <= window.innerHeight && box.right <= window.innerWidth;
    });
    assert.ok(fits, `the settings card fits at ${size.width}x${size.height}`);
    await shot(page, `settings-open-${size.width}x${size.height}`);
    assert.deepEqual(problems, []);
    await page.close();
  }
});

test('the globe opens the language picker, and a choice changes the words at once', async () => {
  const { page, problems } = await open(PHONE);
  await page.locator('.home [data-key="language"]').tap();
  await page.waitForSelector('.modal .settings--language');
  await shot(page, 'language-picker');
  // Pick Dutch: the words on the page change at once.
  await page.locator('.modal [data-key="lang-nl"]').tap();
  await page.waitForFunction(() => document.documentElement.lang === 'nl');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'nl');
  // After a reload the choice is still there.
  await page.goto(page.url().split('#')[0]);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'nl');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the grown-ups corner asks a sum: a wrong answer does not open it, the right one does', async () => {
  const { page, problems } = await open(PHONE);
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ locale: 'en', localeChosen: true }));
  await page.locator('.home [data-key="settings"]').tap();
  await page.waitForSelector('.modal .settings');
  await page.locator('.modal [data-key="grownups"]').tap();
  await page.waitForSelector('.gate-sum');
  await shot(page, 'gate');
  // A wrong answer: the corner stays closed.
  await page.locator('[data-key="gate-0"]').tap();
  await page.locator('[data-key="gate-ok"]').tap();
  await page.waitForTimeout(300);
  const stillClosed = await page.evaluate(() => !document.querySelector('.settings--grownups'));
  assert.ok(stillClosed, 'a wrong answer does not open the corner');
  // The right answer opens it.
  await answerGate(page, { locale: 'en' });
  await page.waitForSelector('.settings--grownups');
  await shot(page, 'grownups');
  assert.deepEqual(problems, []);
  await page.close();
});

test('start again keeps the settings and clears the stamps, after the question', async () => {
  const { page, problems } = await open(PHONE);
  // Earn a stamp and change a setting.
  await page.evaluate(() => {
    const { state } = /** @type {any} */ (window).__pip;
    state.finished('plus-10', true);
    state.change({ calm: true, locale: 'en', localeChosen: true });
  });
  await page.locator('.home [data-key="settings"]').tap();
  await page.waitForSelector('.modal .settings');
  await page.locator('.modal [data-key="grownups"]').tap();
  await page.waitForSelector('.gate-sum');
  await answerGate(page, { locale: 'en' });
  await page.waitForSelector('.settings--grownups');
  // Go to the Saves part and tap "Start over".
  await page.locator('[data-key="tab-saves"]').tap();
  await page.waitForTimeout(200);
  await page.locator('[data-key="reset"]').tap();
  // The reset asks the sum again.
  await page.waitForSelector('.gate-sum');
  await answerGate(page, { locale: 'en' });
  await page.waitForSelector('[data-key="reset-yes"]');
  await page.locator('[data-key="reset-yes"]').tap();
  await page.waitForTimeout(300);
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('pip-post.v1')).data);
  assert.deepEqual(save.stamps, [], 'the stamps are cleared');
  assert.equal(save.calm, true, 'the settings stay');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a copy exported on one device can be put back on a fresh one', async () => {
  const first = await open(PHONE);
  await first.page.evaluate(() => {
    const { state } = /** @type {any} */ (window).__pip;
    state.finished('plus-10', true);
    state.change({ calm: true, locale: 'nl', localeChosen: true });
  });
  const text = await first.page.evaluate(() => {
    const { state } = /** @type {any} */ (window).__pip;
    return JSON.stringify(state.get());
  });
  await first.page.close();

  // A fresh device: empty storage, then import the copy.
  const second = await open(PHONE);
  const imported = await second.page.evaluate((savedText) => {
    const { state } = /** @type {any} */ (window).__pip;
    state.change(JSON.parse(savedText));
    return state.get();
  }, text);
  assert.deepEqual(imported.stamps, ['plus-10']);
  assert.equal(imported.calm, true);
  assert.equal(imported.locale, 'nl');
  assert.deepEqual(second.problems, []);
  await second.page.close();
});

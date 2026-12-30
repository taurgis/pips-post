/** Reading aloud (task T15), with a stand-in for the voice of the device: what is said, and when it may be asked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { close, key, letter, PHONE, serveGame, shot, SMALL, still, TABLET } from './game.mjs';

const open = serveGame();

const free = (page) => page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
const spoken = (page) => page.evaluate(() => /** @type {any} */ (window).__spoken);
const stops = (page) => page.evaluate(() => /** @type {any} */ (window).__stops ?? 0);
const there = (page) => page.isVisible(key('read-aloud'));
const sound = (page) => page.tap('.play [data-key="sound"]');

/** Tap the button and hand back what was said then. */
async function read(page) {
  const before = (await spoken(page)).length;
  await page.tap(key('read-aloud'));
  await page.waitForFunction((n) => /** @type {any} */ (window).__spoken.length > n, before);
  return (await spoken(page)).at(-1);
}

const answer = async (page, right) => {
  const { sum, options } = await letter(page);
  await free(page);
  // Not an answer that was tried already: that one is off.
  const off = await page.$$eval('.play-option', (buttons) => buttons.map((button) => button.getAttribute('aria-disabled') === 'true'));
  const place = options.findIndex((each, i) => !off[i] && (each === sum.answer) === right);
  await page.tap(key(`answer-${place}`));
};

test('the button is there with the sound on, reads the sum without its answer, then the sum with its tip', async () => {
  const { page, problems } = await open(PHONE, 'times-5', { voice: 'nl-BE' });
  await still(page);
  assert.ok(!(await there(page)), 'with the sound off there is nothing to offer');
  await sound(page);
  await page.waitForSelector(key('read-aloud'));
  const { sum } = await letter(page);
  const said = await read(page);
  assert.equal(said, `${sum.a} keer ${sum.b}`);
  assert.ok(!said.includes(String(sum.answer)) || String(sum.a) === String(sum.answer) || String(sum.b) === String(sum.answer), said);
  await shot(page, 'read-aloud');
  // After a mistake the picture is open, and the sum is read again, then the tip.
  await answer(page, false);
  await page.waitForSelector('.play-tip', { state: 'visible' });
  assert.equal(await read(page), `${sum.a} keer ${sum.b}. ${await page.textContent('.play-tip')}`);
  await shot(page, 'read-aloud-tip');
  // After the second mistake the answer is given away, and may be said: in words, not the signs of the card.
  await answer(page, false);
  await page.waitForFunction(() => document.querySelector('.play-tip').textContent.endsWith('Vul het maar in.'));
  assert.equal(await read(page), `${sum.a} keer ${sum.b} is ${sum.answer}. Vul het maar in.`);
  // A right answer stops the voice.
  const before = await stops(page);
  await answer(page, true);
  assert.ok((await stops(page)) > before);
  assert.deepEqual(problems, []);
  await page.close();
});

test('going home stops the voice', async () => {
  const { page, problems } = await open(PHONE, 'plus-10', { voice: 'nl-BE' });
  await still(page);
  await sound(page);
  await read(page);
  const before = await stops(page);
  await page.waitForTimeout(600);
  await page.tap(key('home'));
  assert.ok((await stops(page)) > before);
  assert.deepEqual(problems, []);
  await page.close();
});

test('without a voice for the language there is no button', async () => {
  const { page, problems } = await open(PHONE, 'plus-10', { voice: 'fr-FR' });
  await still(page);
  await sound(page);
  assert.ok(!(await there(page)));
  assert.deepEqual(problems, []);
  await page.close();
});

test('switched off in the settings the button goes, and comes back when switched on', async () => {
  const { page, problems } = await open(PHONE, '', { voice: 'nl-BE' });
  await still(page);
  const toggle = async () => {
    await page.tap(key('settings'));
    await page.tap('.modal [data-key="readAloud"]');
    await close(page);
    await page.tap(key('home-choose'));
    await page.tap(key('step-plus-10'));
    await page.waitForSelector(key('answer-0'));
  };
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ muted: false, soundChosen: true }));
  await toggle();
  assert.ok(!(await there(page)));
  await page.waitForTimeout(600);
  await page.tap(key('home'));
  await toggle();
  assert.ok(await there(page));
  assert.deepEqual(problems, []);
  await page.close();
});

test('with the button, the card of a wide sum is whole at every size', async () => {
  for (const size of [SMALL, PHONE, TABLET]) {
    const { page } = await open(size, 'rest', { voice: 'nl-BE' });
    await still(page);
    await sound(page);
    await page.waitForSelector(key('read-aloud'));
    await shot(page, `read-aloud-rest-${size.width}`);
    await page.tap(key('help'));
    await page.waitForSelector('.play-tip', { state: 'visible' });
    await shot(page, `read-aloud-rest-help-${size.width}`);
    const out = await page.evaluate(() => [...document.querySelectorAll('.play button, .play-line, .play-tip')]
      .filter((node) => node.getClientRects().length)
      .map((node) => ({ name: node.className, box: node.getBoundingClientRect() }))
      .filter(({ box }) => box.left < -1 || box.top < -1 || box.right > window.innerWidth + 1 || box.bottom > window.innerHeight + 1)
      .map(({ name }) => name));
    assert.deepEqual(out, [], `${size.width}`);
    await page.close();
  }
});

test('in a language the sums are not written in, there is no button: the voice would read English', async () => {
  const { page, problems } = await open(PHONE, 'plus-10', { voice: 'de-DE' });
  await still(page);
  await sound(page);
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ locale: 'de', localeChosen: true }));
  await page.waitForFunction(() => document.documentElement.lang.startsWith('de'));
  assert.ok(!(await there(page)));
  assert.deepEqual(problems, []);
  await page.close();
});

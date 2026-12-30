/** Leaving, choosing and stopping during a round: whatever is tapped, screen and round tell the same. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';
import { key, letter, PHONE, serveGame, shot, SIDEWAYS, still, TABLET } from './game.mjs';

const open = serveGame();

/** Fifteen minutes a day, and they are used. */
const useUpTheDay = (page) => page.evaluate(() => {
  const now = new Date();
  const two = (n) => String(n).padStart(2, '0');
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  /** @type {any} */ (window).__pip.state.change({
    parental: { limitMin: 15, breakEvery: 0 },
    playToday: { day, seconds: 900, bonus: 0, levels: 0, sinceBreak: 0 },
  });
});

const game = (page) => page.evaluate(() => {
  const { round, waiting, typed } = /** @type {any} */ (window).__pip.game.now();
  return { step: round?.step ?? null, at: round?.at ?? 0, misses: round?.misses ?? 0, waiting, typed };
});

const screen = (page) => page.evaluate(() => /** @type {any} */ (window).__pip.screens.open);

const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pip-post.v1')).data);

/** Whether three houses stand in the street, by trying fingers across it. */
const houses = (page) => page.evaluate(() => {
  const { street } = /** @type {any} */ (window).__pip;
  const found = [];
  for (let x = 0; x < window.innerWidth; x += 4) if (street.houseAt(x, window.innerHeight / 2) >= 0) found.push(x);
  return found.length ? { left: found[0], right: found.at(-1) } : null;
});

/** New answers wait a moment before a tap counts. */
const free = (page) => page.waitForFunction(() => !document.querySelector('.play-three [data-settling]'));

/** One right answer, and wait until the next sum is there. */
async function deliver(page) {
  const { sum, options } = await letter(page);
  const { at } = await game(page);
  await free(page);
  await page.click(key(`answer-${options.indexOf(sum.answer)}`));
  await page.waitForFunction((was) => {
    const now = /** @type {any} */ (window).__pip.game.now();
    return now.round.over || (now.round.at > was && !now.waiting);
  }, at, { timeout: 60_000 });
}

/** The tired card of the start screen, and the sum that gives more time. */
async function giveTime(page) {
  await page.tap(key('more-time'));
  await answerGate(page);
  await page.click(key('rest-play'));
}

test('1: with the day used up, Choose sums starts no round', async () => {
  const { page, problems } = await open(PHONE);
  await useUpTheDay(page);
  await page.tap(key('home-choose'));
  await page.tap(key('step-plus-20'));
  await page.waitForSelector(key('more-time'), { timeout: 3000 });
  assert.equal((await game(page)).step, null);
  await shot(page, 'limit-choose');
  await giveTime(page);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip.screens.open === 'play');
  assert.equal((await game(page)).step, 'plus-20', 'the round that was asked for');
  assert.deepEqual(problems, []);
  await page.close();
});

test('1: with the day used up, an address starts no round, neither later nor at a reload', async () => {
  const { page, problems } = await open(PHONE);
  await useUpTheDay(page);
  await page.evaluate(() => { window.location.hash = 'plus-20'; });
  await page.waitForSelector(key('more-time'), { timeout: 3000 });
  assert.equal((await game(page)).step, null);
  await page.reload();
  await page.waitForFunction(() => /** @type {any} */ (window).__pip);
  await page.waitForSelector(key('more-time'), { timeout: 3000 });
  assert.equal((await game(page)).step, null);
  assert.equal(await screen(page), 'home');
  assert.ok(await page.isVisible(key('play')), 'the start screen lies behind the card');
  assert.ok(!(await page.isVisible('.play-sum')), 'and no sum');
  assert.deepEqual(problems, []);
  await page.close();
});

test('1: the step button beside the tired card starts no round', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  await useUpTheDay(page);
  for (let i = 0; i < 8; i += 1) await deliver(page);
  await page.waitForSelector(key('grown-up'));
  await page.tap(key('choose'));
  await page.tap(key('step-minus-10'));
  await page.waitForSelector(key('more-time'), { timeout: 3000 });
  assert.equal((await game(page)).step, 'plus-10');
  assert.deepEqual(problems, []);
  await page.close();
});

test('2: Home while Pip walks leaves the start screen with one house', async () => {
  const { page, problems } = await open(PHONE, 'plus-20');
  await still(page);
  const { sum, options } = await letter(page);
  await free(page);
  await page.tap(key(`answer-${options.indexOf(sum.answer)}`));
  await page.tap(key('home'));
  await page.waitForTimeout(6000);
  await still(page);
  assert.equal(await screen(page), 'home');
  assert.equal(await houses(page), null, 'no row of three houses');
  await shot(page, 'left-while-walking');
  assert.deepEqual(problems, []);
  await page.close();
});

test('2: a last letter that was right still counts when the child leaves at once', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  for (let i = 0; i < 7; i += 1) await deliver(page);
  const { sum, options } = await letter(page);
  await free(page);
  await page.click(key(`answer-${options.indexOf(sum.answer)}`));
  await page.tap(key('home'));
  assert.equal((await stored(page)).rounds['plus-10'], 1);
  await page.waitForTimeout(4000);
  assert.equal(await screen(page), 'home');
  assert.ok(!(await page.isVisible('.play-end')));
  assert.deepEqual(problems, []);
  await page.close();
});

test('3: keys on the start screen answer nothing', async () => {
  const { page, problems } = await open(TABLET, 'times-5');
  await still(page);
  await page.tap(key('home'));
  const before = [await game(page), await stored(page)];
  for (const digit of ['1', '2', '3']) {
    await page.keyboard.press(digit);
    await page.waitForTimeout(100);
  }
  const after = [await game(page), await stored(page)];
  assert.equal(after[0].at, before[0].at);
  assert.equal(after[0].misses, before[0].misses);
  assert.deepEqual(after[1].kept, before[1].kept);
  assert.deepEqual(problems, []);
  await page.close();
});

test('4: a step picked while Pip walks knows nothing of the old walk', async () => {
  const { page, problems } = await open(PHONE, 'plus-10/type');
  await still(page);
  const { sum } = await letter(page);
  await page.keyboard.type(String(sum.answer));
  // In one go, so that Pip is surely still on his way: pick another step and type at once.
  await page.evaluate(() => {
    const press = (name) => window.dispatchEvent(new KeyboardEvent('keydown', { key: name }));
    press('Enter');
    /** @type {any} */ (window).__pip.screens.picked('minus-10', 'type');
    press('4');
  });
  const now = await letter(page);
  await page.waitForTimeout(6000);
  await still(page);
  assert.equal((await game(page)).typed, '4');
  assert.equal(await page.textContent('.play-answer'), '4');
  assert.deepEqual(await letter(page), now, 'the same sum');
  assert.deepEqual(problems, []);
  await page.close();
});

const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute('data-key') ?? document.activeElement?.tagName);

test('5: after a wrong answer with a key or with Enter, focus stays on an answer that is left', async () => {
  const { page, problems } = await open(PHONE, 'plus-20');
  await still(page);
  const { sum, options } = await letter(page);
  const [one, two] = options.map((n, i) => i).filter((i) => options[i] !== sum.answer);
  await page.focus(key(`answer-${one}`));
  await page.keyboard.press(String(one + 1));
  const first = options.map((n, i) => i).find((i) => i !== one);
  assert.equal(await focused(page), `answer-${first}`);
  await page.focus(key(`answer-${two}`));
  await page.keyboard.press('Enter');
  const last = options.indexOf(sum.answer);
  assert.equal(await focused(page), `answer-${last}`);
  // A tried answer takes no tap and no key.
  const before = await game(page);
  await page.focus(key(`answer-${one}`));
  await page.keyboard.press('Enter');
  assert.deepEqual(await game(page), before);
  assert.deepEqual(problems, []);
  await page.close();
});

test('5: after a wrong typed answer with Enter on Done, focus stays on the pad', async () => {
  const { page, problems } = await open(PHONE, 'plus-20/type');
  await still(page);
  await page.keyboard.type('99');
  await page.focus(key('ok'));
  await page.keyboard.press('Enter');
  assert.equal(await focused(page), 'ok');
  // Without a number, Done does nothing.
  const before = await game(page);
  await page.keyboard.press('Enter');
  assert.deepEqual(await game(page), before);
  assert.deepEqual(problems, []);
  await page.close();
});

for (const size of [SIDEWAYS, TABLET]) {
  test(`6: the hand is changed during a round at ${size.width}x${size.height}`, async () => {
    const { page, problems } = await open(size, 'plus-20');
    await still(page);
    for (const leftHanded of [true, false]) {
      await page.evaluate((left) => /** @type {any} */ (window).__pip.state.change({ leftHanded: left }), leftHanded);
      await still(page);
      const dock = await page.locator('.play-dock').boundingBox();
      const street = await houses(page);
      const beside = leftHanded ? street.left >= dock.x + dock.width : street.right <= dock.x;
      assert.ok(beside, `${leftHanded ? 'left' : 'right'}: dock ${JSON.stringify(dock)}, houses ${JSON.stringify(street)}`);
      await shot(page, `hand-${size.width}-${leftHanded ? 'left' : 'right'}`);
    }
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('7: closing the settings moves nothing', async () => {
  const { page, problems } = await open(PHONE);
  await still(page);
  await page.tap(key('settings'));
  await page.waitForSelector('.modal .settings');
  await page.click('.modal-close');
  await page.waitForSelector('.modal', { state: 'detached' });
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.street.moving), false);
  await page.tap(key('home-choose'));
  await page.click('.modal-close');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.street.moving), false);
  assert.deepEqual(problems, []);
  await page.close();
});

test('8: ten quick taps on the right answer never answer the next sum', async () => {
  const { page, problems } = await open(PHONE, 'plus-20');
  await still(page);
  const { sum, options } = await letter(page);
  await free(page);
  const box = await page.locator(key(`answer-${options.indexOf(sum.answer)}`)).boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  // Sent on the beat and not one after the other: a slow machine must not stretch the hammering.
  const taps = [];
  for (let i = 0; i < 10; i += 1) {
    taps.push(page.touchscreen.tap(x, y));
    await page.waitForTimeout(120);
  }
  await Promise.all(taps);
  await page.waitForFunction(() => !/** @type {any} */ (window).__pip.game.now().waiting, null, { timeout: 60_000 });
  const now = await game(page);
  assert.deepEqual([now.at, now.misses], [1, 0]);
  assert.deepEqual(problems, []);
  await page.close();
});

test('8: a finger just as the next sum comes is no answer, one a moment later is', async () => {
  const { page, problems } = await open(PHONE, 'plus-20');
  await still(page);
  const first = await letter(page);
  const place = first.options.indexOf(first.sum.answer);
  await free(page);
  await page.tap(key(`answer-${place}`));
  // A finger's click, in the very frame in which the next sum is there.
  await page.waitForFunction((at) => {
    const now = /** @type {any} */ (window).__pip.game.now();
    if (now.round.at !== 1 || now.waiting) return false;
    document.querySelector(`[data-key="answer-${at}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    return true;
  }, place, { polling: 'raf', timeout: 60_000 });
  assert.deepEqual([(await game(page)).at, (await game(page)).misses], [1, 0]);
  await page.waitForFunction(() => !document.querySelector('.play-three [data-settling]'), null, { timeout: 3000 });
  const next = await letter(page);
  await page.tap(key(`answer-${next.options.indexOf(next.sum.answer)}`));
  await page.waitForFunction(() => /** @type {any} */ (window).__pip.game.now().round.at === 2, null, { timeout: 60_000 });
  assert.deepEqual(problems, []);
  await page.close();
});

for (const size of [PHONE, TABLET]) {
  test(`9: the round that used up the day shows its result and stamp at ${size.width}x${size.height}`, async () => {
    const { page, problems } = await open(size, 'plus-10/type');
    await still(page);
    await useUpTheDay(page);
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
    const card = await page.innerText('.play-end');
    assert.match(card, /8 van de 8/);
    assert.match(card, /stempel/);
    assert.match(card, /Pip is moe/);
    assert.equal((await page.innerText(key('grown-up'))).trim(), 'Volwassene: meer tijd');
    assert.equal(await page.locator(`${key('grown-up')} svg`).count(), 1, 'the lock');
    assert.ok(!(await page.isVisible(key('again'))));
    await shot(page, `tired-end-${size.width}x${size.height}`);
    // With more time the card is the ordinary one again.
    await page.tap(key('grown-up'));
    await answerGate(page);
    await page.waitForSelector(key('again'));
    assert.match(await page.innerText('.play-end'), /8 van de 8/);
    assert.deepEqual(problems, []);
    await page.close();
  });
}

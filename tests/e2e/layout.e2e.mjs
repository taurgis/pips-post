/** Nothing falls off the screen: the widest sums, with their picture, at four sizes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, PHONE, serveGame, shot, SIDEWAYS, SMALL, TABLET } from './game.mjs';

const open = serveGame();

test('everything of the widest sum is on the screen, at four sizes', async () => {
  for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
    for (const hash of ['rest', 'minus-1000/type']) {
      const { page } = await open(size, hash);
      await page.tap(key('help'));
      await shot(page, `${name}-${hash.replace('/', '-')}`);
      const out = await page.evaluate(() => [...document.querySelectorAll('.play button, .play-line, .play-line span, .play-tip, .play-drawing svg, .play-step')]
        .filter((node) => node.getClientRects().length)
        .map((node) => ({ name: node.className?.baseVal ?? node.className, box: node.getBoundingClientRect() }))
        .filter(({ box }) => box.left < -1 || box.top < -1 || box.right > window.innerWidth + 1 || box.bottom > window.innerHeight + 1)
        .map(({ name: what }) => what));
      assert.deepEqual(out, [], `${name} ${hash}`);
      await page.close();
    }
  }
});

test('the end card with all it can say is on the screen, at four sizes', async () => {
  for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
    const { page } = await open(size, 'times-3/type');
    await page.evaluate(() => {
      const { game, street } = /** @type {any} */ (window).__pip;
      const { bring } = street;
      // Pip is there at once: this test is about the card.
      street.bring = (_, done) => done();
      for (let at = 0; at < 8; at += 1) for (const digit of [...String(game.now().round.letters[at].sum.answer), 'ok']) game.key(digit);
      street.bring = bring;
    });
    await page.waitForSelector(key('next-step'), { state: 'visible' });
    // A picture of the cheer.
    await page.waitForTimeout(400);
    await shot(page, `${name}-end`);
    const { top, bottom, wide } = await page.evaluate(() => {
      const card = document.querySelector('.play-end');
      const box = card.getBoundingClientRect();
      return { top: box.top, bottom: window.innerHeight - box.bottom, wide: card.scrollWidth - card.clientWidth };
    });
    assert.ok(top >= 0 && bottom >= 0 && wide <= 0, `${name}: ${top} ${bottom} ${wide}`);
    await page.close();
  }
});

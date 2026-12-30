/**
 * No picture may wait for a new shader program while a child plays (pips-engine's test kit). Four steps,
 * each a round with one mistake, so that the picture, Pip's walk and the party are all seen.
 */
import { programsTests } from 'pips-engine/testing/browser/programs.mjs';
import { key, letter, PHONE, serveGame, still } from './game.mjs';

const open = serveGame();
const ready = (page) => page.waitForFunction(() => /** @type {any} */ (window).__pip);
const free = (page) => page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
const IDS = ['plus-10', 'minus-100', 'times-2', 'divide-all'];

programsTests({ ready }, {
  levels: IDS.map((id) => ({ id })),
  ids: IDS,
  async device() {
    const device = await open(PHONE);
    await device.page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ quality: 'balanced', soundChosen: true, muted: true }));
    return device;
  },
  async enter(page, id) {
    await page.click(key('home-choose'));
    await page.click(key(`step-${id}`));
    await page.waitForSelector(key('answer-0'));
    await still(page);
  },
  async play(page) {
    const first = await letter(page);
    await free(page);
    await page.click(key(`answer-${first.options.findIndex((n) => n !== first.sum.answer)}`));
    await page.waitForSelector('.play-picture:not([hidden])');
    // The sum that went wrong comes back: nine letters.
    for (let i = 0; i < 9; i += 1) {
      const now = await letter(page);
      await free(page);
      await page.click(key(`answer-${now.options.indexOf(now.sum.answer)}`));
      await page.waitForFunction((at) => {
        const { round, waiting } = /** @type {any} */ (window).__pip.game.now();
        return round.over || (round.at > at && !waiting);
      }, i, { timeout: 90_000 });
    }
    await page.waitForSelector('.play-end:not([hidden])', { timeout: 90_000 });
  },
});

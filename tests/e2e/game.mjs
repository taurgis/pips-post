/**
 * What the browser tests share: the built game on a fresh device. The server, the browser and the record
 * of what went wrong are pips-engine's test kit; the fixed dice and the second tab are this game's.
 * Buttons are found by their `data-key`, never by their text. PIP_SHOTS=<folder> keeps pictures.
 */
import { after, before } from 'node:test';
import { launch, servePreview, watch } from 'pips-engine/testing/browser/game.mjs';

export { key, shot } from 'pips-engine/testing/browser/game.mjs';

export const PHONE = { width: 375, height: 667 };
export const TABLET = { width: 1024, height: 768 };
export const SMALL = { width: 320, height: 568 };
export const SIDEWAYS = { width: 667, height: 375 };

/**
 * A voice of the device that only notes what it is asked to say, in `window.__spoken`. A test browser has
 * no voices of its own. `lang`: of the one voice it lists. Runs in the page, before the game.
 * @param {string} [lang]
 */
export function standInVoice(lang = 'nl-BE') {
  const spoken = [];
  const synth = {
    getVoices: () => [{ name: 'Stand-in', lang, localService: true }],
    speak: (line) => spoken.push(line.text),
    cancel: () => { /** @type {any} */ (window).__stops = (/** @type {any} */ (window).__stops ?? 0) + 1; },
    addEventListener() {},
    removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = /** @type {any} */ (class { constructor(text) { this.text = text; } });
  /** @type {any} */ (window).__spoken = spoken;
}

/** The server and the browser for the tests of one file. */
export function serveGame() {
  let server;
  let browser;
  before(async () => {
    server = await servePreview();
    browser = await launch();
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });
  /**
   * @param {{ width: number, height: number }} viewport @param {string} [hash] such as `times-5/type`
   * @returns {Promise<{ context: import('playwright').BrowserContext, page: import('playwright').Page, problems: string[],
   *   another(): Promise<import('playwright').Page> }>} `another`: a second tab on the same device
   */
  const open = async (viewport, hash = '', { voice = '' } = {}) => {
    const url = server.resolvedUrls.local[0];
    const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-BE' });
    /** Anything that went wrong, in every tab. */
    const problems = [];
    const tab = async (address) => {
      const page = await context.newPage();
      const found = watch(page, url);
      found.push = (...more) => problems.push(...more);
      await page.addInitScript(() => {
        let seed = 7;
        const dice = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        /** @type {any} */ (window).__PIP_TEST__ = { dice, attach: (parts) => { /** @type {any} */ (window).__pip = parts; } };
      });
      if (voice) await page.addInitScript(standInVoice, voice);
      await page.goto(address);
      await page.waitForFunction(() => /** @type {any} */ (window).__pip);
      return page;
    };
    const page = await tab(`${url}#${hash}`);
    // Closing the one tab a test knows closes its device too.
    page.once('close', () => context.close().catch(() => {}));
    return { context, page, problems, another: () => tab(url) };
  };
  /** Where the built game is served, once the tests run. */
  Object.defineProperty(open, 'url', { get: () => server.resolvedUrls.local[0] });
  return /** @type {typeof open & { url: string }} */ (open);
}

/** Nothing moves in the street. A machine without a graphics chip is slow, so the limit is wide. */
export const still = (page) => page.waitForFunction(() => !/** @type {any} */ (window).__pip.street.moving, null, { timeout: 60_000 });

/** What is asked now: the sum and its three answers, if there are any. */
export const letter = (page) => page.evaluate(() => {
  const { round } = /** @type {any} */ (window).__pip.game.now();
  return round.over ? null : round.letters[round.at];
});

/**
 * A point in the middle of a house, or null. A finger on the sky or the ground beside it is on nothing.
 * @param {import('playwright').Page} page @param {number} place 0, 1 or 2
 * @returns {Promise<{ x: number, y: number } | null>}
 */
export const houseSpot = (page, place) => page.evaluate((wanted) => {
  const { street } = /** @type {any} */ (window).__pip;
  const found = [];
  for (let y = 40; y < window.innerHeight * 0.75; y += 12) {
    for (let x = 4; x < window.innerWidth; x += 12) if (street.houseAt(x, y) === wanted) found.push({ x, y });
  }
  const mean = (key) => found.reduce((sum, point) => sum + point[key], 0) / found.length;
  const [x, y] = [mean('x'), mean('y')];
  const near = (point) => Math.hypot(point.x - x, point.y - y);
  return found.sort((a, b) => near(a) - near(b))[0] ?? null;
}, place);

/**
 * Close a dialog at a child's pace. The series drops a second tap at the same spot right after the one
 * before (`ghost-taps.js`), so a test waits on both sides of the close button.
 */
export async function close(page) {
  await page.waitForTimeout(600);
  await page.click('.modal-close');
  await page.waitForSelector('.modal', { state: 'detached' });
  await page.waitForTimeout(600);
}

/**
 * What the browser tests share: the built game on a fresh device. Buttons are found by their `data-key`,
 * never by their text. PIP_SHOTS=<folder> keeps a picture of each step that asks for one.
 */
import { after, before } from 'node:test';
import { chromium } from 'playwright';
import { preview } from 'vite';

export const PHONE = { width: 375, height: 667 };
export const TABLET = { width: 1024, height: 768 };
export const SMALL = { width: 320, height: 568 };
export const SIDEWAYS = { width: 667, height: 375 };

/** The server and the browser for the tests of one file. */
export function serveGame() {
  let server;
  let browser;
  before(async () => {
    server = await preview({ preview: { port: 4174, strictPort: false } });
    browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });
  /**
   * @param {{ width: number, height: number }} viewport @param {string} [hash] such as `times-5/type`
   * @returns {Promise<{ page: import('playwright').Page, problems: string[], another(): Promise<import('playwright').Page> }>}
   *   `another`: a second tab on the same device
   */
  const open = async (viewport, hash = '') => {
    const url = server.resolvedUrls.local[0];
    const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-BE' });
    /** Anything that went wrong. */
    const problems = [];
    const tab = async (address) => {
      const page = await context.newPage();
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
      page.on('request', (request) => {
        if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(url).origin) problems.push(`request to ${request.url()}`);
      });
      await page.addInitScript(() => {
        let seed = 7;
        const dice = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        /** @type {any} */ (window).__PIP_TEST__ = { dice, attach: (parts) => { /** @type {any} */ (window).__pip = parts; } };
      });
      await page.goto(address);
      await page.waitForFunction(() => /** @type {any} */ (window).__pip);
      return page;
    };
    const page = await tab(`${url}#${hash}`);
    // Closing the one tab a test knows closes its device too.
    page.once('close', () => context.close().catch(() => {}));
    return { page, problems, another: () => tab(url) };
  };
  /** Where the built game is served, once the tests run. */
  Object.defineProperty(open, 'url', { get: () => server.resolvedUrls.local[0] });
  return /** @type {typeof open & { url: string }} */ (open);
}

export const key = (name) => `[data-key="${name}"]`;

/** Nothing moves in the street. A machine without a graphics chip is slow, so the limit is wide. */
export const still = (page) => page.waitForFunction(() => !/** @type {any} */ (window).__pip.street.moving, null, { timeout: 60_000 });

/** What is asked now: the sum and its three answers, if there are any. */
export const letter = (page) => page.evaluate(() => {
  const { round } = /** @type {any} */ (window).__pip.game.now();
  return round.over ? null : round.letters[round.at];
});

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

export const shot = (page, name) => (process.env.PIP_SHOTS ? page.screenshot({ path: `${process.env.PIP_SHOTS}/${name}.png` }) : null);

/**
 * @file Pictures of the game itself: the ones a browser shows before it installs the game (`screenshots` in the
 * manifest, vite.config.js) and the strip in the README. Builds the game and plays it in a browser, so they show
 * it as it is. The sums are drawn by lot, so these pictures differ a little each time.
 */
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { picture, strip, withGame, writePicture } from 'pips-engine/brand/pictures.mjs';
import { exportSave } from '../../src/platform/store.js';

const UPRIGHT = { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 };
const WIDE = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 };
/** The README shows its five side by side, so they are small. */
const SMALL = { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 };

/** The start screen in one village. */
const start = (village) => (page) => page.evaluate((name) => {
  const { street, screens } = window.__pip;
  street.setArea('village', name, 'row');
  street.home();
  screens.fit();
}, village);

/** The first sum of a step; in the Village in one village and one shape of street. */
const round = (step, village, shape = 'row') => (page) => page.evaluate(([id, name, form]) => {
  const { street, screens, game } = window.__pip;
  screens.start(id, 'pick');
  if (!name) return;
  street.setArea('village', name, form);
  street.next(game.now().round.letters[0].options);
  screens.fit();
}, [step, village, shape]);

/** The picture that helps, asked for. */
const helped = (page) => round('plus-20', 'mushrooms')(page).then(() => page.evaluate(() => window.__pip.game.help()));
const choose = (page) => page.click('[data-key="home-choose"]');

const SHOTS = [
  { file: 'screenshots/round-upright.jpg', screen: UPRIGHT, go: round('plus-20', 'farm') },
  { file: 'screenshots/start-upright.jpg', screen: UPRIGHT, go: start('meadow') },
  { file: 'screenshots/round-wide.jpg', screen: WIDE, go: round('times-5') },
  { file: 'screenshots/choose-wide.jpg', screen: WIDE, go: choose },
];
const STRIP = [{ go: start('meadow') }, { go: round('plus-20', 'castle') }, { go: helped }, { go: round('times-5') }, { go: round('plus-1000') }];

const take = (browser, url, { screen, go }) => picture(browser, url, {
  screen, go, saveKey: 'pip-post.v1', settle: 5000,
  save: exportSave({ step: 'plus-20', stamps: ['plus-10', 'minus-10', 'fill-10'], soundChosen: true, muted: false, quality: 'high' }),
});

/** @param {string} root the folder of the game @returns {Promise<number>} pictures for the manifest */
export async function takeScreenshots(root) {
  const inPublic = join(root, 'public');
  await withGame(root, async (browser, url) => {
    rmSync(join(inPublic, 'screenshots'), { recursive: true, force: true });
    mkdirSync(join(inPublic, 'screenshots'));
    for (const shot of SHOTS) writePicture(join(inPublic, shot.file), await take(browser, url, shot));
    const pictures = [];
    for (const shot of STRIP) pictures.push(await take(browser, url, { screen: SMALL, ...shot }));
    await strip(browser, pictures, join(root, 'docs/pictures/screens.jpg'), '#9ccbe0');
  });
  return SHOTS.length;
}

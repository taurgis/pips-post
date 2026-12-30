/**
 * Smooth on an old iPad (docs/architecture.md section 6): no program for the graphics chip is made in play,
 * a resting street is drawn at most thirty times a second, and the first download stays small. How long a step
 * takes is measured by hand (docs/progress/T19.md): a test machine without a graphics chip says nothing of it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { key, letter, serveGame, still, TABLET } from './game.mjs';

const open = serveGame();

/** Answers right until the round is over and the end card stands. */
async function playRound(page) {
  for (let now = await letter(page); now; now = await letter(page)) {
    const at = await page.evaluate(() => /** @type {any} */ (window).__pip.game.now().round.at);
    await page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
    await page.click(key(`answer-${now.options.indexOf(now.sum.answer)}`));
    await page.waitForFunction((was) => {
      const { game, street } = /** @type {any} */ (window).__pip;
      const { round, waiting } = game.now();
      return round.over || (round.at !== was && !waiting && !street.moving);
    }, at, { timeout: 90_000 });
  }
  await page.waitForSelector(key('again'), { timeout: 90_000 });
}

test('no program is made between the first sum and the end of the next round', async () => {
  const { page, problems } = await open(TABLET, 'plus-20');
  // A quality that is chosen: on a machine this slow "auto" would step down halfway.
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ quality: 'high' }));
  await still(page);
  const programs = () => page.evaluate(() => /** @type {any} */ (window).__pip.engine.renderer.info.programs.length);
  const atStart = await programs();
  await playRound(page);
  assert.equal(await programs(), atStart, 'after a round');
  // Another village, in another shape.
  await page.waitForTimeout(600);
  await page.click(key('again'));
  await still(page);
  await page.waitForTimeout(1000);
  assert.equal(await programs(), atStart, 'in the next village');
  assert.deepEqual(problems, []);
  await page.close();
});

test('a resting street is drawn at most thirty times a second, and calm motion draws fewer', async () => {
  const { page, problems } = await open(TABLET, 'plus-20');
  await still(page);
  const perSecond = () => page.evaluate(() => new Promise((done) => {
    const { renderer } = /** @type {any} */ (window).__pip.engine;
    // Only counted: what this machine needs to draw would hide what the game asks for.
    renderer.render = () => { renderer.info.render.frame += 1; };
    setTimeout(() => {
      const from = renderer.info.render.frame;
      setTimeout(() => done((renderer.info.render.frame - from) / 3), 3000);
    }, 1000);
  }));
  const lively = await perSecond();
  assert.ok(lively > 0 && lively <= 31, `${lively} pictures a second`);
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ calm: true }));
  const calm = await perSecond();
  console.log(`at rest ${lively} pictures a second, with calm motion ${calm}`);
  assert.ok(calm < lively, `${calm} calm, ${lively} without`);
  assert.deepEqual(problems, []);
  await page.close();
});

test('the first download is at most 1.5 MB compressed', () => {
  const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
  // Only fetched when the game is put on the device, so never by the page or its offline store.
  const later = ['icons', 'splash', 'screenshots'];
  const kept = readFileSync(join(dist, 'sw.js'), 'utf8');
  for (const folder of later) assert.ok(!kept.includes(`${folder}/`), `${folder} is not kept offline`);
  const files = readdirSync(dist, { recursive: true }).map((name) => join(dist, String(name)))
    // Source maps are only fetched by the tools of a developer.
    .filter((path) => statSync(path).isFile() && !path.endsWith('.map') && !later.includes(relative(dist, path).split(sep)[0]));
  const bytes = files.reduce((sum, path) => sum + gzipSync(readFileSync(path)).length, 0);
  console.log(`first download: ${files.length} files, ${Math.round(bytes / 1024)} kB compressed`);
  assert.ok(bytes <= 1_500_000, `${bytes} bytes`);
});

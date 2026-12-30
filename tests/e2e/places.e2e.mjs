/** The shapes of an area are made once: going from area to area and back adds nothing to the graphics chip. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PHONE, serveGame, still } from './game.mjs';

const open = serveGame();

test('ten changes of area leave no new shapes behind', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  const count = async (area) => {
    await page.evaluate((next) => {
      const { street } = /** @type {any} */ (window).__pip;
      street.setArea(next);
      street.next([1, 2, 3]);
    }, area);
    await still(page);
    // A picture is drawn before the count: a shape is sent to the chip when it is first seen.
    await page.evaluate(() => /** @type {any} */ (window).__pip.engine.render(true));
    return page.evaluate(() => /** @type {any} */ (window).__pip.engine.renderer.info.memory.geometries);
  };
  const areas = ['village', 'town', 'city'];
  for (const area of [...areas, 'village']) await count(area);
  // With every area seen once, the count is as high as it gets.
  const settled = Math.max(await count('town'), await count('city'));
  const after = [];
  for (let i = 0; i < 10; i += 1) after.push(await count(areas[i % 3]));
  assert.ok(Math.max(...after) <= settled, `${settled} became ${after.join(', ')}`);
  assert.deepEqual(problems, []);
  await page.close();
});

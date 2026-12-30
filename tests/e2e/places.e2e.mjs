/** Only the place that is shown is loaded: going from area to area or village to village adds nothing that stays. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { VILLAGES } from '../../src/render/places/index.js';
import { PHONE, serveGame, still } from './game.mjs';

const open = serveGame();

test('changes of area and village leave no old shapes behind', async () => {
  const { page, problems } = await open(PHONE, 'plus-10');
  await still(page);
  // In the Village a test says which one, and in which shape; a round would pick them itself.
  const count = async (area, village = 'meadow', shape = 'row') => {
    await page.evaluate(([next, look, form]) => {
      const { street } = /** @type {any} */ (window).__pip;
      street.setArea(next, look ?? undefined, form ?? undefined);
      street.next([1, 2, 3]);
    }, [area, village, shape]);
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
  // Every village once: when the first one is back, the chip holds as much as before.
  await count('town');
  const meadow = await count('village');
  for (const name of Object.keys(VILLAGES)) await count('village', name, 'winding');
  await count('town');
  assert.equal(await count('village'), meadow);
  // And a round picks another village and another shape, without anything staying behind.
  for (let i = 0; i < 10; i += 1) assert.ok(await count('village', null, null) <= 30);
  assert.deepEqual(problems, []);
  await page.close();
});

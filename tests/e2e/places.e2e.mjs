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
  await count('town');
  await count('village');
  const settled = await count('town');
  const after = [];
  for (let i = 0; i < 10; i += 1) after.push(await count(i % 2 ? 'town' : 'village'));
  assert.ok(Math.max(...after) <= settled, `${settled} became ${after.join(', ')}`);
  assert.deepEqual(problems, []);
  await page.close();
});

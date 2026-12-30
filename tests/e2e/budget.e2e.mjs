/**
 * The budget of docs/architecture.md section 6: draw calls and triangles of a picture, for each quality and
 * in each area, at rest and while the street moves. Counts, not frames per second: nobody measured an iPad.
 * When it is over, make the picture lighter; the budget is not raised without asking the owner.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, STEPS } from '../../src/core/steps.js';
import { BOXES } from '../../src/render/boxes/index.js';
import { LOOKS } from '../../src/render/places/index.js';
import { key, letter, serveGame, still, TABLET } from './game.mjs';

const open = serveGame();
/** The six letter boxes that take the most to draw: a round may pick just those. */
const HEAVIEST = Object.entries(BOXES)
  .map(([name, box]) => ({ name, size: box.body().index.count + box.part().index.count }))
  .sort((a, b) => b.size - a.size).slice(0, 6).map(({ name }) => name);
/** Draw calls and triangles a picture may take. */
const BUDGET = { high: [60, 110_000], balanced: [55, 70_000], saver: [35, 36_000] };

for (const [quality, [calls, triangles]] of Object.entries(BUDGET)) {
  for (const { id: area } of AREAS) {
    test(`${area} on ${quality} stays under ${calls} draw calls and ${triangles} triangles`, async () => {
      const step = STEPS.find((each) => each.area === area).id;
      const { page, problems } = await open(TABLET, step);
      await page.evaluate((name) => /** @type {any} */ (window).__pip.state.change({ quality: name }), quality);
      await still(page);
      const drawn = () => page.evaluate(() => {
        const { engine } = /** @type {any} */ (window).__pip;
        const { calls: draws, triangles: faces } = engine.renderer.info.render;
        return { quality: engine.preset, calls: draws, triangles: faces };
      });
      const rest = await drawn();
      // The most of any picture while Pip walks and the street slides to the next three houses.
      await page.evaluate(() => {
        const found = { calls: 0, triangles: 0, pictures: 0 };
        /** @type {any} */ (window).__most = found;
        const count = () => {
          const { engine, street } = /** @type {any} */ (window).__pip;
          const { calls: draws, triangles: faces } = engine.renderer.info.render;
          found.calls = Math.max(found.calls, draws);
          found.triangles = Math.max(found.triangles, faces);
          if (street.moving) found.pictures += 1;
          requestAnimationFrame(count);
        };
        requestAnimationFrame(count);
      });
      const { sum, options } = await letter(page);
      await page.waitForFunction(() => !document.querySelector('[data-settling]'), null, { timeout: 60_000 });
      await page.click(key(`answer-${options.indexOf(sum.answer)}`));
      await page.waitForFunction(() => {
        const { game, street } = /** @type {any} */ (window).__pip;
        return game.now().round.at === 1 && !game.now().waiting && !street.moving;
      }, null, { timeout: 90_000 });
      const moving = await page.evaluate(() => /** @type {any} */ (window).__most);
      console.log(`${area} ${quality}: rest ${rest.calls} calls ${rest.triangles} triangles, moving ${moving.calls} and ${moving.triangles}`);
      assert.equal(rest.quality, quality);
      assert.ok(moving.pictures > 0, 'the street was seen moving');
      assert.ok(Math.max(rest.calls, moving.calls) <= calls, `${Math.max(rest.calls, moving.calls)} draw calls`);
      assert.ok(Math.max(rest.triangles, moving.triangles) <= triangles, `${Math.max(rest.triangles, moving.triangles)} triangles`);
      assert.deepEqual(problems, []);
      await page.close();
    });
  }
}

test('every look of every area stays under the budget of the lightest quality while its street moves', async () => {
  const [calls, triangles] = BUDGET.saver;
  const { page, problems } = await open(TABLET, 'plus-20');
  await page.evaluate(() => /** @type {any} */ (window).__pip.state.change({ quality: 'saver' }));
  await still(page);
  let worst = 0;
  // The shapes that draw the most: every house on a bank, the paved square, and the zigzag.
  for (const [area, name] of Object.entries(LOOKS).flatMap(([id, looks]) => Object.keys(looks).map((look) => [id, look]))) {
    for (const shape of ['winding', 'square', 'zigzag']) {
      const most = await page.evaluate(([of, village, form, boxes]) => new Promise((done) => {
        const { engine, street } = /** @type {any} */ (window).__pip;
        const found = { calls: 0, triangles: 0, pictures: 0 };
        // The first street of another village is there at once; the one after it slides in.
        street.setArea(of, village, form, boxes);
        street.next([100, 888, 640]);
        street.next([101, 889, 641]);
        const count = () => {
          const { calls: draws, triangles: faces } = engine.renderer.info.render;
          found.calls = Math.max(found.calls, draws);
          found.triangles = Math.max(found.triangles, faces);
          found.pictures += 1;
          if (found.pictures > 3 && !street.moving) done(found);
          else requestAnimationFrame(count);
        };
        requestAnimationFrame(count);
      }), [area, name, shape, HEAVIEST]);
      worst = Math.max(worst, most.triangles);
      assert.ok(most.calls <= calls, `${name} ${shape}: ${most.calls} draw calls`);
      assert.ok(most.triangles <= triangles, `${name} ${shape}: ${most.triangles} triangles`);
    }
  }
  console.log(`the heaviest street: ${worst} triangles`);
  assert.deepEqual(problems, []);
  await page.close();
});

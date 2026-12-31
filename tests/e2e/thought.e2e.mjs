/**
 * The help and the thought over a wrong house, on the real screen: in every look of every area and shape of street, over
 * any of the three houses and beside the one house, it is whole: clear of the number plate, inside the screen
 * and under no button, also while the house shakes its head. Over three houses it is under no card either,
 * and beside the one house on a tablet. With the help open over three houses, every number and roof is in sight.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CITIES, TOWNS, VILLAGES } from '../../src/render/places/index.js';
import { SHAPES } from '../../src/render/places/shapes.js';
import { houseSpot, key, letter, PHONE, serveGame, SIDEWAYS, still, TABLET } from './game.mjs';

const open = serveGame();
const PLACES = [
  ...Object.keys(VILLAGES).flatMap((village) => Object.keys(SHAPES).map((shape) => ['village', village, shape])),
  ...Object.keys(TOWNS).flatMap((town) => Object.keys(SHAPES).map((shape) => ['town', town, shape])),
  ...Object.keys(CITIES).flatMap((city) => Object.keys(SHAPES).map((shape) => ['city', city, shape])),
];

/**
 * Picks every house of every place as a wrong one, and says where its thought was not whole.
 * `under`: what it may not be under.
 */
const look = (page, places, numbers, under = 'button, .card') => page.evaluate(([all, three, over]) => {
  const { street, engine } = /** @type {any} */ (window).__pip;
  const step = street.update.bind(street);
  street.update = () => {};
  const seen = () => [...document.querySelectorAll(over)].map((node) => node.getBoundingClientRect()).filter((r) => r.width && r.height);
  /** The corners of the flat face of a mesh, on the screen, going round. */
  const onScreen = (mesh) => {
    mesh.updateWorldMatrix(true, false);
    mesh.geometry.computeBoundingBox();
    const { min, max } = mesh.geometry.boundingBox;
    const canvas = engine.renderer.domElement.getBoundingClientRect();
    return [[min.x, min.y], [max.x, min.y], [max.x, max.y], [min.x, max.y]].map(([x, y]) => {
      const at = mesh.position.clone().set(x, y, max.z).applyMatrix4(mesh.matrixWorld).project(engine.camera);
      return [canvas.left + ((at.x + 1) / 2) * canvas.width, canvas.top + ((1 - at.y) / 2) * canvas.height];
    });
  };
  /** How high on the screen a figure reaches. */
  const highest = (mesh) => {
    mesh.updateWorldMatrix(true, false);
    const canvas = engine.renderer.domElement.getBoundingClientRect();
    const points = mesh.geometry.attributes.position;
    const at = mesh.position.clone();
    let top = Infinity;
    for (let i = 0; i < points.count; i += 1) {
      at.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld).project(engine.camera);
      top = Math.min(top, canvas.top + ((1 - at.y) / 2) * canvas.height);
    }
    return top;
  };
  const corners = (r) => [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]];
  /** Whether two four-cornered shapes overlap: no side of either has them wholly on its two sides. */
  const meet = (a, b) => [a, b].every((shape) => shape.every(([x, y], i) => {
    const [nx, ny] = [shape[(i + 1) % 4][1] - y, x - shape[(i + 1) % 4][0]];
    const span = (other) => other.map(([px, py]) => px * nx + py * ny);
    const [one, two] = [span(a), span(b)];
    return Math.max(...one) > Math.min(...two) && Math.max(...two) > Math.min(...one);
  }));
  const wrong = [];
  let looked = 0;
  for (const [area, village, shape] of all) {
    street.setArea(area, village ?? undefined, shape ?? undefined);
    street.next(three ? [10, 100, 1000] : null);
    step(2);
    // Over three houses the help hides no number and the buttons of the bar no roof.
    if (three) {
      const bar = Math.max(...[...document.querySelectorAll('.play-bar button')].map((node) => node.getBoundingClientRect().bottom));
      engine.scene.traverse((mesh) => {
        if (mesh.name !== 'plate' || !mesh.parent.visible || !mesh.parent.parent.visible) return;
        const plate = onScreen(mesh);
        if (seen().some((r) => meet(plate, corners(r)))) wrong.push(`${village} ${shape}: a number plate under a button or card`);
        const top = highest(mesh.parent.children[0]);
        if (top < bar) wrong.push(`${village} ${shape}: a roof ${Math.round(bar - top)}px under the bar`);
      });
    }
    for (let place = 0; place < (three ? 3 : 1); place += 1) {
      // Twice, so that both ways to say no are seen.
      for (let turn = 0; turn < 2; turn += 1) {
        street.poke(place, false);
        // At the far points of a shake and of a shrug.
        for (const t of [0.12, 0.34, 0.56]) {
          step(t - (t === 0.12 ? 0 : t === 0.34 ? 0.12 : 0.34));
          let cloud = null;
          const plates = [];
          engine.scene.traverse((mesh) => {
            if (!mesh.visible || !mesh.parent?.visible) return;
            if (mesh.geometry?.name === 'thought') cloud = mesh;
            if (mesh.name === 'plate' && mesh.parent.parent.visible) plates.push(mesh);
          });
          const at = `${village ?? area} ${shape ?? ''} house ${place} at ${t} s`;
          if (!cloud) {
            wrong.push(`${at}: no thought`);
            continue;
          }
          looked += 1;
          const bubble = onScreen(cloud);
          const [xs, ys] = [bubble.map(([x]) => x), bubble.map(([, y]) => y)];
          if (plates.some((plate) => meet(bubble, onScreen(plate)))) wrong.push(`${at}: on a number plate`);
          if (Math.min(...xs) < 0 || Math.min(...ys) < 0 || Math.max(...xs) > window.innerWidth || Math.max(...ys) > window.innerHeight) wrong.push(`${at}: off the screen`);
          const card = seen().find((r) => meet(bubble, corners(r)));
          if (card) wrong.push(`${at}: under a button or card, ${Math.round(Math.min(...ys))} against ${Math.round(card.bottom)}`);
        }
        step(2);
      }
    }
  }
  street.update = step;
  return { wrong, looked };
}, [places, numbers, under]);

// Not the smallest phone: there the help card lies over the houses, their numbers too.
for (const [name, viewport] of Object.entries({ PHONE, TABLET, SIDEWAYS })) {
  test(`${name}: the thought is whole over every house, with the help open`, async () => {
    const { page, problems } = await open(viewport, 'plus-20');
    await still(page);
    const { sum, options } = await letter(page);
    await page.click(key(`answer-${options.findIndex((n) => n !== sum.answer)}`));
    await page.waitForSelector('.play-picture:not([hidden])');
    await still(page);
    const { wrong, looked } = await look(page, PLACES, true);
    assert.deepEqual(wrong.slice(0, 8), [], `${wrong.length} of ${looked}`);
    assert.equal(looked, PLACES.length * 3 * 2 * 3);
    assert.deepEqual(problems, []);
    await page.close();
  });

  test(`${name}: the thought is whole beside the one house, with the help open, when the answer is typed`, async () => {
    const { page, problems } = await open(viewport, 'plus-20/type');
    await still(page);
    const { sum } = await letter(page);
    for (const digit of String(sum.answer + 1)) await page.keyboard.press(digit);
    await page.keyboard.press('Enter');
    await page.waitForSelector('.play-picture:not([hidden])');
    await still(page);
    // On a phone the help card lies over the one house, its plate too: there the buttons alone count.
    const { wrong, looked } = await look(page, PLACES, false, name === 'TABLET' ? 'button, .card' : 'button, .play-step');
    assert.deepEqual(wrong.slice(0, 8), [], `${wrong.length} of ${looked}`);
    assert.equal(looked, PLACES.length * 2 * 3);
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('PHONE: a house that stands above the help is still a tap away', async () => {
  const { page, problems } = await open(PHONE, 'plus-1000');
  await still(page);
  const { sum, options } = await letter(page);
  await page.click(key(`answer-${options.findIndex((n) => n !== sum.answer)}`));
  await page.waitForSelector('.play-picture:not([hidden])');
  // The view glides above the card.
  await page.waitForTimeout(900);
  const spot = await houseSpot(page, options.indexOf(sum.answer));
  assert.ok(spot, 'the right house is to be hit');
  const card = await page.locator('.play-picture').boundingBox();
  assert.ok(spot.y < card.y, 'it stands above the card');
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForFunction(() => /** @type {any} */ (window).__pip.game.now().round.at === 1);
  assert.deepEqual(problems, []);
  await page.close();
});

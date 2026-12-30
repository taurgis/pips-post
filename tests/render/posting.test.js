/** Every way of posting at every height of a slit: whole numbers, no paw in the ground, and no leap from one picture to the next. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { grounded } from 'pips-engine/fox/poses.js';
import { PAWS } from 'pips-engine/fox/sheet.js';
import { BOXES } from '../../src/render/boxes/index.js';
import { framesOf, postingSheet, POSTINGS } from '../../src/render/pip/posting.js';

const slits = [...new Set(Object.values(BOXES).map(({ slit }) => slit[0]))];
/** The lowest the middle of a paw may be, as in the engine. */
const FLOOR = 0.02;
const STEPS = 120;

for (const [how, posting] of Object.entries(POSTINGS)) {
  test(`${how}: he posts it at every height without falling apart`, () => {
    for (const slit of slits) {
      const frames = framesOf(posting, slit);
      let before = null;
      for (let i = 0; i <= STEPS; i += 1) {
        const k = i / STEPS;
        const s = grounded(postingSheet(k, { frames }));
        const where = `slit ${slit}, at ${k.toFixed(2)}`;
        for (const [name, value] of Object.entries(s)) {
          if (typeof value === 'number') assert.ok(Number.isFinite(value), `${where}: ${name}`);
        }
        for (const paw of PAWS) {
          assert.ok(s[`${paw}y`] >= FLOOR, `${where}: ${paw} is ${s[`${paw}y`].toFixed(3)} high`);
          if (!before) continue;
          const far = Math.hypot(...['x', 'y', 'z'].map((of) => s[paw + of] - before[paw + of]));
          assert.ok(far < 0.06, `${where}: ${paw} jumps ${far.toFixed(3)}`);
        }
        before = s;
      }
    }
  });
}

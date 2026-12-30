/** The drawn name and the drawing of the loading screen: one drawing, and every place shows all of it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAME_BOX } from '../../src/ui/base/brand.js';
import { BOXES, drawings, iconSvg } from '../../tools/brand/art.mjs';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('index.html holds the drawings as tools/brand/art.mjs makes them (npm run images)', () => {
  assert.ok(html.includes(drawings()));
  assert.equal(readFileSync(new URL('../../public/favicon.svg', import.meta.url), 'utf8'), iconSvg({ rounded: true }));
});

test('every screen shows the whole drawing', () => {
  assert.equal(NAME_BOX, BOXES.name);
  assert.ok(html.includes(`class="brand-name" viewBox="${BOXES.name}"`));
  assert.equal(html.split(`class="brand-pip" viewBox="${BOXES.pip}"`).length, 3);
});

/**
 * The privacy page: one text per language, and only what this game does. The engine's `privacyRules`
 * does not fit: it expects a build with crash reports, and this game has none.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LOCALE_IDS } from 'pips-engine/i18n/locale-list.js';
import MESSAGES from '../../src/ui/settings/messages.js';
import { privacyPage } from '../../tools/privacy/plugin.mjs';
import { root } from '../helpers/files.mjs';

const page = privacyPage();
const sections = page.match(/<section [\s\S]*?<\/section>/g);

test('one section and one menu link for each of the sixteen languages', () => {
  assert.equal(LOCALE_IDS.length, 16);
  assert.equal(sections.length, 16);
  for (const id of LOCALE_IDS) {
    assert.equal(page.split(`<section id="t-${id}" lang="${id}"`).length, 2, `section ${id}`);
    assert.equal(page.split(`data-lang="${id}"`).length, 2, `link ${id}`);
  }
});

test('the page is this game’s, asks not to be translated and has a way to write', () => {
  assert.match(page, /<title>Privacy · Pip’s Post<\/title>/);
  assert.doesNotMatch(page, /Penguins|<!--/);
  assert.match(page, /<html lang="en" translate="no">/);
  assert.match(page, /<meta name="google" content="notranslate"/);
  assert.match(page, /<a href="mailto:[^"]+">/);
});

test('it says nothing about crash reports, which this game does not have', () => {
  assert.doesNotMatch(page, /sentry|crash/i);
  for (const section of sections) {
    // Who, the device and the rights: no list, no fourth heading.
    assert.equal((section.match(/<h2>/g) || []).length, 3);
    assert.doesNotMatch(section, /<li>/);
  }
});

test('every language has the way back, the complaint body, the date and the name of the button that erases', () => {
  for (const section of sections) {
    const [, id] = section.match(/id="t-([\w-]+)"/);
    assert.match(section, /<a class="back" href="\.\/">/, id);
    assert.match(section, /dataprotectionauthority\.be/, id);
    assert.match(section, /\d{4}-\d{2}-\d{2}/, id);
    assert.match(section, /<h1>[^<]*<span dir="ltr">Pip’s Post<\/span><\/h1>/, id);
    assert.ok(section.includes(MESSAGES[id].reset), id);
  }
});

test('the page loads nothing from elsewhere and works without its script', () => {
  assert.doesNotMatch(page, /<(script|img|iframe)[^>]+src=|<link[^>]+href="https?:|@import|url\(/);
  assert.match(page, /\.one section \{ display: none; \}/, 'sections are only hidden once the script has run');
});

test('the README points at the page', () => {
  assert.ok(readFileSync(join(root, 'README.md'), 'utf8').includes('pips-post/privacy.html'));
});

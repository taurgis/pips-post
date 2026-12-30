/** The import rules of docs/architecture.md, section 3. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { filesIn, root } from '../helpers/files.mjs';

/** What each folder of src/ may import, besides itself. main.js and app/ may import everything. */
const SHARED = ['core/', 'i18n/', 'shared/', 'contracts.js'];
const RULES = { core: [], shared: [], i18n: ['contracts.js'], render: SHARED, audio: SHARED, platform: SHARED, ui: ['ui/base/', ...SHARED] };
/** Which packages. */
const PACKAGES = {
  i18n: ['pips-engine/i18n/'], shared: ['pips-engine/platform/', 'pips-engine/look/pace.js', 'pips-engine/ui/settings/choices.js'],
  render: ['three', 'pips-engine/'], audio: ['pips-engine/audio/'], platform: ['virtual:pwa-register', '@sentry/', 'pips-engine/platform/'], ui: ['pips-engine/ui/'],
};

const source = (file) => readFileSync(join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');
const IMPORT = /(?:\b(?:import|export)\b[^'";()=]*?\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"\n]+)['"]/g;
const importsOf = (text) => [...text.matchAll(IMPORT)].map((found) => found[1]);

function breaches(file, specifiers) {
  const path = file.replace(/^src\//, '');
  const [first, second] = path.split('/');
  if (path === 'main.js' || first === 'app') return [];
  if (second === undefined) return specifiers;
  // A feature in ui/ is a part of its own: ui/play does not know ui/home.
  const own = first === 'ui' ? `ui/${second}/` : `${first}/`;
  return specifiers.filter((specifier) => {
    if (!specifier.startsWith('.')) return !(PACKAGES[first] ?? []).some((name) => specifier.startsWith(name));
    const target = posix.join(posix.dirname(path), specifier);
    return ![own, ...(RULES[first] ?? [])].some((allowed) => target.startsWith(allowed));
  });
}

test('every file in src/ keeps to the import rules', () => {
  assert.deepEqual(filesIn('src', ['.js']).flatMap((file) => breaches(file, importsOf(source(file))).map((what) => `${file} imports ${what}`)), []);
});

test('the check itself notices a breach', () => {
  assert.deepEqual(breaches('src/core/round.js', ['three', '../i18n/index.js', './steps.js']), ['three', '../i18n/index.js']);
  assert.deepEqual(breaches('src/ui/play/index.js', ['../home/index.js', '../base/dom.js']), ['../home/index.js']);
  assert.deepEqual(breaches('src/render/scene/row.js', ['../../audio/index.js', 'three']), ['../../audio/index.js']);
});

test('core/ and shared/ use no page and no chance of their own', () => {
  const wrong = ['src/core', 'src/shared'].flatMap((folder) => filesIn(folder, ['.js']))
    .filter((file) => /\b(document|window|navigator|localStorage)\s*[.[]|Math\.random/.test(source(file)));
  assert.deepEqual(wrong, []);
});

test('only the store touches browser storage, and nobody clears it', () => {
  const files = filesIn('src', ['.js']);
  // The engine's store reads and writes it, and only platform/store.js takes that in.
  assert.deepEqual(files.filter((file) => /localStorage/.test(source(file))), []);
  assert.deepEqual(files.filter((file) => importsOf(source(file)).includes('pips-engine/platform/store.js')), ['src/platform/store.js']);
  assert.deepEqual(files.filter((file) => /torage\??\.(clear|removeItem)\s*\(/.test(source(file))), []);
});

test('no text names a school year or a class', () => {
  const words = /leerjaar|\bklas\b|school year|\bgrade\b|\byear [1-6]\b|first[- ]grade/i;
  const wrong = [...filesIn('src', ['.js']), 'index.html', 'vite.config.js'].filter((file) => words.test(source(file)));
  assert.deepEqual(wrong, []);
});

test('the page may not be translated by the browser', () => {
  const page = readFileSync(join(root, 'index.html'), 'utf8');
  assert.match(page, /<html[^>]* translate="no"/);
  assert.match(page, /<meta name="google" content="notranslate"/);
});

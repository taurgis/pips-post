/** @file The import rules of docs/architecture.md section 3, from pips-engine, and what only this game asks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { importRules, importsOf } from 'pips-engine/testing/code-rules.js';
import { filesIn, repo, root } from '../helpers/files.mjs';

/** What each part of src/ may import, besides itself. main.js and app/ may import everything. */
const SHARED = ['core/', 'i18n/', 'shared/', 'contracts.js'];

importRules({
  repo,
  table: {
    rules: {
      core: [], shared: [], i18n: ['contracts.js'], render: SHARED, audio: SHARED, platform: SHARED,
      ui: ['ui/base/', ...SHARED],
    },
    packages: {
      i18n: ['pips-engine/i18n/'],
      shared: ['pips-engine/look/pace.js', 'pips-engine/platform/', 'pips-engine/ui/settings/choices.js'],
      audio: ['pips-engine/audio/'],
      render: ['three', 'pips-engine/'],
      platform: ['pips-engine/platform/', 'virtual:pwa-register'],
      ui: ['pips-engine/ui/'],
    },
  },
  examples: [
    ['src/core/round.js', ['three', '../i18n/index.js', './steps.js'], ['three', '../i18n/index.js']],
    ['src/render/scene/row.js', ['../../audio/index.js', 'three'], ['../../audio/index.js']],
  ],
  pure: ['core', 'shared'],
  features: { home: 'home', play: 'play', choose: 'choose', prompts: 'prompt', settings: 'settings' },
});

const source = (file) => readFileSync(join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');

test('only platform/store.js takes the engine\'s store, and nothing takes a key out', () => {
  const files = filesIn('src', ['.js']);
  assert.deepEqual(files.filter((file) => importsOf(source(file)).includes('pips-engine/platform/store.js')), ['src/platform/store.js']);
  assert.deepEqual(files.filter((file) => /torage\??\.removeItem\s*\(/.test(source(file))), []);
});

test('no text names a school year or a class', () => {
  const words = /leerjaar|\bklas\b|school year|\bgrade\b|\byear [1-6]\b|first[- ]grade/i;
  const wrong = [...filesIn('src', ['.js']), 'index.html', 'vite.config.js'].filter((file) => words.test(source(file)));
  assert.deepEqual(wrong, []);
});

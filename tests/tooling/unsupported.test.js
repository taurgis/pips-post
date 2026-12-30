/** @file The "your browser needs an update" text speaks every language of the game. */
import { unsupportedScript } from 'pips-engine/page/plugin.mjs';
import { unsupportedRules } from 'pips-engine/testing/page-rules.js';

unsupportedRules({ script: () => unsupportedScript('Post') });

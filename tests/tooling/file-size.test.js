/** @file No file is longer than 400 lines. */
import { fileSizeRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

fileSizeRules({ repo });

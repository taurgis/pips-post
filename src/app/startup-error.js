/** @file What a child and a grown-up see when the game cannot start (pips-engine), with Pip. */

import { showStartupError as show } from 'pips-engine/app/startup-error.js';
import { showNotice } from '../ui/base/notice.js';

/** @param {unknown} error */
export const showStartupError = (error) => show(error, 'Pip’s Post', showNotice);

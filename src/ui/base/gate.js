/** @file The dialog with the sum, from pips-engine. */

import 'pips-engine/ui/base/register.js';
import 'pips-engine/ui/base/gate.css';
import { hardChallenge, setChallenge } from 'pips-engine/ui/base/parental-gate.js';
export * from 'pips-engine/ui/base/gate.js';

// This game teaches the sums that the engine asks a grown-up.
setChallenge(hardChallenge);

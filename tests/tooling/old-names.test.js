/** @file Nothing of Pip's Penguins, from which code was copied, is left in what is shipped. */
import { oldNameRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

const OLD = /penguin|pinguin|\bfloe|ijsschots|iceberg|ijsberg|fish hat|viswinkel/i;

oldNameRules({
  repo,
  old: (line) => OLD.test(line),
  credit: /Pip[’']s Penguins|pips-penguins/,
  found: ['const floe = 1;', '.penguin { color: red }'],
  clean: ['/* the wave under a finger */', 'const notice = "ice";'],
});

/** Nothing newer than Safari/iOS 15, in the sources and in dist/. Run after a build: npm run lint:compat */
import * as acorn from 'acorn';
import { compatCli } from 'pips-engine/check/compat.mjs';

compatCli({ root: new URL('..', import.meta.url), acorn });

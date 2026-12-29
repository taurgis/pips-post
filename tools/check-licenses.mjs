/** Licences of everything in package-lock.json, and the notices for what is bundled. Run: npm run lint:licenses */
import { licenseCli } from 'pips-engine/check/licenses.mjs';

licenseCli({ root: new URL('..', import.meta.url) });

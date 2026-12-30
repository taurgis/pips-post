/** The privacy page in a real browser (pips-engine's test kit). */
import { privacyTests } from 'pips-engine/testing/browser/privacy.mjs';
import { serveGame } from './game.mjs';

const open = serveGame();
const ready = (page) => page.waitForFunction(() => /** @type {any} */ (window).__pip);

privacyTests({ get url() { return open.url; }, ready }, {
  name: 'Pip’s Post',
  async device(viewport) {
    const { page, problems } = await open(viewport);
    return { context: page.context(), page, problems };
  },
});

/**
 * The privacy page, `privacy.html`, put together from the files in this folder by
 * pips-engine (tools/check/privacy.mjs, which says what the marks mean). The
 * texts and who is responsible stay here. This game has no crash reports, so the
 * page has no marks for them and the build gets no Sentry address.
 */
import { privacyPageIn } from 'pips-engine/check/privacy.mjs';

const HERE = new URL('./', import.meta.url);
const FILE = 'privacy.html';

export const privacyPage = () => privacyPageIn(HERE);

/**
 * Writes the page into the build, and serves it while developing. Not the engine's
 * `privacyPlugin`: that one would put a Sentry address from the surroundings in.
 */
export const privacy = () => ({
  name: 'pip-privacy-page',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (!new URL(request.url, 'http://localhost').pathname.endsWith(`/${FILE}`)) return next();
      response.setHeader('content-type', 'text/html; charset=utf-8');
      response.end(privacyPage());
    });
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: FILE, source: privacyPage() });
  },
});

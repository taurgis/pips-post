# T14 Offline, updates and installing

**Goal.** After one visit the game works without a connection. A new version waits until nobody is in a round, and says so with the bar of the series.
**Needs.** T11.
**Read first.** `../pips-engine/docs/how-to.md`, section "A game takes the update bar". `vite.config.js` (the worker is made already, but nothing registers it).

## Files
| File | What |
| --- | --- |
| `src/platform/pwa.js`, `pwa-core.js`, `install.js` | copy from Penguins, unchanged |
| `tests/platform/pwa.test.js`, `install.test.js` | copy from Penguins, unchanged. They pass as they are |
| `src/contracts.js` | add `/** @typedef {'prompt'|'ios'|'browser'|'installed'} InstallWay how the game can be put on the device */` |
| `src/ui/base/index.css` | add `@import 'pips-engine/ui/update/update.css';` |
| `src/ui/home/index.js`, `src/app/menus.js`, `src/main.js` | change |
| `tests/e2e/offline.e2e.mjs` | new |

## Steps
1. `createInstall()` is the first thing that `start()` does: the browser makes its offer early and only once.
2. At the end of `start()`:
   ```js
   registerPwa({ canApply: () => !inARound() && !isDialogOpen(), onUpdateReady: () => home.updateReady() })
     .then((registered) => { pwa = registered; })
     .catch((error) => console.warn('No offline support this time', error));
   ```
3. On the start screen, when a new version waits: `node.append(updateBanner({ onUpdate: () => pwa.applyUpdate() }))`, with `updateBanner` of `pips-engine/ui/update/index.js`. It is not shown in a round.
4. The four callbacks for installing in `src/app/menus.js` now come from `createInstall()`: `way`, `offlineReady`, `ask`, `onChange`.
5. In `vite.config.js` take away the comment that names this task. Leave `injectRegister: null` and `registerType: 'prompt'`.

## Tests
- Browser: open the built game, wait until `navigator.serviceWorker.ready`, then `context.setOffline(true)`, reload, and play one sum.
- The update bar at 320x568, 375x667, 768x1024 and 1024x768 lies over no button. (Show it by calling `home.updateReady()` through the test hook.)

## Do not
- Never reload by yourself during a round or while a dialog is open.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] After publishing twice, the bar showed itself in a browser that had the old version. When you could not try that, the report says so.

**Commit message:** `T14: offline, updates and installing`

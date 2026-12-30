# T13 The privacy page

**Goal.** A page `privacy.html` that a parent can read, linked from the grown-ups corner.
**Needs.** T11.
**Ask the owner first, and wait:** "May the privacy page name the same person and address as in Pip's Penguins?" Write no name or address before the answer is yes.

## Steps
1. Copy `tools/privacy/` from Penguins: `page.html`, `west.html`, `middle.html`, `asia.html`. `plugin.mjs` is a few lines around `pips-engine/check/privacy.mjs` there; here it needs no address for crash reports.
2. In all files: `Pip’s Penguins` becomes `Pip’s Post`. Then read every sentence, in every language you can, for things that are not in this game (levels, animals, treasures, an island). What is stored here: the step of last time, how it was answered, sums to ask again, stamps, how many rounds were done, the settings, and the play time of today.
3. This game has no crash reports. Keep only what stands between `<!--nocrash-->` marks, take the `crash`, `us` and `eu` blocks out, and hand no `dsn` to the plugin.
4. `vite.config.js`: `import { privacy } from './tools/privacy/plugin.mjs';` and `privacy()` in `plugins`, before `VitePWA`. In `workbox.navigateFallbackDenylist`: `[/privacy\.html$/]`.
5. In `src/app/menus.js`: `privacyPage: () => './privacy.html'`, for the settings and for the prompts.
6. A test, with `privacyRules` of `pips-engine/testing/privacy-rules.js` and `privacyTests` of `testing/browser/privacy.mjs` where they fit a game without crash reports: the built page names `Pip’s Post`, nowhere `Penguins`, has a section for each of the sixteen languages, has `translate="no"`, and mentions neither Sentry nor crash reports.

## Do not
- Do not put the name or the address of a person in any other file, comment, commit message or report.

## Done when
- [ ] The owner said yes, and has seen the page.
- [ ] `npm run verify` is green, and the link in the corner opens the page.

**Commit message:** `T13: the privacy page`

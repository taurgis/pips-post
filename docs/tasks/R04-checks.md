# R04 The checks that the other games have

**Goal.** What went wrong in T01 to T14 would now be caught by a machine: the same tests, the same browsers, a guarded budget, and documents that are true.
**Needs.** R03. It has `tests/tooling/`, `tests/e2e/game.mjs`, `tools/`, `package.json` and the workflow to itself.
**Read first.** pips-engine `docs/how-to.md`: "A game takes the test kit", "A game looks at its screens", "A game takes the shared workflow". In Penguins: `tests/tooling/`, `tools/screens.mjs`, `.github/workflows/deploy.yml`.

## Steps
1. **Rules of the code** from `pips-engine/testing/code-rules.js` and `page-rules.js`, each a few lines: `importRules`, `fileSizeRules` (these two replace the ones of our own), `moduleRules` with the interfaces of `docs/architecture.md`, `buttonSizeRules`, `oldNameRules`, `translationRules`, `unsupportedRules`. `platform/` may import `pips-engine/platform/` and `virtual:pwa-register`, as in the other games, so `src/app/pwa.js` goes to `src/platform/`.
2. **The browser kit** of `pips-engine/testing/browser/`: `serveGame`, `updateTests`, `workerTests`, `refusedTests`, `programsTests`, and the fingers. The update test shows what T14 could not try: an old version online, a new one published, the bar comes, a tap, the new one is there and the save too. A test of the engine that cannot work with a game without levels gets a note in the report: that is a change for the engine.
3. **Screens:** `axe-core` as a development dependency, `tools/screens.mjs` with the start screen, Choose, the settings, a round, a mistake and the end card, and `"screens"` in `package.json`. In Chromium and in WebKit.
4. **The budget**, `tests/e2e/budget.e2e.mjs`: step 2 of T19. Today at 1024x768: 39 calls and 34,700 triangles at rest, about 53 and 42,000 while the street slides, and 34 and 29,000 on Battery saver.
5. **The workflow.** The shared `game.yml` publishes only from `main`, so it comes with T26. Until then: a job for the screens in both browsers, the browser tests in parts side by side, and the step "Is a newer version already live?" of the shared workflow, so that an older run never publishes over a newer one.
6. **Weak tests.** Look for every test that reaches a state through the hook where a child or a grown-up would tap, and for every `setTimeout` in place of a condition. Mend them or write in the report why not.

## Done when
- [ ] Each rule was given something that it must refuse, and refused it.
- [ ] No check is weaker: the report counts the tests before and after.
- [ ] `npm run verify`, `npm run e2e`, `npm run screens` and `npm run screens -- webkit` are green, here or on GitHub.
- [ ] `START-HERE.md`, `AGENTS.md`, `docs/plan.md` and `docs/architecture.md` say what is there.

**Commit messages:** `R04: the rules of the code from the engine`, `R04: the browser kit`, `R04: every screen in WebKit too`

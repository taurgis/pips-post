# T19 Smooth on an old iPad

**Goal.** No hitch at the first sum, and a test that keeps the picture light.
**Needs.** T18.
**Read first.** `docs/architecture.md` section 6. `../pips-engine/src/look/warm.js`. In Penguins: `src/app/level-stage.js`, the part with `createWarmUp`.

## Steps
1. **Make it ready ahead.** While the start screen is open: `engine.compile()`, then `engine.warm(part)` for each part that a round shows later (both rows, the letter, Pip), as steps of `createWarmUp`. It stops when Play is tapped.
2. **A test of the budget**, `tests/e2e/budget.e2e.mjs`, begun in R04. Here it covers everything: for the three qualities and the three areas, at 1024x768, at rest, during the slide and halfway the walk, read `engine.renderer.info.render.calls` and `.triangles` through the test hook. Compare with the table of section 6. When it is over: make the picture lighter. **Do not raise the budget without asking the owner.** Ways to get lighter, in this order: the box and the house in one shape; the flag only as its own mesh; the lines round far things off; fewer sides on round shapes.
3. **No new programs in play:** `engine.renderer.info.programs.length` is the same after a whole round as at its start.
4. **No long steps:** play a round with Chromium's `Emulation.setCPUThrottlingRate` at 6, and collect `PerformanceObserver` entries of type `longtask`. None over 150 ms at that rate, apart from the first second. The machine draws without a graphics chip, so set `street.bring` and the drawing apart when you look for the cause.
5. **Nothing moves, nothing is drawn:** at rest at most 30 pictures a second (Pip breathes). With calm motion fewer still.
6. The first download is at most 1.5 MB compressed: add up the `.gz` sizes of `dist/` without icons.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] The report gives the measured calls and triangles in a table, and says that they are not frames per second and that nobody measured a real iPad, if that is so.

**Commit message:** `T19: ready before the first sum, and a test of the budget`

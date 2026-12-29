# T06 A browser test of every step

**Goal.** All eighteen steps are played in a real browser, both ways, with a mistake, to the end card.
**Needs.** T04.
**Read first.** `tests/e2e/game.mjs`, `tests/e2e/layout.e2e.mjs` (it shows how to skip Pip's walk).

## Steps
1. New file `tests/e2e/steps.e2e.mjs`. For each step of `src/core/steps.js` and both ways, at 375x667:
   - open the page once for all steps of one way, and start each step with `page.evaluate((h) => { location.hash = h; }, ...)`;
   - replace `street.bring` by one that is done at once, so that the test takes seconds;
   - give one wrong answer, then check that the picture is there (`.play-picture` visible, its `svg` higher than 40 px) and that the tip is not empty and holds no `{`;
   - give a second wrong answer, then check that the tip holds the right number;
   - play on to the end card with real taps on the buttons, 9 letters;
   - after every sum: `.play-line` is on one line (its height is less than 1.6 times its font size) and inside the screen.
2. Collect what went wrong in a list and compare that with `[]` at the end, so that one run shows all mistakes.
3. The whole file takes less than 90 seconds. Split it in two files when it does not: files run beside each other.
4. If a test finds a real mistake in the game: fix the game, not the test.

## Done when
- [ ] `npm run e2e` is green, and `problems` (console errors, requests to other servers) is empty.

**Commit message:** `T06: a browser test of every step`

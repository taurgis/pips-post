# T26 Release

**Goal.** The game is finished and goes from `develop` to `main`. From then on every change goes through a pull request.
**Needs.** All tasks before it. T10 and T13 are done. **The owner says that it may go.**

## Steps
1. Go through "Rules that are never negotiable" in `AGENTS.md`, one by one. Write for each how you checked it.
2. All checks: `npm run verify`, `npm run e2e`, `npm run screens` in Chromium and in WebKit.
3. Look for what is left over: `grep -rn "T[0-9][0-9]\b\|TODO\|Penguins\|penguin" src tests tools index.html vite.config.js`. Nothing may come out that is not meant.
4. Correct every document: `docs/architecture.md` against what is there, `docs/design.md` section 10, `README.md`.
5. Ask the owner to play it on an old iPad and on a phone, in Safari, with and without a connection. Wait for the answer.
6. In one commit on `develop`: `.github/workflows/deploy.yml` calls the shared workflow of pips-engine, as Penguins does (`../pips-engine/docs/how-to.md`, "A game takes the shared workflow"), for `main` and with `pull_request:`; in `AGENTS.md` the section "Which branch" says that everything goes to `main` through a pull request.
7. There is no `main` yet. When the run on `develop` is green and the owner said yes: push it as `main` (`git push origin develop:main`), and ask the owner to make `main` the default branch and to set the `github-pages` environment to it (Settings, Environments).
8. Look at the run on `main` and at the published game.

## Done when
- [ ] The game is online from `main`, and the owner knows it.
- [ ] The report names what nobody has checked.

**Commit message:** `T26: the game is finished`

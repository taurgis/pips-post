# T10 A harder question before the grown-ups corner

**Goal.** The sum that keeps children out of the grown-ups corner is one that this game does not teach.
**Needs.** Nothing of this repository. **This task changes another repository: `taurgis/pips-engine`.**

## Why
The corner of the engine asks 6 to 9 times 6 to 9, or a plus sum up to 116, in words. That is what a child learns here in the City. So this game asks, for example, "seventeen times eight" instead.

## Steps
1. Ask the owner: "May I open a pull request in pips-engine for the harder question?" Add `docs/tasks/T10-gate.diff`. **If the answer is no, or you cannot push there: give the diff to the owner, write that in your report, and go on with T11.** T26 may not be done before this is solved.
2. In your copy of pips-engine: a new branch from `origin/main`. Read its `AGENTS.md`. Then:
   ```bash
   git apply --3way <path>/docs/tasks/T10-gate.diff
   npm ci
   npm run types      # types/ is kept in git there
   npm run verify
   ```
   The diff was made for an older version of the engine: read it against `origin/main` before you use it. **It misses one thing:** `answerGate` in `testing/browser/gate.mjs` knows only the sums of now, so the browser tests of this game could no longer open the corner. Let it know the hard ones too (13 to 29 times 6 to 9), with a test.
   The diff adds `hardChallenge`, `setChallenge` and `nextChallenge` to `src/ui/base/parental-gate.js`, uses the last one in `gate.js`, and adds a test. For every other game nothing changes.
3. Raise the version and write a line in `CHANGELOG.md`, as "A new version" in its `docs/how-to.md` says. Open the pull request to `main`. The owner decides who merges it.
4. After the merge: take the **full commit** (40 signs) of `main` there and put it in this game's `package.json` behind `pips-engine#`. Run `npm install`, then `npm run verify`.
5. In this game's `src/main.js`, near the top of `start()`:
   ```js
   import { hardChallenge, setChallenge } from 'pips-engine/ui/base/parental-gate.js';
   // This game teaches the sums that the engine asks a grown-up.
   setChallenge(hardChallenge);
   ```

## Do not
- Do not write the name of this game in the engine. It knows no games.
- Do not copy the engine's gate into this game.
- Never push to `main` of the engine.

## Done when
- [ ] The pull request is merged and this game pins the new commit, **or** the report says that it waits for the owner.
- [ ] `npm run verify` is green here.

**Commit message (engine):** `gate: a game may ask a harder question`. **Here:** `T10: a harder question before the grown-ups corner`

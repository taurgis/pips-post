# T01 Start the project

**Goal.** The project runs on your machine, and you can push to it.
**Needs.** Nothing.

## Already answered
- The repository is `taurgis/pips-post`. It is public, and the address will be `/pips-post/`.
- `docs/`, `AGENTS.md`, `CLAUDE.md` and `START-HERE.md` are part of it.
- GitHub Pages was not on when the project was put here. Ask the owner to turn it on (Settings, Pages, Source: GitHub Actions) and go on: only T07 needs it.

## Steps
1. Get the repository. It **is** the project: work in it, do not build a new one.
   ```bash
   git clone https://github.com/taurgis/pips-post
   cd pips-post && git checkout develop
   ```
2. Install and check, in that folder:
   ```bash
   node --version        # must print v22 or higher
   npm ci
   npm run verify        # must end with "LICENSE CHECK OK"
   npx playwright install chromium
   npm run e2e           # must end with "# fail 0"
   ```
   `npm ci` gets `pips-engine` from GitHub, so git has to be installed and there has to be a connection.
3. Look at it: `npm run dev`, then open the address it prints with `#plus-20` behind it, and with `#times-5/type`. Play one round of each. Tap a wrong answer once.
4. Put the game to copy from beside this repository. It is for reading and copying only. **Never change it and never push to it.**
   ```bash
   git clone https://github.com/taurgis/pips-penguins ../pips-penguins
   git -C ../pips-penguins checkout 05f6a7b062d929ef2c05592ddfd53f766ac1648a
   git clone https://github.com/taurgis/pips-engine ../pips-engine
   git -C ../pips-engine checkout 0dbbe9c12c3a856a28b8ef6fd244d6acc79c1ef8
   ```
   Tasks that say "copy from Penguins" mean `../pips-penguins`.
5. Write `docs/progress/T01.md` and push it to `develop`.

## Do not
- Do not run `npm audit fix` or `npm update`, also when npm proposes it, and do not change versions in `package.json`.
- Do not commit `node_modules/`, `dist/` or `pictures.html`.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green on your machine.
- [ ] The report is on `develop`.
- [ ] On GitHub the run "Checks and deploy" is green.

**Commit message:** `T01: the project runs`

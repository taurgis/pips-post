# Working on Pip's Post

An arithmetic app for children of about 6 to 9. Read [`START-HERE.md`](START-HERE.md) first. Work goes by the tasks of [`docs/plan.md`](docs/plan.md): one at a time, each with its own file in `docs/tasks/`. Read this file, then that task, then what the task names. These rules hold for every agent and every model.

## The engine
Much of the code comes from [pips-engine](https://github.com/taurgis/pips-engine), which the Pip games share; `package.json` pins the commit (version 0.50.0; moved for the page "How it is going", for the engine's mending of 0.46.1 and 0.47.0, for the fox's knees and elbows, and in 0.50.0 for the richer light). The skill `using-pips-engine` (in `.agents/skills/`, and in `.claude/skills/` for Claude Code) says what comes from it and where a change belongs: read it before you touch anything that imports from `pips-engine`. Look in `node_modules/pips-engine/` for what this game has. **When the engine has it, take it:** never write or copy it here. Never edit `node_modules/`, and move the pin only when a task says so.

The skill is installed from the engine with [forward-nexus](https://www.npmjs.com/package/forward-nexus): do not edit it here. `npx forward-nexus@3 update -y` takes the newest text.

## The game in four lines
- A sum stands on the screen. The answer is a house number. Pip brings the letter there.
- The child taps one of three answers, or types it.
- After a mistake there is a picture to count and a tip. The sum comes back at the end of the round.
- Eight letters make a round. Thirty-one steps, from 3 + 4 to 840 − 260 and 17 : 5.

## Rules that are never negotiable
1. No ads, tracking, accounts, purchases, or runtime requests to other servers. This game has no crash reports either.
2. No timers, lives, streaks, "come back tomorrow", or anything that punishes trying. No clock is shown, and speed is never measured for the child. A lasting reward comes only for a real achievement, never for every round.
3. **It stays simple.** The sum is the largest thing on the screen. The owner turned down three puzzle ideas because they went too far: this is plain practice, made pleasant. When in doubt, leave it out.
4. Colour is never the only signal. Right, wrong, what is taken away and what is left over are also readable from shape.
5. Runs on Safari/iOS 15 and an iPad Air 2. See the budgets in `docs/architecture.md`.
6. **No school years on screen, in any language.** Countries count them differently. The areas are Village, Town and City, with "up to 20", "up to 100", "up to 1000".
7. Pip moves like a real fox, never like a statue that slides, and with a calm version.
8. `src/core/` and `src/shared/` import no DOM, no Three.js and no `Math.random()`.
9. Only `src/platform/store.js` touches `localStorage`. Never call `localStorage.clear()`: the other Pip games live on the same origin.
10. Every text on screen is a message key, in all sixteen languages. No loose strings. Every page says `translate="no"` and has `<meta name="google" content="notranslate">`.
11. Never tell parents or schools that this replaces lessons, follows an official curriculum, or is approved by anyone.

## This repository is public
- No names or addresses of people, no links to conversations, projects or private files, in code, documents, commits or comments. The only names are the author in `LICENSE`, the attribution lines of a commit, and the person responsible on the privacy page. That one is the owner's own choice: take over what stands in `tools/privacy/page.html` of Pip's Penguins only when the owner says so, and put it nowhere else.
- A commit message ends with its `Co-Authored-By:` line and nothing after it. No link to a session, also when your tools propose one. Look at `git log -1` before you push.
- No doubts about names or brands. Put such a question to the owner.
- No recordings, downloaded models or pictures of others.
- If the game uses tunes that came from AI-made tracks, as the other games do, README and `THIRD_PARTY_NOTICES.txt` say so.

## How we work
- `src/contracts.js` leads. If the contract is wrong, change it in a small commit of its own, before the code that uses it.
- Each feature keeps its own CSS file and its own messages file. There is no shared stylesheet to append to.
- Keep files under 400 lines. Split by responsibility before you pass that.
- What two games could share belongs in pips-engine, by a pull request there. The engine never names a game.
- Name the files in `git add`; do not use `git add -A`.
- Start commit messages with what they are about: `sums: ...`, `T03: ...`.

## Style of the code
- Plain ES modules with JSDoc types. No TypeScript files, no framework, no new packages.
- A comment says why, in one or two short sentences. A file starts with `/** @file ... */`.
- Look at the file beside yours and write it the same way: names, spaces, order.
- `el(tag, props, children)` of `ui/base/dom.js` makes the page. Never put a text that did not come from this code in `innerHTML`.
- Buttons have a `data-key`; browser tests find them by it, never by their text.

## Which branch
- **Until the game is finished: push to `develop`, no pull requests.** Small pushes, each leaving the game working. Rebase on the newest `origin/develop` first, and run `npm run verify`.
- When it is finished (task T26), everything goes to `main`, and from then on every change goes through a pull request to `main`. T26 changes this section, the workflow and the `github-pages` environment along with it.
- There is no `main` yet: task T26 makes it.
- Never force-push `develop` or `main`, and never rewrite a commit that is on them.

## The report of a task: `docs/progress/T00.md`
As `docs/plan.md` shows it. Short and honest: what you did not check is as useful as what you did.

## Before you call a change done
- `npm run verify` is green. Never skip, weaken or delete a test to get there.
- If you changed a screen, the street, `main.js` or `app/`, `npm run e2e` is green too, and `npm run screens`.
- Look at it in the real game (`npm run dev`), at 320x568, 375x667, 667x375 and 1024x768. Show pictures in your conversation, not in the repository.
- State what you did not check. A phone-sized browser is not a phone, draw calls are not frames per second, and a simulated child is not a child.
- Update the document your change makes wrong, in the same push.

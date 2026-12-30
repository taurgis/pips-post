# Plan: twenty-six small tasks, four repairs and a wish

The app plays already (see [`START-HERE.md`](../START-HERE.md)). These tasks make a finished game of it. Each task has a file of its own in [`tasks/`](tasks/) that says what to read, which files to touch, what to do step by step, what not to do, and how to see that it is done. **You need only that one file and what it tells you to read.**

## How to work
1. **One task at a time, in the order of the table.** Do not begin the next one before every box under "Done when" is ticked, or your report says why one is not. A task that is skipped gets a report too, with the reason.
2. Read the task file whole before you change anything.
3. Do what it says and nothing more. No extra features, no renaming, no "improvements" beside it. When you see something else that is wrong, write it in your report.
4. Small steps: after every step run `npm run lint && npm run typecheck && npm test` (about ten seconds).
5. When something fails, read the **first** error, fix its cause, and run it again. Never delete, skip or weaken a test, and never add a `@ts-ignore` or a lint exception to get past it.
6. When you copy from another repository: copy the file, take out what this game does not use, and run `npm run deadcode`.
7. Look at every screen you changed, with your own eyes: `PIP_SHOTS=/tmp/shots npm run e2e` writes pictures (make the folder first), or take one with Playwright. Look at 320x568, 375x667, 667x375 and 1024x768.
8. Write the report and push (`AGENTS.md`, "Which branch").

## Stop and ask the owner when
- a task says "ask the owner";
- a rule of `AGENTS.md` and a task contradict each other;
- the same check still fails after three different tries. Then say what you tried and what the first error is;
- you would need a new package, a new budget, or a change in pips-engine that no task names.

While you wait, go on with a task that does not need the answer.

## The tasks

| Task | What it gives | Needs | Owner? |
| --- | --- | --- | --- |
| [T01](tasks/T01-start.md) | The project runs on your machine | | turns Pages on |
| [T02](tasks/T02-touch.md) | Every touch is answered | T01 | |
| [T03](tasks/T03-choose.md) | The screen to choose a step | T02 | |
| [T04](tasks/T04-home.md) | The start screen | T03 | |
| [T05](tasks/T05-keyboard.md) | Keyboard and screen reader | T04 | |
| [T06](tasks/T06-all-steps.md) | A browser test of every step | T04 | |
| [T07](tasks/T07-online.md) | **Online, a child can try it** | T05, T06 | sees it |
| [T08](tasks/T08-save.md) | The save, complete | T04 | |
| [T09](tasks/T09-apply-settings.md) | The settings do what they say | T08 | |
| [T10](tasks/T10-gate.md) | A harder question before the grown-ups corner | another repository | says yes or no |
| [T11](tasks/T11-settings.md) | Settings and the grown-ups corner | T09 | |
| [T12](tasks/T12-breaks.md) | Play time and breaks | T11 | |
| [T13](tasks/T13-privacy.md) | The privacy page | R02 | said yes, sees it |
| [T14](tasks/T14-offline.md) | Offline, updates, installing | T11 | |
| [R01](tasks/R01-play.md) | Leaving, choosing and stopping during a round | T14 | |
| [R02](tasks/R02-save.md) | The save, two tabs and the menus from the engine | R01 | |
| [R03](tasks/R03-screens.md) | The screens at the level of the series | R02 | sees it |
| [R04](tasks/R04-checks.md) | The checks that the other games have | R03 | |
| [T15](tasks/T15-read-aloud.md) | Reading aloud | R03 | |
| [T16](tasks/T16-solid.md) | Back, zoom, a lost picture, an error at the start | R02 | |
| [M01](tasks/M01-mix.md) | Several kinds of sums in one round | R04, not beside L01 | said yes |
| [L01](tasks/L01-steps.md) | The steps that school has and the game had not | R04, not beside M01 | said yes |
| [L02](tasks/L02-open-place.md) | The empty place somewhere else: `7 + ? = 10` | L01 | said yes |
| [T17](tasks/T17-town.md) | The street of the Town | T03 | sees it first |
| [T18](tasks/T18-city.md) | The street of the City | T17 | sees it first |
| [T19](tasks/T19-speed.md) | Smooth on an old iPad | T18 | |
| [T20](tasks/T20-name.md) | The name and the icon | T07 | chooses |
| [T21](tasks/T21-sound.md) | The sound, by ear | T07 | listens |
| [T22](tasks/T22-languages-west.md) | German, French, Spanish, Portuguese, Italian, Indonesian | T16 | texts final? |
| [T23](tasks/T23-languages-middle.md) | Polish, Turkish, Russian, Arabic | T22 | |
| [T24](tasks/T24-languages-asia.md) | Hindi, Chinese, Japanese, Korean | T23 | |
| [T25](tasks/T25-child-test.md) | What the child test shows | the owner's notes | tests |
| [T27](tasks/T27-villages.md) | Many villages | T18 | sees it first |
| [T28](tasks/T28-letter-boxes.md) | Many letter boxes, many ways to post | T19, T27 | sees it first |
| [T26](tasks/T26-release.md) | Release to `main` | all | says that it may go |

## What is done
T01 to T09, T11, T12 and T14 are done. **T10 and T13 were passed over by the first round:** T10 is done now, T13 is built and waits for the owner to look. A check of the finished tasks on 2026-12-30 found faults that their own tests did not see; R01 to R04 mend them; they are all done. T15 to T20, T27 and T28 are done; the owner chose the name and the icon (T20). M01, a wish of the owner, is done: mixing several kinds in one round. L01 and L02 are done too: the steps and sums that came from a comparison with what Belgian schools teach ([`research/belgium.md`](research/belgium.md)). T15 reads their sums aloud and T22 translates their texts along.

Two agents can work side by side when their tasks touch other files. `src/main.js`, `src/contracts.js` and `src/app/` have one owner at a time.

## The report of a task: `docs/progress/T00.md`
```md
# T00 Name of the task
Status: done            (or: not done, because ...)

## Done when
- [x] each line of the task, and how I checked it

## Not checked
- what I did not try, such as a real iPad, Safari, a child

## Seen beside it
- what else is wrong or could be better, not done
```

## Commands
| Command | What it does | Green when |
| --- | --- | --- |
| `npm run dev` | the game, for looking at it. `#times-5` behind the address starts a step, `#times-5/type` with typing | |
| `npm run lint` | mistakes and style | it prints no `warning` and no `error` |
| `npm run typecheck` | types in the comments, only in files that use `src/contracts.js` | `TYPE CHECK OK` |
| `npm test` | tests without a browser | `# fail 0` |
| `npm run deadcode` | files and exports that nobody uses | `No issues found` |
| `npm run e2e` | builds, then plays in a browser | `# fail 0` |
| `npm run screens` | builds, then looks at every screen on a phone and a tablet (`-- webkit` for Safari's engine) | `SCREENS OK` |
| `npm run verify` | all of the above but `e2e`, and the build, the check for iOS 15 and the licences | the last line is `LICENSE CHECK OK` |
| `npm run pictures` | writes `pictures.html` with a counting picture of every step (`-- nl` for Dutch) | |

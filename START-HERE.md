# Pip's Post: start here

You are going to finish a small arithmetic app for children of about 6 to 9. A sum stands on the screen, the answer is a house number, and Pip the fox brings the letter there. It belongs to a series of finished games with the same fox, look and rules.

**You need no earlier conversation.** Everything that was decided is in this repository.

![The game as it is now](docs/pictures/game.jpg)

## This repository is the project
It runs, it is tested, and a whole round of every step can be played. Work in it, on the branch `develop`. Do not start a new project beside it.

```bash
npm ci                # Node 22 or higher, git and a connection
npm run dev           # open the address it prints, with #plus-20 or #times-5/type behind it
npm run verify        # must end with LICENSE CHECK OK
```

| Is there | Is not there yet |
| --- | --- |
| All thirty-six steps, and several of them mixed in one round, with three answers or typing, and 1, 3 or 5 rounds in a row | |
| A start screen where Pip, the box and the house answer a finger, the name, the icon, a harder question before the grown-ups corner | |
| Reading the sum and the tip aloud, with the voice of the device | |
| A screen to choose a step, with an example sum per step | |
| Settings, the grown-ups corner, a daily limit and breaks | Fourteen more languages |
| Working offline, a bar for updates | |
| Pictures and tips after a mistake, the answer after two | |
| Mistakes that come back, the end card, stamps, the next step | |
| The street with Pip's real steps, on every size of screen; a look of its own for Village, Town and City | |
| Sounds and music, made by code, off at first | |
| English and Dutch, a safe save, the privacy page, tests | |
| Keyboard and screen reader | |
| The checks of the other games: every screen in Chromium and WebKit, a guarded drawing budget | |

## Read, in this order
1. [`AGENTS.md`](AGENTS.md): the rules. Ten minutes, and they hold always.
2. [`docs/plan.md`](docs/plan.md): how to work, the tasks, and which are done.
3. The first task there that is still open: **that one is yours.** [`docs/tasks/T01-start.md`](docs/tasks/T01-start.md) says how to set up your machine.

Read these when a task sends you there, not before:
- [`docs/design.md`](docs/design.md): what the game is and how it behaves
- [`docs/architecture.md`](docs/architecture.md): how the code is split, the save, the budgets
- [`docs/lessons.md`](docs/lessons.md): what went wrong in the earlier games
- [`docs/research/arithmetic.md`](docs/research/arithmetic.md): why these sums in this order

## Where your work goes
Push to `develop` here, without pull requests, until the game is finished (`AGENTS.md`, "Which branch"). A push that changes more than documents runs the checks and publishes the game.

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
| All eighteen steps, with sums, three answers or typing | Settings, grown-ups corner, privacy page |
| A start screen | Working offline, a bar for updates |
| A screen to choose a step, with an example sum per step | The looks of the Town and the City |
| Pictures and tips after a mistake, the answer after two | Fourteen more languages, the name and the real icon |
| Mistakes that come back, the end card, stamps, the next step | |
| The street with Pip's real steps, on every size of screen | |
| Sounds and music, made by code, off at first | |
| English and Dutch, a safe save, tests | |
| Keyboard and screen reader | |

## Read, in this order
1. [`AGENTS.md`](AGENTS.md): the rules. Ten minutes, and they hold always.
2. [`docs/plan.md`](docs/plan.md): how to work, and the 26 tasks.
3. [`docs/tasks/T01-start.md`](docs/tasks/T01-start.md): **your first task.** Do it now.

Read these when a task sends you there, not before:
- [`docs/design.md`](docs/design.md): what the game is and how it behaves
- [`docs/architecture.md`](docs/architecture.md): how the code is split, the save, the budgets
- [`docs/lessons.md`](docs/lessons.md): what went wrong in the earlier games
- [`docs/research/arithmetic.md`](docs/research/arithmetic.md): why these sums in this order

## Where your work goes
Push to `develop` here, without pull requests, until the game is finished (`AGENTS.md`, "Which branch"). GitHub Pages was not on yet when the project was put here: until the owner turns it on (Settings, Pages, Source: GitHub Actions), a push runs the checks and publishes nothing.

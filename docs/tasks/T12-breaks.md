# T12 Play time and breaks

**Goal.** What a grown-up sets in the corner works: a limit for the day, and a break after a number of rounds. Never in the middle of a round.
**Needs.** T11.
**Read first.** `../pips-penguins/src/platform/play-limits.js`, `src/app/play-time.js`, `src/ui/prompts/`, and in `src/app/menus.js` there: `play`, `moreTime`, `giveExtraTime`.

## Files
| File | What |
| --- | --- |
| `src/platform/play-limits.js` | copy from Penguins, unchanged, with `tests/platform/play-limits.test.js` |
| `src/app/play-time.js` | copy, then change: this state has `change`, not `keep` and `store`. Give the state of this game those two functions, as Penguins has them, so that not every second is written |
| `src/ui/prompts/index.js`, `messages.js` | copy from Penguins |
| `src/ui/prompts/own-messages.js` | copy only the key `tired`, for all sixteen languages |
| `src/ui/settings/own-messages.js` | change, see the table |
| `src/app/menus.js`, `src/app/game.js`, `src/main.js` | change |
| `tests/app/play-time.test.js` | new. The one of Penguins needs its fake browser: write a smaller one |

## Steps
1. **A round counts as a "level"** of the engine. Seconds count only while a round is open and the page is visible: call `playTime.add(dt)` from the loop.
2. When a round ends: `playTime.levelDone()` gives `null`, `'break'` or `'limit'`.
   - `null`: the end card as it is.
   - `'break'`: the end card gets one line more, "Pip stretches his legs. You too?" / "Pip strekt zijn poten. Jij ook?", and all its buttons work as always.
   - `'limit'`: the end card shows "Pip is tired" (the text of `prompts.tired`) and one button, for a grown-up, which asks the sum and then gives 15 minutes more. The other buttons are not there.
3. Play on the start screen, when the limit is reached: `prompts.tired(...)`, as Penguins' `menus.js` does.
4. `onExtraTime` of T11 gives 15 minutes more.
5. The corner talks about levels. Own texts here:

   | Key | en | nl |
   | --- | --- | --- |
   | `playTimeHelp` | Pip only gets tired after a round, never in the middle of one. | Pip wordt pas na een ronde moe, nooit midden in een ronde. |
   | `breaks` | Break after this many rounds | Pauze na zoveel rondes |

## Tests
- With a limit of 15 minutes and 15 minutes played, a round that has begun can be finished; after it only the button for a grown-up is there; after the right sum the game goes on.
- A break after 3 rounds comes after round 3 and after round 6.
- Midnight passes: the counter starts again.

## Do not
- No clock and no minutes on any screen that a child sees.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.

**Commit message:** `T12: play time and breaks`

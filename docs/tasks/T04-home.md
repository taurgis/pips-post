# T04 The start screen

**Goal.** The game opens with Pip, its name and one large Play. Two taps from the start to the first sum, one on later visits.
**Needs.** T03.
**Read first.** `docs/design.md` section 6. `../pips-penguins/src/ui/home/start.js` and `home.css` for how the series does it (look, do not copy whole).

## Files
| File | What |
| --- | --- |
| `src/contracts.js` | change first: `PlayCallbacks.onHome`, and `Street.home` |
| `src/ui/home/index.js`, `home.css`, `messages.js` | new |
| `src/app/screens.js` | new: which screen is open |
| `src/render/scene/StreetScene.js` | change: `home()` |
| `src/ui/play/index.js` | change: a home button; `show()` and `hide()` |
| `src/main.js` | change: only wiring, still under 200 lines |
| `tests/app/screens.test.js`, `tests/e2e/home.e2e.mjs` | new |

## What is on it
- Behind everything the street: one house without a number (`?`), Pip sitting or standing before it with his letter. That is `street.next(null)` and nothing more. `street.home()` does it, so that a later task can change it.
- `h1` with the name `Pip’s Post`, `dir="ltr"`, the same in every language. (Task T20 draws it in the letters of the series.)
- One large button, `data-key="play"`, class `btn btn--primary`, drawing `play`, text `home.play` ("Play" / "Spelen"). At least 72 px high.
- Under it one button `data-key="choose"`, text `home.choose` ("Choose sums" / "Kies sommen").
- At the top right: the sound button, `data-key="sound"`, as in the round.

## How it behaves
1. No valid step in the address: the start screen opens. A valid one (`#times-5`): the round starts at once, as now.
2. Play, **first visit** (`state.get().step === ''`): opens the Choose screen. A step tapped there starts the round.
3. Play, later visits: starts a round with the step and the way of last time.
4. In the round, at the left of the top bar: a home button, `data-key="home"`, drawing `home`. It goes back at once, without a question. A round that is left is not kept, and nothing is said about it.
5. `audio.scene('menu')` on the start screen, `audio.scene('street')` in a round.
6. `src/app/screens.js` holds this logic and gets everything handed in: `createScreens({ home, play, choose, game, street, state, audio, onRoom })` with `showHome()`, `play()`, `choose()`. So a test runs it without a page.
7. The street has to fit above the buttons of the start screen: `home` gets a `room()` as `PlayUi` has, and `main.js` asks the one that is open.

## Tests
- `screens.test.js`: rules 1 to 5, with stand-ins that only write down what they are asked.
- Browser: at the four sizes nothing falls off the screen; from a fresh device two taps lead to a sum; after a reload one tap.

## Do not
- No "welcome", no explanation, no tutorial, no "new" labels.
- Do not add a language button or a gear yet: that is T11.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green, `src/main.js` has fewer than 200 lines.
- [ ] You looked at pictures of the four sizes.

**Commit message:** `T04: the start screen`

# R01 Leaving, choosing and stopping during a round

**Goal.** Whatever a child taps while Pip walks or while a card is open, the screen and the round keep telling the same story, and the daily limit holds.
**Needs.** T14. **Comes before every other task that is not done yet.** It has `src/main.js`, `src/app/game.js`, `src/app/screens.js` and `src/ui/play/` to itself.
**Read first.** Those four, `src/render/scene/StreetScene.js`, `src/render/scene/trip.js`. In pips-engine: `docs/how-to.md`, "A game takes the screen of a level", step 3 (the wait of new buttons).

## What is wrong, and how to see it
First write a browser test for each line in `tests/e2e/leaving.e2e.mjs` and see it fail. Then mend it.

| | Do this | What happens | What must happen |
| --- | --- | --- | --- |
| 1 | The daily limit is used up. Start screen, Choose sums, pick a step. Also: the step button in the bar beside the tired card, and `#plus-20` behind the address | A new round starts | The tired card comes, as after Play. A round that is under way may be finished |
| 2 | Right answer, and Home while Pip walks. Wait six seconds | The start screen shows three numbered houses of the next sum | One house with `?` |
| 3 | On the start screen after a round was open: press 1, 2, 3 | The hidden round is answered, and mistakes go into the save | Nothing |
| 4 | Typing. Right answer, and pick another step while Pip walks. Type a digit at once | When the old walk ends, the digit is wiped and the sum comes in again | The new round knows nothing of the old walk |
| 5 | A wrong answer with a key or with Enter on a button, and a wrong answer by typing with Enter on Done | Focus falls on `body` | Focus stays on an answer that can still be given, or on the pad |
| 6 | A round is open and `leftHanded` changes (another tab, `state.change` in a test), at 667x375 and 1024x768 | The buttons lie over the houses | The street goes to the side that is free |
| 7 | Open the settings on the start screen and close them, nothing changed | The street slides and the house is gone for a moment | Nothing moves |
| 8 | Ten taps on the right answer, 120 ms apart | A late tap can answer the next sum | Tapping makes Pip go quicker and never answers a sum the child has not seen |
| 9 | Finish a round with which the day's time is used up | The result and a stamp that was just earned are not shown, the button says only "Grown-up", and Pip cheers | Result and stamp stand on the card, then the tired line. The button reads as on the other tired card: the lock and "Grown-up: more time". Pip does not cheer while he is tired |

## Steps
1. **One door to a round.** `createScreens` gets `tired(again)` and asks `limitReached` itself. `play`, `picked` and `start` all pass through it, so `main.js` no longer asks. When the grown-up gives time, the round that was asked for starts.
2. **A visit has a number.** `game.start()` and a new `game.leave()` raise it. What `street.bring` gives back is ignored when the number has changed. `showHome` calls `leave`. `street.home()` and `street.next()` also end a trip under way without its `onDone`, with Pip in his place.
3. **Keys** count only while `screens.open === 'play'`.
4. **Focus.** Write `aria-disabled="true"` in place of `disabled` on an answer that was tried and on Done without a number, and refuse the tap in the handler. The look stays. After a wrong answer focus goes to the first answer that is left.
5. **Room.** After every change of the save that can move a button (`leftHanded`, `extraClear`, the language): `screens.fit()`.
6. **Closing the settings** draws the start screen anew only after a restored copy or a new start. `showHome` when the start screen is open does not slide the street. The Home button goes one way: it clears the address, and `hashchange` does nothing when the start screen is open already.
7. **New buttons wait:** `createSettle` of `pips-engine/ui/play/settle.js` in place of `src/ui/play/settle.js`, which goes together with its test. `settle.guard` on the dock, `settle.wait` on the three answers at every new sum and on the card with `{ card: true }`. Keys and Home never wait. The browser tests that tap with a finger wait for `:not([data-settling])`.

## Do not
- Do not change the save, the settings or the start screen: that is R02 and R03.
- No confirm question. A round is two minutes at most.
- Do not slow the child down: with 0.6 seconds of waiting, a sum still takes a tap before Pip is back in his place.

## Done when
- [ ] All nine lines have a test that failed before and passes now.
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] Pictures of 1, 6 and 9 at 375x667 and 1024x768 were looked at.
- [ ] `docs/design.md` says what happens with the limit at Choose sums.

**Commit messages:** one a subject, `R01: the daily limit holds everywhere`, `R01: a round that was left stays left`, and so on.

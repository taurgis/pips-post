# T02 Every touch is answered

**Goal.** No tap is lost, and no tap does something the child did not mean.
**Needs.** T01.
**Read first.** `src/main.js`, `src/app/game.js`, `src/ui/play/index.js`.

## Files
| File | What |
| --- | --- |
| `src/main.js` | change |
| `src/ui/base/index.css` | change |
| `src/ui/play/settle.js` | copy from Penguins, same path, unchanged |
| `src/ui/play/index.js` | change |
| `tests/ui/settle.test.js` | new |
| `tests/e2e/round.e2e.mjs` | change: one test more |

## Steps
1. **A second quick tap on something else is dropped.** In `src/main.js`, as the very first lines of `start()`:
   ```js
   guardGhostTaps();
   countSlidTaps();
   ```
   from `pips-engine/ui/base/ghost-taps.js` and `pips-engine/ui/base/slid-taps.js`.
2. **A ring under the finger.** In `src/ui/base/index.css` add `@import 'pips-engine/feel/touch.css';`. In `src/main.js`:
   ```js
   const marks = createTouchMarks({ sound: () => audio.sfx('tick'), calm: () => calm });
   ```
   from `pips-engine/feel/touch.js`. Make it after `audio`. `calm` is declared further down with `let`: move that declaration up, above `marks`.
3. In the `pointerdown` listener of the canvas: when the tap is **not** an answer, show the ring and play the tick. A tap is an answer when `street.moving` is false and `street.houseAt(x, y)` is 0, 1 or 2.
   ```js
   canvas.addEventListener('pointerdown', (event) => {
     const place = street.moving ? -1 : street.houseAt(event.clientX, event.clientY);
     if (place < 0) {
       marks.ring(event.clientX, event.clientY);
       marks.tick();
     }
     game.house(place);
   });
   ```
   `game.house(-1)` still makes Pip hurry while he walks: that is meant.
4. **The end card takes no finger for 0.6 seconds**, because it can come up under a finger that is still tapping. In `createPlayUi`: `const settle = createSettle(document);`, then `settle.guard(end);` once, and at the end of `end(...)`: `settle.wait([next, again, other], { card: true });`.
5. Test for `settle.js`: a button that waits has `aria-disabled="true"`, and after the time it has not. Use small stand-in objects, as `tests/ui/` of Penguins does.
6. Browser test: tap the canvas beside the houses, then expect an element `.pip-ring.is-a` or `.pip-ring.is-b` on the page, and `round.at` still 0.

## Do not
- Do not use the attribute `disabled` for waiting: the button would lose the focus.
- Do not put a ring on buttons. They sink when pressed, and that is their answer.

## Done when
- [ ] `npm run verify` is green. `npm run e2e` is green.
- [ ] On screen: ten quick taps on one answer count as one answer.

**Commit message:** `T02: every touch is answered`

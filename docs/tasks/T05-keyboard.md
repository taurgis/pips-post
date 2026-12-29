# T05 Playing with a keyboard, a switch or a screen reader

**Goal.** Everything works without a finger or a mouse, and a screen reader says what matters.
**Needs.** T04.
**Read first.** `src/ui/play/index.js` (the element `said`), `src/ui/base/index.css`.

## Steps
1. After every `ask` in a round with three answers, the focus goes to the first answer **only when** the focus was on an answer or on nothing (`document.activeElement === document.body`). Never take the focus away from the home, sound or choose button.
2. The keys `1`, `2` and `3` choose the first, second and third answer in a round with three answers. In `game.key`: when `round.way === 'pick'`, and `key` is 1 to 3, give the option at that place. **Only when that option has not been tried yet.** Keep the tried places in `game.js` and empty them in `ask()`.
3. After the end card opens the focus is on its yellow button. That is there already: keep it, and test it.
4. What a screen reader hears, in the one `aria-live` line, and nowhere else twice: the new sum with "letter 3 of 8"; right, with the whole sum; the tip after a mistake; the answer after the second mistake; "all letters are delivered" with how many were right.
5. The canvas keeps `aria-hidden="true"`. Everything a child can do is a real `button`.

## Tests
- `tests/app/game.test.js`: the keys 1 to 3; a tried answer is not taken twice.
- `tests/e2e/keyboard.e2e.mjs`: from the start screen to the end card with only Tab, Enter and Space; a second round with only number keys, Backspace and Enter; the focus is never on `body` after the round has started (ask `document.activeElement`).

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] The report says that no real screen reader was used, if that is so.

**Commit message:** `T05: keyboard and screen reader`

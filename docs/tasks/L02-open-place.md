# L02 The empty place somewhere else in the sum

**Goal.** Sums where the open place is not at the end: `7 + ? = 10`, `8 + ? = 14` and `17 : 5 = ? rest 2`. Proposals 2 and 8 of [`research/belgium.md`](../research/belgium.md), chosen by the owner on 2026-12-30.
**Needs.** L01.
**Read first.** `src/i18n/sums.js`, `src/ui/play/index.js`, `src/core/steps.js`.

## What comes

| | Id | English, Dutch | Sums |
| --- | --- | --- | --- |
| Village, after `minus-10` | **`fill-10`** | Fill up to 10 · Aanvullen tot 10 | `7 + ? = 10`; half of them make 10, the others 5 to 9 |
| Village, at the end | **`fill-20`** | Fill up to 20, past ten · Aanvullen tot 20, met brug | `8 + ? = 14`, always past ten |
| City, the step `rest` | no new step | as it is | half `17 : 5 = 3 rest ?`, half `17 : 5 = ? rest 2` |

**Still one answer, so one house number.** Two empty places in one sum would need a second row of buttons; that is not worth it.

## In the code
- Two new kinds of sum, first in the types of `core/steps.js`:
  - `fill`: `{ op: 'fill', a, b, answer: b - a }`, where `b` is what it must become. Name for the save: `fill 7 10`.
  - `whole`: `{ op: 'whole', a, b, answer: Math.floor(a / b), left: a % b }`. Name: `whole 17 5`.
- `sumOf` reads both back, and refuses `fill 10 7`, `fill 7 7`, `whole 20 5` (nothing is left) and dividing by 0. An older version of the game that meets such a name drops it; it does not break.
- Making them, tried 20,000 times each (39 and 36 different sums; the right answer stands in each place between 28 and 39 times in a hundred):

```js
// fill-10
const b = dice() < 0.5 ? 10 : int(dice, 5, 9); return fill(int(dice, 1, b - 1), b);
// fill-20
const b = int(dice, 11, 18); return fill(int(dice, b - 9, 9), b);
```

- `sumText(sum)` gives only what stands before the answer. Let it give both sides, `{ before, after }`: `7 +` and `= 10`, `17 : 5 =` and `rest 2`. `ui/play/index.js` puts the yellow place between them. `after` is empty for the other sums.
- **Everything that speaks a sum needs the whole of it:** "7 + 3 = 10" after a right answer, not "7 + = 10 3". That is `play.right`, `play.told` and the text for a screen reader. Make one function that gives the whole sum with something in the open place.
- `fitLine` measures the line. `17 : 5 = ? rest 2` must stay on one line at 320 px, also while `10` is typed.
- `ui/choose/examples.js` cuts a sum at its `=`. For `fill` the example is the whole of it: `7 + ? = 10`.

## Pictures, tips and mistakes

| Sum | Picture | Tip |
| --- | --- | --- |
| `fill` up to 10 | the frame of ten: 7 full dots, 3 dashed outlines | "Start at 7 and count on to 10." · "Begin bij 7 en tel door tot 10." |
| `fill` past ten | two frames of ten, the same way | "First to 10: that is 2. Then on to 14." · "Eerst tot 10: dat is 2. Dan verder tot 14." |
| `whole` | the picture of `rest` | that of `rest` |

Likely wrong answers: `fill`: one off, the number that it must become, and the two added up (`8 + ? = 14`: 5, 7, 14, 22). `whole`: one off, two off, what is left over, the number you divide by.

## Do not
- No empty place at the front (`? + 3 = 10`), and none in times or dividing. Seen in school, but it was not asked: write it in the report if a child does well with this.
- No second answer in one sum.

## Done when
- [ ] Tests: both kinds are right, go into the save and come back, have a picture with as many things as the sum says, a tip in every language and three different answers.
- [ ] A round of `fill-10`, `fill-20` and `rest` is played both ways in the browser test, each with a mistake.
- [ ] A test reads what a screen reader hears after a right answer: the whole sum, in the right order.
- [ ] You looked at all three at 320x568, 375x667, 667x375 and 1024x768, and in Arabic order: a sum runs from left to right there too.
- [ ] `docs/design.md` sections 1, 2 and 4 say what is there. `npm run verify`, `npm run e2e` and `npm run screens` are green.

**Commit messages:** `L02: sums with the open place elsewhere`, `L02: the quotient is asked too`

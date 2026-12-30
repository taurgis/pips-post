# L01 The steps that school has and the game had not

**Goal.** Eleven new steps, four old ones that keep only the hard sums, all tables really all, and a tip for dividing that starts from the times table. The owner chose all eight proposals of [`research/belgium.md`](../research/belgium.md) on 2026-12-30; this task does 1, 3, 4, 5, 6 and 7. L02 does 2 and 8.
**Needs.** R04. Not at the same time as M01: both change `core/steps.js` and the Choose screen. Before T15 and T22, so that the new words are read aloud and translated along.
**Read first.** `docs/research/belgium.md`, `docs/design.md` sections 2 to 4 and 6. `src/core/steps.js`, `src/core/hint.js`, `src/core/picture.js`, `src/core/choices.js`.

## The steps, in this order
**No old id changes or goes:** saves hold stamps and sums under it.

| Area | Id | English, Dutch | Sums |
| --- | --- | --- | --- |
| Village | `plus-10`, `minus-10` | as they are | as they are |
| | **`plus-20-easy`** | Plus up to 20, not past ten · Plus tot 20, zonder brug | 13 + 4, 10 + 6, 13 + 7 |
| | **`minus-20-easy`** | Minus up to 20, not past ten · Min tot 20, zonder brug | 17 − 4, 20 − 6; the answer is 10 or more |
| | `plus-20`, `minus-20` | …, past ten · …, met brug | as they are |
| Town | **`plus-100-easy`** | Plus up to 100, not past a ten · Plus tot 100, zonder brug | 40 + 30, 43 + 20, 43 + 5, 42 + 35 |
| | **`minus-100-easy`** | Minus … · Min tot 100, zonder brug | 70 − 30, 68 − 20, 68 − 5, 68 − 25 |
| | `plus-100`, `minus-100` | …, past a ten · …, met brug | **only** with a bridge: 47 + 28, 63 − 27 |
| | `times-2`, `10`, `5`, `4`, `3`, `divide-2-5-10` | as they are | as they are |
| City | **`times-8`, `times-6`, `times-9`, `times-7`** | Table of … · Tafel van … | like the other tables |
| | `times-all` | as it is | the tables of 2 to 10; 6, 7, 8 and 9 twice as often |
| | `divide-all` | as it is | divided by 2 to 10 |
| | `rest`, `times-10-100` | as they are | as they are |
| | **`divide-10-100`** | Divide by 10 and 100 · Delen door 10 en 100 | 340 : 10, 600 : 100 |
| | **`plus-1000-easy`** | Plus up to 1000, not past a ten · Plus tot 1000, zonder brug | 300 + 400, 250 + 300, 345 + 20, 234 + 5 |
| | **`minus-1000-easy`** | Minus … · Min tot 1000, zonder brug | the same kinds |
| | `plus-1000`, `minus-1000` | …, past a hundred · …, met brug | whole tens, **only** with a bridge: 470 + 280 |

8 goes before 6, 9 and 7: it is the double of 4, 6 of 3, 9 is one row less than 10, and 7 is what is left. That order is ours; methods differ. "Brug" is the word of Flemish schools; the example sum on the button says it to who does not know the word.

## Sums that were tried
This was run 20,000 times a step: every new step but the tables has at least 54 different sums (a table has ten), nothing passes the highest number of its area, no easy sum has a bridge, and the right answer stands about as often left, in the middle and right. Take it over, and write it as the file beside it is written.

```js
/** The same dice again until a sum fits. */
const until = (make, fits) => (dice) => { for (;;) { const sum = make(dice); if (fits(sum)) return sum; } };

// plus-20-easy
const a = int(dice, 10, 18); return plus(a, int(dice, 1, 20 - a));
// minus-20-easy
const a = int(dice, 12, 20); return minus(a, int(dice, 1, a - 10));
// plus-100-easy: t tens and u ones, and one of three kinds
const t = int(dice, 1, 8), u = int(dice, 0, 8), more = int(dice, 1, 9 - t) * 10;
//   tens:  plus(t * 10 + (dice() < 0.5 ? 0 : u), more)
//   ones:  plus(t * 10 + u, int(dice, 1, 9 - u))
//   both:  plus(t * 10 + u, more + int(dice, 1, 9 - u))
// minus-100-easy: t from 2 to 9, u from 1 to 9
//   tens:  minus(t * 10 + (dice() < 0.5 ? 0 : u), int(dice, 1, t - 1) * 10)
//   ones:  minus(t * 10 + u, int(dice, 1, u))
//   both:  minus(t * 10 + u, int(dice, 1, t - 1) * 10 + int(dice, 1, u))
// plus-100
until((dice) => plus(int(dice, 12, 89), dice() < 0.5 ? int(dice, 2, 9) : int(dice, 11, 88)),
  ({ a, b, answer }) => answer <= 100 && b % 10 > 0 && (a % 10) + (b % 10) >= 10)
// minus-100
until((dice) => { const a = int(dice, 21, 99); return minus(a, dice() < 0.5 ? int(dice, 2, 9) : int(dice, 11, a - 1)); },
  ({ a, b }) => a % 10 < b % 10)
// divide-10-100
dice() < 0.5 ? divide(int(dice, 2, 10), 100) : divide(int(dice, 11, 60), 10)
// plus-1000-easy: h from 1 to 8 hundreds, t and u from 1 to 8, more = int(dice, 1, 9 - h) * 100, and one of four kinds
//   plus(h * 100, more) · plus(h * 100 + t * 10, more)
//   plus(h * 100 + t * 10 + u, int(dice, 1, 9 - t) * 10) · plus(h * 100 + t * 10 + u, int(dice, 1, 9 - u))
// minus-1000-easy: the same four, h from 2 to 9, t and u from 1 to 9, and never more taken away than there is
// plus-1000 and minus-1000: as they are, with until() and the same two tests on whole tens
```

## Dividing starts from the times table
- Tip for `divide`: "? × 5 = 20. How many rows of 5 make 20?" · "? × 5 = 20. Hoeveel rijen van 5 zijn samen 20?" The signs come from `SIGNS`, not from the text.
- Its picture turns round: **rows of the number you divide by**, so 20 : 5 shows four rows of five, the same picture as 4 × 5. `rows(answer, b)` in place of `rows(b, answer)`.
- `rest` gets the same picture: whole rows of 5, and what is left as diamonds on a row of its own under them. Tip: "How many rows of 5 fit in 17? What is left over?" · "Hoeveel rijen van 5 passen in 17? Wat blijft er over?"
- `divide-10-100` has no rows: the blocks of ten and hundred of `times-10-100`. Tips: "Every hundred is 10 tens." · "Elk honderdtal is 10 tientallen." and for 100 "How many hundreds are in 600?" · "Hoeveel honderdtallen zitten er in 600?"
- Its likely mistakes in `choices.js` are ten times too much and ten times too little, as for times 10.
- School also explains dividing as sharing out. A picture can say one of the two, and this one says what the game asks. Write that in `design.md`.

## Steps
1. `core/steps.js` with its tests. Then `core/choices.js`, `core/hint.js`, `core/picture.js`.
2. `i18n/sums-messages.js` and `ui/choose/examples.js`. An example of an easy step has no bridge, one of a hard step has.
3. The Choose screen grows from 18 buttons to 29. It keeps its look, and **opens with the step of now in sight**. Look at the names on two lines at 320 px.
4. Documents: `docs/design.md` sections 2, 4, 6 and 9 ("eighteen"), `START-HERE.md`, the table of `docs/research/arithmetic.md`, the verdicts and proposals of `docs/research/belgium.md`, and the words "all eighteen" in the tests.

## Traps
- `tests/platform/store.test.js` counts 18 stamps in an old save. That save has 18, and must keep them: the new steps have none. Add a test with all steps in place of changing that number, unless the test makes its list from `STEPS`.
- A sum without a bridge that is still kept under `plus-100` in an old save stays valid. It is asked once more there, which does no harm.
- 1000 on a house, and 1000 : 100 in a sum, at 320x568.

## Do not
- No written methods, no 234 + 125, no new area, no new look, no school years on screen.
- No change to who may choose what: every step stays open.

## Done when
- [ ] Tests hold: no easy step ever has a bridge, `plus-20`, `minus-20`, `plus-100`, `minus-100`, `plus-1000` and `minus-1000` always have one, `times-all` and `divide-all` have every table from 2 to 10, and every step gives eight different sums.
- [ ] A save from before this task keeps its stamps, its last step and its kept sums.
- [ ] You looked at the picture and tip of every new step and of both dividing steps (`npm run pictures -- nl`), and at Choose at 320x568, 375x667, 667x375 and 1024x768.
- [ ] `npm run verify`, `npm run e2e` and `npm run screens` are green.

**Commit messages:** `L01: eleven steps more`, `L01: dividing starts from the times table`

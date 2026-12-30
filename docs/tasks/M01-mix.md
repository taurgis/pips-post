# M01 Several kinds of sums in one round

**Goal.** A child or a parent picks several steps, such as plus up to 100, the table of 5 and dividing, and gets them mixed in one round. The owner asked for it.
**Needs.** R04. Not beside L01: both change `core/steps.js` and the Choose screen. The owner said yes on 2026-12-30, with a ready-made mix in every area.
**Read first.** `docs/design.md` sections 1, 2, 5 and 6. `src/core/steps.js`, `src/core/round.js`, `src/ui/choose/index.js`.

![Choose with a ready-made mix and the button to make one, three steps ticked, and the round](../pictures/mix.jpg)

## How it works
**Ready-made.** Under the steps of every area stands one wide button, "Mixed", with its signs above the word for who cannot read. One tap starts it, as with a step. After it Choose marks it like the step of now.

| Area | Signs | Steps in it |
| --- | --- | --- |
| Village | + − | all four |
| Town | × : | the tables of 2, 10 and 5, dividing by 2, 5 and 10 |
| City | + − × : | all times tables, all division tables, plus and minus to 1000 |

They stand as `mix` in `AREAS`. When L01 gives an area more steps, look at them again: a mix holds what belongs together, not everything.

**Making one.** Above the areas stands one button with a box to tick, "Make your own mix". While it is on the ready-made ones are away, and:
- every step has a box to tick (shape, not only colour), and a tap ticks it in place of starting it;
- each area has a button "All" beside its name: it ticks the whole area, and once more takes it all off;
- Play stays in sight at the bottom. Without a tick it is dimmed and does nothing. With one tick it is a normal round of that step.

It starts with nothing ticked: a tick that is out of sight would come along unasked. After a mix of one's own Choose opens with its ticks. While it is off, everything is as it was: one tap starts a step.

**The round.**

| What | In a mix |
| --- | --- |
| The eight sums | Shared evenly over the steps, every step at least once (with more than eight steps: eight of them). Never three of the same step in a row |
| Name above | "Mixed". A tap opens Choose, as always |
| Picture and tip | Of the sum of now, as always |
| Street and music | One for the whole round: the area with the highest numbers among the steps |
| Sums that went wrong | Kept with their own step. A mix asks up to three of all its steps, and what went wrong in a mix comes back in a round of that step alone too |
| Stamp | None: eight mixed sums say too little about one step |
| End card | Again and the other way of answering. No next step |
| Today's time and breaks | Counts as any round |
| Play on the start screen | Goes on with the mix |

**In the code.** A mix is one text: its steps in the order of `STEPS`, with a plus between them, `plus-20+times-5`. It stands wherever the id of a step stood: `save.step`, `round.step`, the address (`#plus-20+times-5/type`). No new field in the save and no new version. `practiceOf(ids)` writes it, `stepsOf(text)` reads it, `areaOf(text)` gives its street. Each letter knows its own `step`, and `round.kept` holds a list for each step. A new step in `STEPS` needs nothing extra here.

Traps: `stepAfter` of a mix must be null, not the first step. A step that was taken out later must fall out of a saved mix, and the rest must stay.

## Why so
- First one kind, then kinds that belong together, then mixed with what is known: [Leerpunt](https://leerpunt.be/vraagpunt/alle-vragen/duurzame-rekenontwikkeling-lagere-school). So nothing starts mixed by itself, and the game never proposes it.
- The ready-made ones follow what belongs together ([`research/belgium.md`](../research/belgium.md)): plus with minus, then times with dividing, and all four signs only in the City.
- The evidence that mixing helps at this age is thin. Do not promise it to parents.

## Steps
1. The rules: `core/steps.js`, `core/round.js`, their types first, with the tests of the rules in the table.
2. The save, the address, `app/game.js`, `app/state.js`, `app/screens.js`.
3. The Choose screen. On its side (667x375) its title scrolls away while mixing, or two steps are all that is seen.
4. `docs/design.md` sections 1, 2, 5, 6 and 9 and `docs/architecture.md` section 4: say what is there.

## Do not
- No sums with two signs, such as `3 × 4 + 2`. That is another question for the owner.
- No new stamp, no count of mixes, no mix that is proposed.
- No street that changes during a round.

## Done when
- [ ] Every pair of steps, and all together, give eight different sums, shared evenly, never three of a step in a row.
- [ ] A mistake in a mix comes back in a round of that step alone, and the other way round.
- [ ] A mix ends without a stamp and without a next step, and Again gives the same mix.
- [ ] Every area has a ready-made mix of its own steps, which starts at one tap and is marked afterwards.
- [ ] A save with a mix is read back, and one with a step that does not exist loses only that step.
- [ ] A browser test ticks, plays and opens Choose again at 320x568, 375x667, 667x375 and 1024x768.
- [ ] A keyboard and a screen reader can do all of it: each box says whether it is ticked.
- [ ] `npm run verify`, `npm run e2e` and `npm run screens` are green, the last with Choose while mixing as a screen of its own.

**Commit messages:** `M01: the rules of a mix`, `M01: mixing on the Choose screen`

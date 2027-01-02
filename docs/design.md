# What Pip's Post is

**Chosen by the owner:** this concept out of three; the content of the first three years of primary school; three answers to choose from, or typing; the look of the Pip series; names that work in every country instead of school years; and simple, not too hard and not too much of a game.
**Proposed here, not yet seen by the owner:** section 10. Build it as written.

## 1. One round
1. The street slides in. On the card stands a sum with an empty place: `8 + 6 = ?`, or `7 + ? = 10`.
2. **Choose:** three houses, three numbers, and three large buttons with the same numbers. A tap on a house does the same as its button. Only the house itself counts, with a finger's room round it (`render/scene/hit.js`): not the sky, not the ground, and not Pip, who looks at the finger and answers nothing. The picked house answers at once. The right one cheers, in one of three ways that each village has of its own: it moves, its windows light up and small things fly up. A wrong one thinks "hmm" (three dots by the roof) and shakes its head or shrugs, and nothing else. When the answer is typed, the one house does it at OK (`docs/research/touch.md`). **Type:** one house without a number and a number pad.
3. **Right:** the button and the card turn green, Pip walks to the house, posts the letter, and the letter box answers: a flag goes up, a frog swallows. The number stays in the sum, so that the whole sum can be read once more. Then the next street. Three to nearly five seconds, depending on the house and on how he posts it; a tap makes it go faster, it never cuts it off.
4. **Wrong, the first time:** Pip shakes his head, that button greys out, and a picture to count comes up with a short tip. The child tries again. The same sum comes back at the end of the round.
5. **Wrong, the second time:** Pip says the answer. The child still taps or types it, so the right one is always the last thing done.
6. **Eight letters** make a round. At most three sums come back, so a round has 8 to 11. Dots under the sum show how far it is.
7. **The card at the end:** "All letters are delivered", how many were right at once, Again, the next step, and the other way of answering. After a good round with three answers it proposes typing.

**Several kinds mixed.** A round can hold several steps. The eight sums are shared evenly over them, every step at least once (with more than eight steps: eight of them), and never three of one step in a row. The name above is "Mixed". Picture and tip are of the sum of now. The street and the music are those of the area with the highest numbers among the steps. A mix has no stamp and no next step; Again gives the same mix.

**Rounds in a row.** On the Choose screen: 1, 3 or 5 rounds, 1 for who never picked. The number is remembered, as the way of answering is, also when the window is closed without choosing a step (a row under way goes on as it was), and Play, Again, the next step and the other way all start a new row of so many. The name above says "Round 2 of 3" under the step. The card after a round that is not the last has one button, "Next round", and the stamp of that round if it was earned; after a mix or a single step alike. The last card counts the whole row ("22 of 24 right at once") and offers the next step after at most one miss a round. A stamp stays for one round; more rounds earn nothing. Home or Choose ends the row, and nothing is lost. The daily limit and the break reminder count each round as before; the line about a break is offered again after the next round when the child left before the card showed it. Why these numbers: [`research/session-length.md`](research/session-length.md).

The `?` on the card shows the picture and tip without a mistake. It costs nothing and nothing is said of it: the card still counts the sum as right at once. But a round in which it was used earns no stamp, and grown-ups see "with help" beside the step (section 6).

The rules are in [`src/core/round.js`](../src/core/round.js), tested. **There is no clock anywhere.**

## 2. The thirty-six steps

| Area | On screen | Steps, in order |
| --- | --- | --- |
| Village | up to 20 | plus to 10, minus to 10, filling up to 10 (7 + ? = 10); plus and minus to 20 that stay within one ten (13 + 4, 17 − 4); plus and minus to 20 over ten (8 + 6, 13 − 7), filling up past ten (8 + ? = 14) |
| Town | up to 100 | plus and minus to 100 without a bridge (43 + 20, 68 − 25), the same with one (47 + 28, 63 − 27), tables of 2, 10, 5, 4, 3, each followed by dividing by it, then dividing by 2, 5 and 10 mixed |
| City | up to 1000 | tables of 8, 6, 9, 7, all times tables, all division tables, dividing with a remainder, times 10 and 100, dividing by 10 and 100, plus and minus to 1000 without a bridge, the same with one (in whole tens) |

"Bridge" is going past a ten (or, in whole tens, a hundred): the word of Flemish schools. Tables go to 10 rows. 8 comes before 6, 9 and 7: it is the double of 4, 6 of 3, 9 is one row less than 10, and 7 is what is left. Schools differ in that order.

- Every step is open from the start. A child or parent picks what school is doing now. Nothing is locked.
- Exactly which numbers appear is in [`steps.js`](../src/core/steps.js). "All times tables" and "all division tables" have every table from 2 to 10; in "all times tables" 6, 7, 8 and 9 come twice as often.
- `3 × 5` means three rows of five, and the table of 5 is 1 × 5, 2 × 5, 3 × 5. As at school, a table starts at 0 × 5 and a division table at 0 : 5.
- Within a step every sum comes about as often as any other. A round asks a sum with answer 0 (7 − 7, 0 × 5, 0 : 5) once at most.
- The open place is mostly at the end. When filling up it is in the middle: `7 + ? = 10`. With a remainder one half asks what is left over, `17 : 5 = 3 rest ?`, the other how often it fits, `17 : 5 = ? rest 2`. There is always one open place, so one house number.
- Not in it: written methods in columns, fractions, money, the clock, word problems. Do not add them without asking.

Why these steps and this order: [`research/arithmetic.md`](research/arithmetic.md). How they lie beside what Belgian schools teach, and what is missing: [`research/belgium.md`](research/belgium.md).

## 3. The three answers
- The two wrong ones are mistakes that children really make: one off, ten off, a row too few, plus for times, 63 − 27 = 44. See [`choices.js`](../src/core/choices.js).
- They stand from low to high, and the right one is about as often left, middle or right. In the first sketch it was in the middle six times out of ten, which a child finds out. A test guards this.
- No wrong one goes above the highest number of the step: a 12 on a house of "plus to 10" tells that it is wrong. So the highest answer of a step can only stand right, and 0 only left; a round places those first and lets the others fill up.
- Never a joke answer, and never one that cannot be read at a glance.

## 4. The pictures and tips

![A picture for every step](pictures/counting.jpg)

| Sum | Picture | Tip |
| --- | --- | --- |
| plus and minus to 20 | two frames of ten; what is taken away is only a dashed outline | over ten: "Make 10 first: 8 and 2 more. Then another 4." Within one ten: "Start at 13 and count on 4." |
| filling up (7 + ? = 10) | the frames of ten: what is there full, what is still to come dashed | "Start at 7 and count on to 10. How many more is that?" · past ten: "First to 10: that is 2. How many more to 14? Count them together." |
| plus and minus above that | jumps on a number line, first the tens, with a stop at the ten in between. The answer is a `?` | "28 is 20 and 8. The tens first, then the ones." · with only ones, by way of the ten: "Jump to 50 first: that is 3. Then another 3." · one jump: "Start at 43 and jump 20 on." |
| 0 × 5 and 0 : 5 | one row of empty places, dashed | "Not one row of 5. How many is that?" · "There is nothing. How many rows of 5 can you make of that?" |
| times | rows, with a little room after five | "4 rows of 6. Count in jumps of 6." |
| times 10 and 100 | blocks of ten and hundred | "That is 6 tens." · 23 × 10: "Every ten becomes a hundred, every one becomes a ten." |
| dividing | rows of the number you divide by: 20 : 5 is four rows of five, the picture of 4 × 5 | "? × 5 = 20. How many rows of 5 make 20?" |
| dividing by 10 and 100 | the blocks of ten and hundred | "Every hundred is 10 tens. How many tens are in 230?" · "How many hundreds are in 600?" |
| remainder, both ways | whole rows, and under them what is left as diamonds | "How many rows of 5 fit in 17? What is left over?" |

A tip is about this very sum: it names its numbers and the same jumps as the picture, up to the last thing to work out, which it leaves to the child. `tests/core/help.test.js` works all of it out again.

Dividing is explained at school both as sharing out and as "how many times does it fit"; a picture can say only one of the two, and this one says what the game asks: how many rows.

Two looks tell the groups apart in shape too: a full dot, and a dot with a dark heart. The picture is SVG on a card, not 3D. Where the card would lie over the street (above the sum on a phone held upright, beside it on one on its side), the houses glide clear of it and grow a little smaller for that moment, so that every number and roof stays in sight; with calm motion they are there at once. Where hardly any street is left above the card, on a very low phone or above the number keys, everything stays where it was.

## 5. Sums that went wrong come back
The save keeps, for each step, up to twelve sums that were not right at once. The next round of that step starts with up to three of them, mixed among the others. Right at once: it goes. The child is not told, and there is no list of mistakes. A grown-up sees at most six of these sums, and no score (section 6).

A sum of a mix is kept with its own step: a mix asks up to three of all its steps, and what went wrong there comes back in a round of that step alone too.

## 6. The screens
| Screen | What is on it |
| --- | --- |
| **Start** | Pip with an envelope before a house with its letter box, the drawn name, one large Play that goes on with the last step and shows a sum of it, and a button to choose with the number of stamps on it. Above: language, sound, the gear, at the places of the other games. See below. In a browser tab that can show the whole screen, a button for it stands before the speaker (pips-engine `ui/base/fullscreen.js`); the settings have the same as a switch. An iPad has neither, because a drag there would leave the full screen: its settings name the home screen instead. |
| **Choose** | Three areas with their steps, each with a small example sum for who cannot read, and above them the two ways of answering and how many rounds in a row. The step of now is marked, and it is in sight when the screen opens. A step with a stamp shows it. Under the steps of each area a wide button "Mixed" starts a ready-made mix; "Make your own mix" turns every step into a box to tick, with "All" per area and Play in sight below. The rounds scroll with the steps. On a phone on its side the parts above the steps are lower, so that a whole row of steps shows while mixing |
| **The round** | The street above, the sum below it, then the buttons. Above: home, the step (opens Choose), sound. On its side the buttons stand beside the street, so that it gets the height |
| **The end card** | See section 1 |
| **Settings, grown-ups corner, cards** | Those of the engine, as in the other games |
| **How it is going** (first part of the grown-ups corner, behind the sum) | Tiles to see in one look: the last seven days, how many steps go well, how many are being practised, and a question to ask the child. A tap opens the details |

**How it is going** (`app/progress.js`; the page is the engine's, its rules in `docs/parents.md` there). A step *goes well* when at least 7 of the last 8 first tries of it were right (`core/recent.js`; sixteen are kept); a second try says nothing, and a sum that comes back within the same round does not count. A step of a mix counts for that step. A step where one of the last 8 first tries needed the `?` says "with help"; such a sum does not count towards "goes well". Behind "practising" (or behind "goes well" when every step does) stand up to six sums that come back, with their answers, and the question is about one of them, with the tip of the game. Never a score, a percentage, a time per sum or a school year. The button to the corner says "how it is going", so the child knows. Only on this device; starting over erases it.

**What lives on the start screen.** It stands in the area of the last step, and in the Village in another village each time the game opens, and always beside another letter box. A tap on Pip: he looks at the finger, and in turn leaps, waves or posts his letter in one of his six ways, after which he has a new one. A tap on the box sends him there at once; a tap on the house makes it cheer, as a right one does in a round. Beside these a tap only rings and ticks. In the villages where they belong two butterflies fly about and a snail crosses the path; none of it in a round, where nothing may draw the eye from the sum. The camera keeps the whole roof under the name, for every house. With calm motion the butterflies and the snail are still, and Pip only turns to the finger or walks to the box.

**The ready-made mixes** (`mix` in `AREAS`, `core/steps.js`): in the Village plus and minus, the six steps up to 10 and 20; in the Town the tables of 2, 10 and 5 with dividing by 2, 5 and 10; in the City all times tables, all division tables and plus and minus to 1000 with a bridge. The sums with the open place elsewhere are in none. Nothing starts mixed by itself and the game never proposes a mix; that it helps at this age is not well shown, so parents are not promised it.

- The sum is the largest text of the screen. On a phone of 320 px it still fits on one line, `25 : 3 = 8 rest ?` included.
- First visit: Play opens the Choose screen, so that nobody starts with sums that are far too easy or too hard. After that Play goes on with the last step.
- No tutorial.
- Buttons are at least 52 px, the three answers 74 px high.
- **A low phone:** the picture and its tip never reach the buttons of the bar. The drawing shrinks, and on a phone held upright and no more than 600 px high the number keys are 44 px, the tip is smaller and the cards are tighter.
- **Today's time used up:** no new round starts, whichever way it is asked for: Play, a step in Choose (also from the bar of a round), or an address. The tired card of the engine comes, and when a grown-up has added time, the round that was asked for starts. A round under way is finished: its end card shows the result and the stamp, then that Pip is tired and the way to more time. He does not cheer then.
- **Leaving a round** (Home, or another step) ends it at once: nothing of it happens later, and keys count only while a round is open. A last answer that was right still counts.
- **New answers wait 0.6 seconds** before a finger counts, and the houses with them, as the buttons of a card do (`ui/play/settle.js` of the engine). Keys and Home never wait.

## 7. Look
- The soft toy world of the series: rounded shapes, a dark line round things, cream cards with a hard shadow, ink `#173f45`, the letters Bricolage Grotesque for headings and numbers.
- **Village:** small houses; the first of its looks is a green lawn with daisies and round trees, soft hills, a windmill and a few cottages far off. **Town:** taller row houses with stepped gables, against each other, on paving; narrow canal houses with other gables far off. Three looks: along a canal, on market day with stalls and a fountain, and in winter with snow, a frozen canal and a snowman. **City:** higher houses with flat roofs and three rows of windows, a shop here and there; coloured buildings far off. Three looks: a wide road with a tram waiting on its rails and a crossing, a park with a pond and ducks, and a harbour with a boat. Nothing that stands behind or before the street moves in a round.
- **Another street every round:** each round takes a look of its area and one of eight shapes of street (straight, square, bend, winding, slant, slope, hill, zigzag), neither the same as the last time in that area. The Village has sixteen looks (meadow, ghost, farm, Christmas, beach, mountains, igloos, desert, tree huts, mushrooms, sweets, castle, pirates, moon, circus, lantern feast), the Town and the City three each. In the Town and the City the houses stand against each other, so none is turned, and the path stops short of the water or the road. See `docs/tasks/T27-villages.md`.
- **Light and ground (High and Balanced):** shade has the colour of the sky, figures are darker at the foot and have a narrow light rim, Pip and the houses throw a soft shade, the ground has patches of light and dark with a soft shade round all that stands on it, grass grows where the ground is green, and a beach has wet sand, shallow water and foam. All of it stands still. Battery saver shows the flat look of before. No dust or sparks in the air: the sum stays calm.
- House numbers are large, on a cream plate, and turned to the child.
- Pip walks with his own steps from the engine, carries the letter in his mouth (by one long edge, between his jaws and behind his nose, so that it hangs under his snout and his nose stays free; he lifts it level before he posts it), stops to the left of the box and posts it, in one of six ways that each begin with what a real fox does: a push with the nose, up on his hind legs, the leap after a mouse, a throw, a pat with a paw, a look into the slit. With calm motion he only pushes.
- **Many letter boxes:** each round takes six of the 24, in every area (red box, street pillar, birdhouse, toadstool, frog, owl, robot, rocket, treasure chest, pumpkin, teapot, boot, beehive, fish, castle tower, tree stump, present, snail, cactus, milk churn, apple, lighthouse, snowman, cat). Each answers in its own way when the letter is in. That is a pleasure, not a signal: the card says what is right. All come by before one comes back. No box hides the number of its house. See `docs/tasks/T28-letter-boxes.md`.
- **Name:** `PIP’S` small over `POST` large, cream letters with an ink edge and a yellow line, as in the whole series. The T is a red letter box with a face and a letter in its mouth. It stands on the start screen and the loading screen.
- **Icon:** Pip looks out of an envelope with a wax seal, with the print of his paw. The ground is a soft rose, `#f5b5c4`, which must differ from the others of the series: `#173f45`, `#8fd0c2`, `#353c82`, `#1d6f91`, `#c6e9fb`, `#ffc53d`, `#7a4b9d`. The owner chose name and icon out of three proposals.
- Name and icon are drawn in `tools/brand/art.mjs`; `npm run images` makes everything that shows them.
- Calm motion: no sliding street, Pip steps to the house without bouncing, no confetti; a right house only lights its windows, a wrong one only shows its three dots.

## 8. Languages
The sixteen of the engine: Indonesian, German, English, Spanish, French, Italian, Dutch, Polish, Portuguese, Turkish, Russian, Arabic, Hindi, Chinese, Japanese, Korean.

**Signs differ per country, and children are confused by the wrong one.** Keep them in one table per language, as `SIGNS` in [`sums.js`](../src/i18n/sums.js). Starting point, **from general knowledge and to be checked for each language in tasks T22 to T24**:

| Sign | Languages |
| --- | --- |
| `:` for dividing | nl, de, fr, it, pl, ru, id |
| `÷` for dividing | en, es, pt, tr, ar, hi, zh, ja, ko |
| `·` for times | de, pl, ru |
| `×` for times | the others |

- A sum runs from left to right, in Arabic too: give it `dir="ltr"` of its own.
- Digits 0 to 9 everywhere in the first version. Whether Arabic and Hindi children want their own digits is for those tasks to find out.
- "Table of 5": some languages turn the order round (5 × 3). Those tasks check what school there does, and say what they did not find.
- The remainder is a short word or letter (`rest`, `r`). Where it gets long, it goes on a line of its own.
- Names of areas are common words, not brands: Village, Town, City.

**Reading aloud,** for who cannot read yet: the sum as a sentence ("8 plus 6"), and once the picture is open the sum again and then the tip, with a message key for each operation. The answer is never read before it is given. The button stands at the left of the sum, the `?` at the right; it is there when reading aloud is on in the settings, the sound is on, the device has a voice of its own for the language and the sums are written in it (English and Dutch for now; in another language the voice would read English). When the sum does not fit between the two buttons, both go under it, beside the dots.

## 9. Sound and rewards
- Sound as in the series: off until chosen, never needed. A letter that falls in a box, a small tune at the end, a soft low note after a mistake, never a buzzer. The sound button of the start screen asks "Sound on?" until somebody chose; playing a round without answering counts as no.
- **Music:** a calm tune for the start screen and one for each area: Village, Town and City (`src/audio/tunes.js`, four beats in a bar, from AI-made tracks).
- **A stamp for a step:** eight sums right at once, typed, and without the `?`. One stamp a step, thirty-six in all, on the Choose screen. A mix gives none: eight mixed sums say too little about one step. It never goes away, nobody loses it, and the empty places are not shown as missing. That is the only reward.

## 10. Open for the owner
Build it as written, and show it with pictures when it is there.

| Proposed here | What else |
| --- | --- |
| Village, Town, City as names | Other words for "up to 20, 100, 1000" |
| The number line instead of blocks above 20 | The blocks of the first sketch |
| Mistakes come back in a later round | Only within the round |
| A stamp for eight right at once, typed | No reward at all |
| Three looks of the street | One street everywhere |

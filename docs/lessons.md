# Lessons from the other games

What went wrong before, as far as it counts here. The last column names the tasks of [`plan.md`](plan.md) that have to meet it; "kept" means that the code does it already and must go on doing it. The full lists are in `docs/lessons.md` of [Penguins](https://github.com/taurgis/pips-penguins/blob/main/docs/lessons.md) and [Burrow](https://github.com/taurgis/pips-burrow/blob/main/docs/lessons.md).

## What the owner said about earlier games
| Lesson | Task |
| --- | --- |
| **Too elaborate.** Three puzzle ideas for this game were turned down. Plain sums, on the screen, in a pleasant way | all |
| **Too fast.** Movement went too fast for a child to see what happened | kept |
| Animals that slide like statues, or go through things, were turned down. Look at a row of pictures of the whole movement: Pip never walks through a box, a fence or a house | kept, T17, T18 |
| Nothing that looks different goes live without the owner having seen it | all |

## This game
| Lesson | Task |
| --- | --- |
| **The sum in front of the grown-ups corner is what this game teaches.** The engine's gate asks 6 to 9 times 6 to 9, or a plus sum to 116, in words. A child of the City can do that. This game needs a harder one, such as 14 × 7 or 23 × 6 in words: an argument of the engine's gate, by a pull request there | T10 |
| The right answer stood in the middle too often. Keep the test on its place | kept |
| `×` and `:` are not the same everywhere | T22 to T24 |
| A sum in a right-to-left language turned round is another sum: 8 − 3 becomes 3 − 8 | kept, T23 |
| Digits drawn on a canvas before the font is there keep the wrong letters. Wait for the font, with a limit | kept |

## Speed
| Lesson | Task |
| --- | --- |
| **The first level of a visit stuttered on an old iPad:** shapes and shader programs that nobody had drawn yet, and the reverb made whole at the first tap. Draw each kind once behind the start screen, in small steps | T19 |
| Number plates are pictures. Draw one again only when its number changes, and make no new ones while a child plays | kept |
| Two streets exist during the slide. Keep two, and change their houses; do not make new ones | kept |
| The build machine has no graphics chip. It counts calls and long steps, and says nothing about frames per second | all |

## Safari, iOS and text
| Lesson | Task |
| --- | --- |
| Safari before 26 squeezed buttons to nothing: a button there does not stretch what is in it. One line for all buttons, and a look in WebKit | kept, T26 |
| A lookbehind in a regular expression breaks all of iOS 15. So do `roundRect` on a canvas (from 16), `light-dark()` and `Object.groupBy`. `npm run lint:compat` finds most | all |
| Korean words were cut in half, and a button of one long word broke that word. Look at 320 px wide and at a phone on its side, with a long language | T22 to T24 |

## Fingers, save and tests
| Lesson | Task |
| --- | --- |
| No touch is lost. A finger that lands while something moves is answered at once, with a ring if nothing else, and what moves hurries up | T02 |
| A finger that lands while a card slides in did something nobody meant. A card takes no finger for a moment | T02 |
| Two quick taps on an answer count as one. A second finger does nothing | T02 |
| Two tabs: what this tab added is laid on top of what the other stored. A save with something odd in it never breaks the game | T08 |
| Playing by keyboard broke without anyone seeing. A test plays a round with it | T05 |
| `page.waitForFunction` does not wait for a promise. Ask `page.evaluate` in a loop with an end | all with a browser test |
| A function that nobody calls is not done | all |
| Links to conversations slipped into commits of a public repository. Look at `git log -1` before you push | all |

# How long to practise in one go, and how to let a child choose

Collected on 2026-12-30, when the owner asked to choose the number of rounds at the start, and to look up what is known first. Pages and PDFs were read with a tool that summarises, not word for word: read a source yourself before you build a claim on it. The game makes no claim about learning (`AGENTS.md`, rule 11).

## What the sources say
### How long one go should be
| Source | What it says | What kind of thing it is |
| --- | --- | --- |
| [IES practice guide, 2009](https://dwwlibrary.wested.org/files/4775708.pdf), recommendation 6 | About 10 minutes of each session on knowing the basic facts fast; 5 when time is short | Expert panel, "moderate" evidence, about children who struggle. The effects were small and not all significant |
| [XtraMath help](https://home.xtramath.org/support/how-often-should-students-use-xtramath-how-long-is-a-session) | Once a day; a session is about ten minutes | A product's own rule, no research named |
| [Education Week, 2026](https://www.edweek.org/teaching-learning/4-research-backed-tips-for-mastering-math-facts/2026/01) | Short, 2 to 10 minutes, and often, several times a week | A journalist on a review by researchers; the review itself was not read |
| [Rekensprint, University of Amsterdam, 2025](https://pure.uva.nl/ws/files/267685523/NRO_eindrapportage_Rekensprint.pdf) | Planned: 15 minutes, four times a week. Done on average: about 9 minutes, 2.5 times a week, and no clear gain | Trial with 978 children of about 7 to 10. The authors link the weak result to the little practice |
| [Oklahoma State University, 2021](https://openresearch.okstate.edu/entities/publication/f6a09b20-c244-4d7a-b05b-681bf3159d5d) | Short goes spread over the day did better than the same goes close together | Study with 50 children of the third year; only the summary was read |

**No source gives a number of sums or rounds** for children of 6 to 9.

### Letting somebody choose
| Source | What it says | What kind of thing it is |
| --- | --- | --- |
| [Patall, Cooper and Robinson, 2008](https://selfdeterminationtheory.org/wp-content/uploads/2019/10/2008_PatallCooperRobinson_PsychBulletin.pdf) | A choice raised motivation, effort and result; more for children than for adults. A few options; a choice that is pushed works less, and a reward beside it takes the gain away | Meta-analysis of 41 studies, mostly North American |
| the same, on one study in it | Who chose their own pace studied shorter and did worse | One study, most likely with adults: a warning, not a proof |
| [Splash Math help](https://studypad.freshdesk.com/support/solutions/articles/31667-how-many-questions-are-to-be-answered-in-the-play-mode-) | 10 questions unless an adult sets 15 to 100; after a session the child may go on | A product's behaviour (the article is from 2013) |
| [Kahoot! Math Missions help](https://support.kahoot.com/hc/en-us/articles/38885390391837-Math-Missions-How-to-play-and-progress) | No fixed length, it follows how the child does; the child picks the topic, not the length | A product's behaviour |

This is a small look at apps, not a survey of them.

## What we made of it
All of this is our own reading; no source says it.

- A round of eight sums takes **about one to two minutes**. That is an estimate from how long Pip walks and a child thinks, not a measurement with children.
- So the choice is **1, 3 or 5 rounds**: from a go of a minute or two up to about the ten minutes of the guides. Three options, none pushed.
- **One round stays the start**, so nothing changes for who does not choose. Three rounds, about five minutes, sits best in the sources: if the owner wants that as the start, it is one number (`ROUND_CHOICES` and `sanitize` in `src/platform/store.js`).
- The number is remembered, as the way of answering is, so Play on the start screen does the same again.
- **Between two rounds there is a card** with one button to go on. That is a breath, and a child can stop there, or at any moment, without losing anything.
- **No reward for more rounds.** A stamp stays for one round, as before (rule 2).
- Parents have the daily limit and the break reminder; those count as before and can end a row of rounds.

## Not known
Whether a child of 6 reads "3 rounds" the way it is meant, how long a round really takes a child, and whether choosing makes a child play longer or shorter.

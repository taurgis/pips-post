# T28 Many letter boxes, many ways to post

**Goal.** Every round has other letter boxes, and Pip posts his letters in more than one way.
**Needs.** T19, T27, and one small thing in pips-engine: `travelWith` (`fox/travel-moves.js`), so that a game can give Pip movements of its own.
**Read first.** `src/render/boxes/kit.js`, `src/render/pip/posting.js`, `docs/architecture.md` section 6.

## Three things that know nothing of each other
| What | Where | Must keep to |
| --- | --- | --- |
| The village and the shape of its street | `render/places/` | T27 |
| The letter box: 24 of them | `render/boxes/` | stands on its own, its slit between 0.6 and 0.85 high; box and moving part together at most 600 triangles |
| The way of posting: 6 of them | `render/pip/posting.js` | asks only how high the slit is |

So every box can stand in every village, in every shape, and Pip can post in it in every way. A box is one drawing with its house; what moves of it is the one drawing that was the flag. The budget stays as it was.

## The letter boxes
Each answers in its own way when the letter is in. That is a pleasure, not a signal: right and wrong are told by the card, as before.

| Name | Looks like | What it does when the letter is in |
| --- | --- | --- |
| `classic` | the red box on a post | the flag goes up |
| `pillar` | a round street pillar with a cap | the cap nods |
| `birdhouse` | a bird's house | the bird comes out |
| `toadstool` | a red toadstool | the cap jumps |
| `frog` | a frog, its mouth is the slit | swallows |
| `owl` | an owl | turns its head all the way round |
| `robot` | a robot | its aerial spins |
| `rocket` | a rocket on fins | its nose goes up |
| `chest` | a treasure chest | the lid opens over the gold |
| `pumpkin` | a pumpkin | the lid with its stalk lifts |
| `teapot` | a teapot | the lid rattles |
| `boot` | a rubber boot | a flower comes up out of it |
| `beehive` | a beehive | a bee flies round it |
| `fish` | a fish | wags its tail |
| `tower` | a castle tower | the flag goes round |
| `stump` | a hollow tree stump | a rabbit looks out, its ears first |
| `present` | a present | the bow springs up |
| `snail` | a snail | puts out its head |
| `cactus` | a cactus in a pot | its flower opens |
| `milkcan` | a milk churn | the lid tips |
| `apple` | an apple | a worm looks out |
| `lighthouse` | a lighthouse | the lamp turns |
| `snowman` | a snowman | lifts his hat |
| `cat` | a cat | waves its tail and puts it up |

## The ways of posting
Each begins with a movement that a real fox makes.

| Name | What Pip does | From the real fox |
| --- | --- | --- |
| `nose` | puts it in the slit and pushes it on with his nose, twice | a fox pushes food into its hiding place with its nose |
| `upright` | up on his hind legs, front paws on the box | how a fox looks over a fence |
| `pounce` | wiggles, leaps high and comes down nose first | the leap after a mouse under the snow |
| `toss` | swings his head, and the letter flies | how a fox throws up a mouse or a toy |
| `paw` | half in with his mouth, and pats it on with a paw | a fox feels and pats with a front paw |
| `peek` | in it goes, and he looks into the slit, his head to one side | the tilted head of a fox that listens |

With calm motion it is always `nose`. A bag (`render/scene/bag.js`) sees to it that all come by before one comes back.

## Done when
- [x] Every box in every way of posting: the letter goes in at the slit, Pip and his letter go through no box, and his paws and nose stay out of the floor.
- [x] No box hides the number of its house, on any screen, also while it answers.
- [x] The budget test is green without a higher budget, with the heaviest boxes.
- [x] A hurry (a tap) still makes it quicker and cuts nothing off.
- [x] Looked at on 375x667 and 1024x768, in the Village, the Town and the City.
- [x] The owner saw the trial.

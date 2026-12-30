# T27 Many villages

**Goal.** The steps of the Village are not always played in the same village: at least fifteen others beside the one there is, among them a ghost village, a farm and a Christmas village.
**Needs.** T18. The owner sees the list and three trial villages before the rest is drawn.

## How it works
- Every round takes another village, never the same twice in a row. No dates: Christmas comes in summer too. A round keeps its village until it is over.
- Pip, the house numbers, the letter boxes and the sum stay where they are and read as well as before.
- A village can be told from every other in grey and on a phone: by its shapes, not by its colours alone.
- For children of 6 to 9: nothing frightens. The ghosts smile.

## The villages
| # | Village | Houses | Far off | Ground and things |
| --- | --- | --- | --- | --- |
| 1 | Meadow (there) | cottages with a chimney | hills, a windmill | daisies, round trees |
| 2 | Ghost | leaning houses with a witch's hat for a roof, round lit windows | moon, bats, dark hills | pumpkins with a smile, smiling ghosts, bare trees |
| 3 | Farm | barns with a bent roof and crossed doors | silo, big barn, fields in strips | tractor, hay bales, sunflowers, a fence |
| 4 | Christmas | steep roofs under thick snow, lights, wreaths | stars, snowy hills, lit cottages | snow, pines with a star, snowmen, presents |
| 5 | Beach | striped beach huts | sea, lighthouse, sailing boat | sand, parasols, shells |
| 6 | Mountains | wooden chalets with wide roofs and balconies | snowy peaks, cable car | rocks, fir trees, a stream |
| 7 | Igloo | round igloos | icebergs, northern light | cracked ice, a sledge, flags |
| 8 | Desert | flat clay houses with round corners and beam ends | dunes, flat-topped rocks | cactuses, palms |
| 9 | Tree huts | huts on stilts with thatch and a ladder | jungle | big leaves, vines, bananas |
| 10 | Mushrooms | mushroom houses with dots | giant ferns | moss, berries, snail shells |
| 11 | Sweets | gingerbread houses with icing | candyfloss clouds, lollipop trees | candy canes, sweets |
| 12 | Castle | towers with cone roofs and flags | a castle on a hill, a rainbow | cobbles, roses, a well |
| 13 | Pirates | plank houses with a ship's bow | a pirate ship at sea | a jetty, barrels, a treasure chest |
| 14 | Moon | domes with round windows | the earth, stars, a rocket | craters, antennas, a moon car |
| 15 | Circus | striped tents with pennants | a big wheel | balloons, drums, sawdust |
| 16 | Lantern feast | houses with curved roofs | mountains in blossom | red lanterns, blossom trees |

## Files
| File | What |
| --- | --- |
| `src/render/places/villages/parts.js` | what every village is made of |
| `src/render/places/villages/<name>.js` | one short recipe for each village |
| `src/render/places/index.js` | `VILLAGES`: the names and their recipes |
| `src/render/scene/StreetScene.js` | `setArea(area, village)`; let go of the shapes of a village that is left |
| `src/app/game.js` | choose a village when a round starts |

## Steps
1. The list, and Ghost, Farm and Christmas as trials. **Stop: the owner looks.**
2. The other twelve, one recipe each.
3. The choice for each round, with its test.

## Done when
- `npm run verify`, `npm run e2e` and `npm run screens` are green.
- Every village keeps the limits of `tests/render/places.test.js` and of `tests/e2e/budget.e2e.mjs`, and the first download stays under the budget of `docs/architecture.md`.
- Going from village to village adds no shapes to the graphics chip.
- The owner saw the pictures and said yes.

**Commit message:** `T27: many villages`

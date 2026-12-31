# T27 Many villages

**Goal.** The steps of the Village are not always played in the same village: at least fifteen others beside the one there is, among them a ghost village, a farm and a Christmas village. And not always along a straight street.
**Needs.** T18. The owner sees the list and three trial villages before the rest is drawn.

## How it works
- Every round takes a village and, apart from it, a shape: never the same village twice in a row, nor the same shape. No dates: Christmas comes in summer too. A round keeps both until it is over.
- The village gives colours, houses, what stands far off and the loose things. The shape gives where the three houses stand and how the path runs. So 16 villages and 8 shapes make 128 streets.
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

## The shapes
Recht, plein, bocht, slinger, schuin, helling, heuvel and zigzag: `row`, `square`, `bend`, `winding`, `slant`, `slope`, `hill` and `zigzag` in `src/render/places/shapes.js`. A house on a bank keeps its letter box on the ground, so Pip's way stays flat and short. Town and City kept one look and a straight street at first; since 2026-12-31 they take the eight shapes too and have three looks each (`town-looks.js`, `city-looks.js`, `BLOCKS` in `shapes.js`).

## Files
| File | What |
| --- | --- |
| `src/render/places/villages/parts.js` | what every village is made of |
| `src/render/places/villages/<name>.js` | one short recipe for each village; its ground draws the path it is given |
| `src/render/places/index.js` | `VILLAGES`: the names and their recipes |
| `src/render/places/layouts.js` | where houses stand, and the banks under them |
| `src/render/places/ways.js` | the paths, as numbers |
| `src/render/places/shapes.js` | `SHAPES`: a layout with its path |
| `src/render/places/pick.js` | which village and shape a new round gets |
| `src/render/scene/StreetScene.js` | `setArea('village')` picks them; only the street that is shown is loaded |

## Done when
- `npm run verify`, `npm run e2e` and `npm run screens` are green.
- Every village in every shape keeps the limits of `tests/render/places.test.js`: nothing on the path or through a house, Pip on the path. The budget of `tests/e2e/budget.e2e.mjs` holds, and the first download stays under the budget of `docs/architecture.md`.
- Going from village to village adds no shapes to the graphics chip.
- The owner saw the pictures and said yes.

**Commit message:** `T27: many villages`

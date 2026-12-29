# T17 The street of the Town

**Goal.** The steps of the Town are played in a street that looks different from the Village.
**Needs.** T03.
**Read first.** `docs/design.md` section 7. `src/render/scene/houses.js`, `row.js`, `StreetScene.js`. The names that `../pips-engine/src/look/geo.js` exports: `box`, `cyl`, `blob`, `slab`, `soft`, `merge`.

## Files
| File | What |
| --- | --- |
| `src/contracts.js` | change first: `Street.setArea: (area: 'village'\|'town'\|'city') => void` |
| `src/render/places/village.js` | new: moved out of `houses.js` |
| `src/render/places/town.js` | new |
| `src/render/scene/{houses,row,StreetScene}.js` | change |
| `src/app/game.js` | change: `street.setArea(stepOf(step).area)` in `start`, before `ask()` |
| `tests/render/places.test.js` | new |

## Steps
1. **First move, change nothing.** A place is an object:
   ```js
   export const village = { walls: [...], roofs: [...], house: (kind) => geometry, ground: () => geometry, sky: '#bfe9f8' };
   ```
   Move the colours, the house, the trees and the ground of `houses.js` into it. The letter box, the flag and the letter stay in `houses.js`: they are the same everywhere. The pictures before and after must be the same: compare two screenshots pixel by pixel.
2. **Then the Town.** Same places and same sizes at the front: the plate stays at `(0, 1.74, 0.42)` and the box where it is, so that Pip's walk needs no change.
   - Houses: narrow and higher (2.9 instead of 2.35), no gap between them, with a stepped gable (three blocks, each smaller), two rows of windows, a door with a small step.
   - Walls: `#e9b38f`, `#f2d9a6`, `#b9d3d8`, `#e8a79a`, `#d5dfb0`, `#d9c3e6`. Roofs: `#8a4a3a`, `#5d7f96`, `#a35d3f`, `#4f7d74`, `#7a5f9c`, `#8a4a3a`.
   - Ground: paving `#d8cdb8` with a path `#efe3cb`, a low row of trees in tubs, and four or five houses far behind it, as flat blocks in paler colours.
3. The shapes of all places are made at most once, and only when an area is opened for the first time. `setArea` with the area that is there already does nothing.
4. The camera of `fit` must hold the higher houses: `CORNERS` gets the height of the place.

## Tests
- For each place: `house(0..5)` gives geometry without `NaN`; the front is not further than z = 0.76 (measure the bounding box); a house has at most 1,800 triangles and the ground fewer than 6,000.
- After ten changes of area `engine.renderer.info.memory.geometries` does not grow any more.

## Do not
- No downloaded models or textures. No text or flags of a country in the picture.
- Do not touch `trip.js`.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] Draw calls at rest stay under the budget of `docs/architecture.md` section 6.
- [ ] A row of twelve pictures of one whole walk shows that Pip goes through nothing.
- [ ] Pictures at 375x667 and 1024x768, also in grey, went to the owner. **It goes online after the owner said yes.** Until then the Town keeps the look of the Village: one line in `src/render/places/index.js` decides.

**Commit messages:** `T17: the village as a place of its own`, `T17: the street of the town`

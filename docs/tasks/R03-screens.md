# R03 The screens at the level of the series

**Goal.** The start screen, Choose sums, the settings, the round and the end card look as cared for as in the other games, at every size.
**Needs.** R02. It has `src/ui/` and `index.html` to itself.
**Read first.** pips-engine `docs/how-to.md`: "A game takes the start screen" (steps 1, 3 and 5), "A game takes the shared screens" (steps 2 to 4), "A game takes the page and the pictures". In Penguins: `src/ui/base/*.css`, `src/ui/settings/settings.css`, `src/ui/home/`.

## What is wrong
| Where | What | What it should be |
| --- | --- | --- |
| Start screen, 320 and 375 wide | The name touches the top row and lies over a tree | Room of its own, at least 8 px from the buttons, readable on the sky and the trees |
| Start screen, on its side and on a tablet | The name sits on the Play button | At least 12 px between them |
| Top row, all sizes | The sound button is 44 px beside two of 64, and the three touch each other | The engine's `languageButton`, `soundButton`, `settingsButton` and `topRow`: same height, 8 px apart, on a narrow phone only the globe. The sound button asks "Sound on?" until somebody chose |
| Start screen, 320 wide, with the update bar | The bar covers the name | Beside each other |
| Settings and corner | Headings and the help line touch the tiles, choices such as 15 and 30 minutes stick together | The gaps that Penguins has in its own `settings.css` (the engine leaves them to the game) |
| Choose sums | The title, the close button and "three answers or typing" scroll away, and nothing says that there is more below | They stay in sight, with the sign of `ui/base/more-below.js`, as in the settings |
| Choose sums | One word alone on the last line: "Divide by 2, 5 / and 10" | Balanced lines |
| Round, 360 to 390 wide, a sum of two and two digits with a picture button (`26 + 45`) | The card is wider than its row and ends 1 px from the edge of the screen; the `?` button touches the answer box | 12 px at both sides at every width from 320 to 430, in every step, and at least 6 px between the box and the button |
| Picture with nine or ten rows (`9 × 2`, `80 : 10`), phone | The dots are small while the card has room beside them | Lay a high, narrow picture on its side, or let it use the height: dots of at least 9 px |
| Number line with a small jump (`84 − 62`) | Labels lie against each other | At least 6 px between labels |
| End card on a phone on its side, with a stamp or the line about a break | It covers a part of the sound button | It ends below the bar |
| Round | The screen is a `div` | A `main`, so that a screen reader finds it |

## Steps
1. **Style sheets first:** `ui/base/variables.css` and `base.css` import the engine's and keep only what differs. This brings the `--display` rule for languages whose letters the font does not have, and `.notice`.
2. The start screen from `ui/home/parts.js` and `home.css` or `top.css` of the engine. The sound button is the engine's `sound`, so `home-sound` changes in the tests. What the question about sound does is in `docs/design.md`, "Sound".
3. Settings, Choose, the round, the end card.
4. The page: `unsupportedPlugin('Post')` in place of `public/unsupported.js`; `manifest()` and `offline()` of `pips-engine/page/install.mjs` in `vite.config.js`. The `id` `/pips-post/` stays, and so does what is stored for offline: compare `dist/manifest.webmanifest` and the list in `sw.js` before and after.

## Tests
- `tests/e2e/layout.e2e.mjs` measures at 320, 360, 375, 390 and 430 wide, for **the widest sum of each step** and not the first that comes: both sides at least 12 px, no two buttons overlap, no button over a house.
- The start screen at six sizes: no overlap of name, top row, Play and the update bar.
- Each of these rules once with a mistake put in on purpose, to see it fail.

## Do not
- No new name or icon: that is T20. No other look for the street: T17 and T18.
- No game rule changes.

## Done when
- [ ] Every line of the table is gone, with pictures from before and after at 320x568, 375x667, 667x375, 768x1024 and 1024x768.
- [ ] `npm run verify` and `npm run e2e` are green.

**Commit messages:** `R03: the start screen from the engine`, `R03: the settings have their gaps back`, and so on.

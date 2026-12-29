# T03 The screen to choose a step

**Goal.** A child or a parent picks one of the eighteen steps, and how to answer. Until now only the address of the page could do that.
**Needs.** T02.
**Read first.** `docs/design.md` sections 2, 5 and 6. `src/core/steps.js` (`AREAS`, `STEPS`). `src/i18n/sums.js`.

![How it looked in the sketch that the owner chose](../pictures/choose.jpg)

Differences with that picture: every step also has a small **example sum**, for who cannot read yet, and a step with a stamp shows it.

## Files
| File | What |
| --- | --- |
| `src/contracts.js` | change first, in a commit of its own |
| `src/i18n/sums.js` | change: `exampleOf(id)` |
| `src/ui/choose/index.js`, `choose.css`, `messages.js` | new |
| `src/ui/base/index.css` | change: `@import 'pips-engine/ui/base/dialog.css';` |
| `src/ui/play/index.js`, `play.css` | change: the name of the step becomes a button |
| `src/main.js` | change |
| `tests/ui/choose.test.js`, `tests/e2e/choose.e2e.mjs` | new |

## Steps
1. Contract. In `PlayCallbacks` add `onChoose: () => void`, "opens the screen to choose a step".
2. In `src/i18n/sums.js`:
   ```js
   /** One sum that shows what a step is about, for who cannot read its name. */
   const EXAMPLES = {
     'plus-10': 'plus 3 4', 'minus-10': 'minus 7 2', 'plus-20': 'plus 8 6', 'minus-20': 'minus 13 7',
     'plus-100': 'plus 47 28', 'minus-100': 'minus 63 27',
     'times-2': 'times 3 2', 'times-10': 'times 3 10', 'times-5': 'times 3 5', 'times-4': 'times 3 4', 'times-3': 'times 6 3',
     'divide-2-5-10': 'divide 20 5', 'times-all': 'times 7 8', 'divide-all': 'divide 56 7', rest: 'rest 17 5',
     'times-10-100': 'times 6 100', 'plus-1000': 'plus 470 280', 'minus-1000': 'minus 840 260',
   };

   /** "8 + 6". @param {string} id of a step */
   export const exampleOf = (id) => sumText(sumOf(EXAMPLES[id])).split(' =')[0];
   ```
   `sumOf` comes from `../core/steps.js`.
3. `src/ui/choose/index.js` exports one function:
   ```js
   /**
    * @param {{ step: string, way: Way, stamps: string[], onPick(step: string, way: Way): void, onClose?(): void }} options
    * @returns {{ close(): void }}
    */
   export function openChoose(options)
   ```
   - Open it with `openDialog` of `pips-engine/ui/base/dialog.js`: `{ label: t('choose.title'), closeLabel: t('base.close'), cardClass: 'choose', onClose }`. It gives `{ card, close }`. It has the cross, Escape and the focus already. Put your nodes in `card`.
   - From top to bottom: a heading `h2` with `choose.title`; two buttons for the way of answering; then for each of `AREAS`: an `h3` with its name and "up to 20", and a button for each step with that `area`.
   - Way buttons: `data-key="way-pick"` and `data-key="way-type"`, `aria-pressed="true"` on the chosen one. A tap changes only which one is chosen. It does not close.
   - Step buttons: class `btn choose-step`, `data-key="step-<id>"`. In it: the example in a `span` with `dir="ltr"`, the name (`stepName(id)`) in a second `span`. The step of now has `aria-current="true"`. A tap closes the dialog, **then** calls `onPick(id, way)`.
   - A step whose id is in `stamps` gets a third `span` with class `choose-stamp` and the text `choose.stamp` for a screen reader (class `only-read` inside it), drawn in CSS as a round postmark. A step without a stamp shows nothing: **never an empty place**.
4. Texts, `choose.*`:

   | Key | en | nl |
   | --- | --- | --- |
   | `title` | What do you practise? | Wat oefen je? |
   | `pick` | Pick one of three | Kies uit drie |
   | `type` | Type the answer | Zelf invullen |
   | `stamp` | with a stamp | met een stempel |

5. `src/ui/play/index.js`: `name` becomes a `button` with `data-key="choose"`, class `card play-step` and `onClick: onChoose`. In it the name of the step and the drawing `icon('chevronNext', 'play')`, turned a quarter in CSS so that it points down. Its `aria-label` is a new text in `play/messages.js`, `play.choose`: "{step}. Choose another step" / "{step}. Kies een andere stap". In CSS: `pointer-events: auto`, at least 44 px high.
6. `src/main.js`: `onChoose` opens the dialog with what `state.get()` holds; `onPick` calls `game.start(step, way)`. Do nothing on close.
7. While the dialog is open the number keys must not type into the round behind it: in the `keydown` listener, return when `isDialogOpen()` (same engine file).
8. Tests, without a browser: `exampleOf` gives for all eighteen steps, in `en` and `nl`, a text with a sign of `SIGNS` and without `=`; every step appears in exactly one area.
9. Browser test at 320x568, 375x667, 667x375 and 1024x768: open it, check that `document.documentElement.scrollWidth <= innerWidth`, that all eighteen `data-key`s are there, that the last one can be scrolled to and tapped, and that the round is then that step, typed when `way-type` was tapped first.

## Do not
- No school years, no classes, no ages. No locks, no percentages, no "3 of 18".
- Do not make the areas into tabs: everything is on one page that scrolls.
- Keep the address (`#times-5/type`) working. The browser tests use it.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] You looked at pictures of the four sizes, in English and Dutch.

**Commit messages:** `T03: contract for the choose screen`, `T03: choose a step`

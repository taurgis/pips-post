# Architecture

A Vite app without a backend: Three.js (WebGL2), plain ES modules, installable and offline through `vite-plugin-pwa` (the worker is registered from task T14 on). On GitHub Pages at `/pips-post/`, on the same origin as the other Pip games. Everything that the games share comes from pips-engine (section 5).

## 1. How the parts fit

```mermaid
flowchart LR
  Buttons["ui/play (three answers, pad)"] --> Game["app/game.js"]
  House["a tap on a house"] --> Game
  Game -- answer --> Round["core/round"]
  Round -- "right, hint, told" --> Game
  Game --> Street["render/scene (houses, Pip, letter)"]
  Game --> Card["ui/play (sum, picture, tip, end card)"]
  Game --> Audio["audio/"]
  Game --> State["app/state (the save)"]
```

- **An answer goes into `core/round`, and out comes a new round and what happened.** The picture never decides a rule, and the rules never wait for a movement.
- **The sum, the answers and the picture are HTML**, not 3D. So they are sharp, readable aloud, and reachable with Tab, a switch and VoiceOver without anything extra. The canvas is decoration with a shortcut: it has `aria-hidden`, and `ui/board-buttons` of the engine is not needed.
- What a child hears of a screen reader after an answer: "right" or the tip, in one `aria-live` line.

## 2. The contract
[`src/contracts.js`](../src/contracts.js) holds the types that the parts agree on: `Street` (the 3D picture), `PlayUi` and `PlayCallbacks` (the screen of a round), `Outcome`, `Room`. **Read it before you change any of these parts.** Whoever needs another shape changes the contract first, in a commit of its own.

What happens in a round, from tap to next sum:

1. `ui/play` calls `onAnswer(value, place)`, and `main.js` hands it to `game.answer`.
2. `app/game.js` asks `core/round.js`: `answer(round, value, dice)` gives a new round and `'right'`, `'hint'` or `'told'`.
3. Right: `ui.right(...)` and `street.bring(place, onDone)`. When Pip is back, `onDone` asks the next sum with `ui.ask(...)` and `street.next(...)`, or shows the end card with `ui.end(...)` and `street.cheer(tired)`. The round is counted already at the last right answer, so leaving while Pip walks loses nothing.
4. Not right: `street.shake()` and `ui.wrong(...)`, which shows the picture and the tip.
5. In between, `waiting` is true, and every tap only calls `street.hurry()`.

## 3. Folders and import rules

```text
src/contracts.js        the types
src/main.js             under 200 lines: makes the parts and connects them
src/core/               steps, choices, round, recent, picture, hint. Pure
src/app/                game (one round after another), screens (which one is open), state (the save),
                        menus (settings and cards), progress (what the grown-ups corner says), merge-saves (two tabs), address (a step in the link),
                        input (what a finger and a key do), button-sound, recovery and startup-error
                        (pips-engine's, with what differs here)
src/render/scene/       StreetScene, row, ahead (the next streets), houses (what a house is drawn with), letter, plate, trip (Pip's walk), fit (the camera),
                        bag (everything once before anything comes again), hit (what a finger is on), tap, tap-fx, bits (a picked house), light (the richer light)
src/render/boxes/       the letter boxes, each on its own; kit.js holds what they are made with
src/render/places/      what each area looks like: village, town and city, each with what stands far off; index.js says which area gets which.
                        villages/ has fifteen more villages, town-looks.js and city-looks.js two more each of the Town and the City;
                        shapes.js has the shapes of the streets, pick.js chooses a look and a shape for a round;
                        dress.js paints the ground for High and Balanced, with tone.js (its colours), shade-map.js (what stands where),
                        tiles.js, grass.js and shore.js
src/render/engine/, src/render/pip/   a few lines that hand this game's own things to pips-engine; pip/posting.js has the ways Pip posts a letter
src/ui/play/            sum card, three answers, pad, picture as SVG, end card
src/ui/base/            colours, buttons, helpers; mostly pips-engine's
src/audio/              the sounds and the music
src/platform/           store: what is in the save, and under which key; pwa: the worker that makes it work offline
src/i18n/               the languages, the signs, the words that belong to the sums
tests/<same folders>/   tests/e2e/ runs in a browser; tests/tooling/ guards the rules below
tools/                  the checks of pips-engine, screens.mjs (every screen looked at) and pictures.mjs
```

The privacy page is built from `tools/privacy/` into `privacy.html`; it opens from the grown-ups corner, and says only what this game does.

Tasks add: `src/ui/choose/` (T03), `src/ui/home/` (T04), `src/shared/` (T08), `src/ui/settings/` (T11), `src/ui/prompts/` (T12), `src/render/places/` (T17), `tools/privacy/` (T13), `tools/brand/` (T20).

Checked by `tests/tooling/`, mostly with pips-engine's rules (`testing/code-rules.js`, `page-rules.js`):
- `core/` and `shared/` import only themselves: no DOM, no Three.js, no `Math.random()`. The dice come in as an argument.
- `render/`, `audio/` and `platform/` do not import each other. Only `main.js` and `app/` import everything.
- Every module keeps the names of `tests/tooling/modules.test.js`. No button is under 44 px. Nothing of Pip's Penguins is left in what is shipped.
- A folder in `ui/` uses itself, `ui/base/`, `i18n/`, `core/` (the types and pure functions), `shared/`, `contracts.js` and the engine's `ui/`.
- No file of this game names `localStorage`: only `platform/store.js` asks the engine's store for it, and nobody clears it.
- `platform/` imports the engine's `platform/`.
- No file in `src/` over 400 lines.

**Messages:** each feature has its own `messages.js`; Dutch and English there, `messages-{west,middle,asia}.js` for the others where one file would pass 400 lines. **Styles:** each feature its own CSS file. **Browser tests** find buttons by `data-key`, never by text.

## 4. The save
Key `pip-post.v1`, with `pip-post.v1.backup`. The storing, the backup, the copy, putting back and starting again are the engine's (`platform/store.js`); `src/platform/store.js` says what is in the save. A text is `{ game: 'pips-post', version, checksum, data }`, and the name is part of the checksum.

Saves and copies from before the engine's store were `{ game, version, data, seal }`. They are read as they are (`beforeEnvelopes`), and written in the new form at the next change. `tests/platform/old-saves.json` holds four of them; never write that file anew.

| Field | |
| --- | --- |
| `step`, `way`, `inARow` | What was last practised, `pick` or `type`, and how many rounds in a row were asked for (1, 3 or 5; a save without it says 1). No `step`: the first visit. A mix is one text, its steps in the order of `STEPS` with a plus between them (`plus-20+times-5`, `practiceOf` in `core/steps.js`); a step that is gone falls out of it |
| `kept: { [step]: string[] }` | Sums to ask again, as `keyOf` gives them (`"times 7 8"`), twelve a step at most. Read back with `sumOf`, which refuses anything else |
| `stamps: string[]` | Steps with a stamp |
| `rounds: { [step]: number }` | Rounds finished, only to know which steps were ever done. Never shown as a score |
| `recent: { [step]: string }` | The last sixteen first tries of a step, `1` right at once, `h` right at once with the `?`, `0` not (`core/recent.js`). For "How it is going" only |
| `playLog: { [day]: [seconds, rounds] }` | The days before today, the last 28 with play (the engine's `platform/play-log.js`) |
| `muted: true` | Sound starts off |
| `soundChosen`, `mix`, `locale`, `localeChosen`, `quality`, `calm`, `extraClear`, `readAloud`, `leftHanded`, `parental`, `playToday` | The settings and today's counters, as in Penguins |

- Only `app/state.js` stores the save (pips-engine's `app/state.js` with this game's `chose`, `keepSums` and `finished`); `app/menus.js` hands the engine's menus the store's copy, put back and start again. Never raise `VERSION` on its own: a new field needs no new version, but a line in `sanitize()`, with a test, and one in `fresh` when starting again empties it. A field that two tabs may both add to also needs a line in `app/merge-saves.js`.
- Two tabs: `stamps` are put together, `rounds` takes the higher number (after starting again in one tab, only what the other played since), `kept` is taken for each step from the tab that changed it, and today's play time is added up. Every other field goes to the tab that changed it.
- A round that is left half done is not kept. It is two minutes at most.

## 5. Where code comes from
**pips-engine**, pinned to a full commit in `package.json`: version 0.50.0, `3fd436888bc1c5f9f70a51f9c6d0e3a30682d712` (moved in T11, T10, R04, T28, for the page "How it is going", for the engine's mending of 0.46.1 and 0.47.0, for the fox's knees and elbows, and for the richer light). Leave it, unless a task says otherwise. `ui/base/gate.js` asks the engine for its harder grown-ups question (`hardChallenge`), because this game teaches the usual one. Its `docs/how-to.md` has a section for each part:

| What | Section in the engine's how-to |
| --- | --- |
| Pip, his poses and steps, and movements of this game's own (`travelWith`) | A game takes the engine |
| Renderer, light, quality, warm-up | A game takes its board from the engine; A game holds a steady pace |
| Extra clear | A game lets its board stand out; A game offers Extra clear |
| Trees, houses far off, painted land | A game takes what its places are made with |
| Music, effects, reading aloud | A game takes the sound |
| Start screen: top row, name, Play | A game takes the start screen |
| Icons, launch images, pictures of the game (`tools/brand/`, `npm run images`) | A game takes the page and the pictures |
| Settings, grown-ups corner, dialogs, the update bar | A game takes the shared screens; A game takes the update bar |
| The save, its copy, two tabs | A game takes the save; A game takes the platform and app parts |
| State, preferences, loop, play time, what lies over the game (`app/around.js`), the back button | A game takes the state and the menus |
| Ring and tick | A game answers |
| A browser that is too old, the manifest, what is kept offline (`vite.config.js`) | A game takes the page and the pictures |
| Rules of the code and the browser tests (`tests/tooling/`, `tests/e2e/game.mjs`) | A game takes the test kit |
| Every screen looked at (`tools/screens.mjs`) | A game looks at its screens |

**Pip's Penguins** (MIT, same author), commit `05f6a7b062d929ef2c05592ddfd53f766ac1648a`. The tasks say which files to copy from it. Do not take anything of floes, penguins, water, guests, levels, the map or the board buttons.

## 6. Budgets
The floor is Safari/iOS 15 on an iPad Air 2. This picture is small, so it stays far under what the other games allow:

| Quality | Draw calls | Triangles per frame | Pixels | Shadows, lines |
| --- | --- | --- | --- | --- |
| High | 60 | 110,000 | ratio up to 2 | both |
| Balanced | 55 | 70,000 | ratio up to 2, at most 1.2 million pixels | shadows; lines on Pip, houses and letter |
| Battery saver | 35 | 36,000 | ratio 1, at most 0.8 million pixels | no shadows |

- At the start of this plan the Village took, at 1024x768: 39 calls and 34,700 triangles at rest and 53 and 40,900 during the slide on Balanced; 27 and 25,000, and 32 and 27,200, on Battery saver.
- Since R04 a house and its letter box are one drawing: at most 42 calls on High and Balanced and 28 on Battery saver, in every area, during the slide (`tests/e2e/budget.e2e.mjs` holds the table above).
- Counted with shadow and line passes, during the slide, when two streets are seen. Pip alone takes up to about 50,000 triangles on High.
- The three places (T17, T18), at 1024x768: 23,700 to 36,100 triangles at rest, and during the slide at most 44,800 on Balanced and 31,300 on Battery saver, both in the Village.
- Many villages (T27), all 128 streets on Battery saver at 1024x768: at most 30 calls and 34,800 triangles during the slide. The shapes of a village take about 0.4 s (at most 0.6 s) on a machine slowed six times; since T19 they are made ahead (`scene/ahead.js`). Only the street that is shown is kept, and the next one (17 to 19 shapes each); while the Choose screen is open one of each area. The download grew by about 21 kB compressed. Not measured on a real iPad.
- The Town and the City take other looks and shapes too (2026-12-31): every look stays under the same budgets (`tests/e2e/budget.e2e.mjs`). The ground of every place lies in six bands (`land()`): as one slab it was drawn over paths and houses in a browser without a graphics chip.
- Many letter boxes (T28): a letter box is one drawing with its house, and what moves of it is one more, as the flag was: at most 600 triangles together (`tests/render/boxes.test.js`). With the six heaviest boxes in every village: at most 30 calls and 35,900 triangles during the slide on Battery saver, so there is next to no room left there: a heavier house or box needs a lighter one elsewhere.
- The richer light and the dressed ground (High and Balanced, 2027-01-01): at 1024x768 at most 51 calls and 49,000 triangles during the slide. A material that wears the light draws about 7% slower also with it off, so `scene/light.js` puts it on only when a quality asks for it: a game that starts on Battery saver is drawn as before. The ground is painted with its highest triangles first, so that nothing under them is painted at all: without that a picture took about a fifth longer to draw, with it no longer than before (software drawing; not measured on a real iPad). It is made in steps between pictures, none longer than a house.
- The six houses of an area share their shapes. The next street is made ahead, the ground and then a house at a time: that of the area that is played behind the start screen and from the end of a round while Pip cheers, that of the next step too when it lies in another area, and one of each area while the Choose screen is open, so that going to another area does not hitch. What is not ready when a round starts is made then; the others are dropped. A number plate is a small canvas that is drawn again only when its number changes; no plate and no shape is made between the first sum and the end card.
- Measured for T19 (`docs/progress/T19.md`): long steps and programs, on a slowed machine, not on an iPad.
- No step over 50 ms on the page; prepare behind the start screen. No shader program is made between the first answer and the end card.
- Nothing moves: nothing is drawn, apart from Pip's breath at 30 a second, and on the start screen the butterflies and the snail (`scene/home-life.js`).
- First download at most 1.5 MB compressed.
- The space of the street: at 375x667 with three answers at least 40% of the height; the houses together as wide as the screen allows.

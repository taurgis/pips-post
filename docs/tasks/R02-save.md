# R02 The save, two tabs and the menus from the engine

**Goal.** A copy that a grown-up puts back works at once, two tabs lose nothing, and the code for it is the engine's, as in the other games.
**Needs.** R01.
**Why now.** T08 and T09 were built when the pin was 0.25.0, which did not have these parts. T11 moved the pin to 0.39.1, which has them all.
**Read first.** pips-engine `docs/how-to.md`: "A game takes the platform and app parts", "A game takes the save", "A game takes the state and the menus". In Penguins: `src/platform/store.js`, `src/app/state.js`, `src/app/merge-saves.js`, `src/app/menus.js`.

## What is wrong
| | Do this | What happens | What must happen |
| --- | --- | --- | --- |
| 1 | Grown-ups corner, Saves, put a copy back | "Put back" stands there, but language, stamps and settings stay. The next change mixes both saves | All of it is there at once, and only what was in the copy |
| 2 | Start again in one tab while another is open | The other tab brings stamps and rounds back | They stay gone |
| 3 | Play in two tabs | Today's play time of one tab is lost, so the limit comes too late | They are added up |
| 4 | An older version of the game meets a save of a newer one | Not looked at | As the engine's store does it |

## Files
| File here | What it becomes |
| --- | --- |
| `src/platform/store.js` | the key, `sanitize()` and the call of `createStore` of `platform/store.js`; the settings from `createFields().settings` of `platform/save-fields.js` |
| `src/app/merge-saves.js` | `createMerge({ counts: 'levels', fields })` of `app/merge.js`: `stamps` with `mergeList`; `rounds` and `kept` for each step, looking at `base` too |
| `src/app/state.js` | `createState` of `app/state.js`, with this game's `chose`, `keepSums` and `finished` on top. `mute` goes: only a test uses it |
| `src/app/preferences.js`, `src/app/loop.js` | gone, or a few lines around the engine's |
| `src/app/menus.js` | `createAround` of `app/around.js`: reset, copy, more time, tired. It needs `createBackNavigation` of `platform/back-navigation.js`, so the first part of T16 is done here |

## The trap: saves that exist
The game has been online since T07. **A save from before must stay readable, and a copy that was kept before too.** The engine writes `{ game, version, checksum, data }`; this game wrote `{ game, version, data, seal }`, with another sum. Keep the key `pip-post.v1` and version 1. Say to `createStore` what the old text looks like (`beforeEnvelopes`), and note that it hands the **whole** old envelope to `sanitize`: check the old `seal` there and take `data` out. A damaged old save still falls back on the backup.

1. Before you change anything: write four saves with the code of now (empty, half full, full, one with a wrong `seal`) into `tests/platform/old-saves.json`.
2. The first test reads all four with the new code and compares every field.
3. `muted` and `soundChosen` hang together in the engine's `settings()`. Compare the outcome for all four combinations with the code of now, and keep what a child hears the same.

## Steps
The save first, in a commit of its own, with nothing else in it. Then two tabs, then the menus, then the loop and the preferences. After each: `npm run verify`.

## Tests
- Browser: play, open the corner, copy, start again, put the copy back **through the buttons**, and see the language, the stamp in Choose and the calm switch. Not through the test hook.
- Browser: two pages of one context. Start again in one, answer in the other: nothing comes back. Play time of both is added up.
- `withSettings` in `tests/e2e/settings.e2e.mjs` goes to the same address with a `#`, so **the page never loaded anew** although the tests say it did. Use `page.reload()`, and look again at everything that rested on it.

## Done when
- [ ] The four lines above have a test, and old saves are read.
- [ ] No file here does what the engine does; `npm run deadcode` is clean.
- [ ] `npm run verify` and `npm run e2e` are green. Tests that only saw the copies are gone, and the report accounts for each.
- [ ] `docs/architecture.md` sections 3 to 5 say how it is now.

**Commit messages:** `R02: the save from the engine, old saves stay readable`, `R02: two tabs`, `R02: the menus from the engine`

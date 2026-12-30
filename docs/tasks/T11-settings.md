# T11 Settings and the grown-ups corner

**Goal.** The gear opens the settings of the series: language, sound, calm motion and so on, and behind the sum in words the corner for grown-ups.
**Needs.** T09. T10 before release.
**Read first.** `../pips-engine/docs/how-to.md`, section "A game takes the shared screens". The type `SettingsCallbacks` at the top of `../pips-engine/src/ui/settings/index.js`. In Penguins: `src/ui/settings/`, and the call of `createSettings` in `src/app/menus.js`.

**The screens exist already, in the engine. You write no settings page. You give it words, colours and callbacks.**

## Files
| File | What |
| --- | --- |
| `src/ui/base/dialog.js`, `src/ui/base/gate.js` | new, a few lines, as in Penguins, but with `import 'pips-engine/ui/base/register.js'` instead of `./register.js` |
| `src/ui/settings/index.js`, `messages.js`, `settings.css`, `corner.css` | copy from Penguins |
| `src/ui/settings/own-messages.js` | new, see step 2 |
| `src/app/menus.js` | new: makes the settings and hands in the callbacks |
| `src/ui/home/index.js` | change: a globe (`data-key="language"`) and a gear (`data-key="settings"`) |
| `src/main.js` | change: wiring |
| `tests/app/menus.test.js`, `tests/e2e/settings.e2e.mjs` | new |

## Steps
1. Copy the files. In the two style sheets, take out what is about penguins or snow. Colours come from `src/ui/base/variables.css`. Add `--gate-pad-low: 52px;` there.
2. Own words, **only these three**, in `en` and `nl`. Everything else comes from the engine:

   | Key | en | nl |
   | --- | --- | --- |
   | `resetQuestion` | All stamps and practised sums go away. The settings stay. | Alle stempels en geoefende sommen verdwijnen. De instellingen blijven. |
   | `installSubtitle` | Play Pip’s Post like a real app, even offline. | Speel Pip’s Post net als een echte app, ook offline. |
   | `cornerHint` | For parents: time limits, saves. | Voor ouders: speeltijd, bewaren. |

   Then open every page of the settings and the corner and read all texts. Where a text of the engine says "level", "puzzle" or something that does not exist here, add your own text for that key.
3. The callbacks:

   | Callback | What it does here |
   | --- | --- |
   | `getSave` | `() => state.get()` |
   | `onChange(patch)` | `state.change(patch)`. When `patch.muted === false`: also `audio.sfx('button', { keep: true })`. A patch with `muted` also sets `soundChosen: true` |
   | `onReset` | `state.reset()`, then the start screen |
   | `onExport`, `onImport`, `storageWorks` | the functions of T08 |
   | `hasVoice`, `onVoices` | `() => false`, `() => {}` until T15 |
   | `onSfx` | `audio.sfx` |
   | `installWay`, `offlineReady`, `onInstall`, `onInstallChange` | `() => 'browser'`, `() => false`, `() => {}`, `() => {}` until T14 |
   | `crashAvailable` | `() => false`, always |
   | `privacyPage` | leave it out until T13 |
   | `onExtraTime` | `() => {}` until T12 |
   | `onLayer` | `() => () => {}` until T16 |
   | `onClose` | the start screen draws itself again |

   The third argument of `createSettings`: `{ extraClear: true }`.
4. `openSettings(name)`: `settings.open('settings')` for the gear, `settings.open('language')` for the globe. In a round there is no gear, only home and sound.
5. The number keys do nothing in the round while a dialog is open (`isDialogOpen()`, done in T03).

## Tests
- Browser, at the four sizes: the settings open and nothing is cut off; the language changes the words at once and after a reload; the corner asks a sum in words, a wrong answer does not open it, the right one does. (Read the numbers with the engine's own `makeChallenge`: hand in `Math.random` that repeats, or read the module state through the test hook. Do not add a back door to the game.)
- "Start again" keeps the settings and clears the stamps, after the question.
- A copy that is exported on one device can be put back on a fresh one.

## Do not
- Do not write a settings page of your own. Do not change files in `node_modules`.

## Done when
- [x] `npm run verify` and `npm run e2e` are green.
- [x] You looked at every page of the settings at 375x667 and 1024x768, in Dutch and English.

**Commit message:** `T11: settings and the grown-ups corner`

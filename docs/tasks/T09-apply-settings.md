# T09 The settings do what they say

**Goal.** Every stored setting changes the game at once, and after a reload. There is no screen for them yet: that is T11.
**Needs.** T08.
**Read first.** `src/main.js`, `../pips-penguins/src/app/preferences.js`.

## Steps
1. New file `src/app/preferences.js`: `applyPreferences(save, parts)`. It is called at the start and on every change of the state. It gets the parts handed in.

   | Field | What happens |
   | --- | --- |
   | `locale` | `setLocale(save.localeChosen ? save.locale : detectLocale())`. The screens listen with `onLocale` already |
   | `calm` | `applyCalm(save.calm)`, and what that returns goes to `street.setCalm` and to the ring of T02 |
   | `mix`, `muted` | `audio.setVolumes(save.mix)`, `audio.setMuted(save.muted)` |
   | `quality` | `engine.setQuality(save.quality)`, **only when it changed**: setting `auto` again undoes what the engine worked out by itself |
   | `extraClear` | `engine.setExtraClear(isExtraClear(save.extraClear))`, with `isExtraClear` of `pips-engine/ui/base/contrast.js` |
   | `leftHanded` | the class `left-handed` on `document.documentElement` |

2. Left-handed, in `play.css`: on a wide screen the buttons stand at the left and the street at the right; on the pad, wiping and Done change places; the `?` stands at the left of the sum. The sum itself does not turn round. `room()` in `ui/play/index.js` assumes that the buttons are at the right: give it both cases.
3. Look up the exact names in the engine first: `../pips-engine/docs/how-to.md`, sections "A game takes its board from the engine", "A game lets its board stand out" and "A game offers Extra clear". When a name in the table above does not exist there, use the one in the how-to and correct this file.
4. `onSystemCalm` and `onSystemContrast` (of the engine) apply the settings again.
5. Take what now happens twice out of `main.js`.

## Tests
- `tests/app/preferences.test.js`: each row of the table, with stand-ins; `quality` twice the same is passed on once.
- Browser: for each setting, write a save with it, reload, and check one thing on the page (the class, the language of a button, the side of the buttons at 667x375 and 1024x768).

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] Pictures of left-handed at 375x667, 667x375 and 1024x768, looked at.

**Commit message:** `T09: the settings do what they say`

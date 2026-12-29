# T08 The save, complete

**Goal.** All settings can be stored, a copy can be made and put back, and two tabs do not wipe each other's stamps.
**Needs.** T04.
**Read first.** `src/platform/store.js`, `src/app/state.js`, `docs/architecture.md` section 4, `../pips-penguins/src/platform/store.js`.

## Files
| File | What |
| --- | --- |
| `src/shared/settings.js`, `src/shared/play-time.js` | copy from Penguins, unchanged |
| `src/platform/store.js` | change |
| `src/app/merge-saves.js` | new |
| `src/app/state.js` | change |
| `tests/platform/store.test.js`, `tests/app/state.test.js` | change |
| `tests/app/merge-saves.test.js` | new |

## Steps
1. Add these fields to `sanitize()` and to the `Save` typedef. Each falls back on its own when its value is odd:

   | Field | What is allowed | Otherwise |
   | --- | --- | --- |
   | `soundChosen` | `true` | `false` |
   | `mix` | `{ master, music, sfx }`, each a number from 0 to 1 | the value of `DEFAULT_VOLUMES` in `shared/settings.js` |
   | `localeChosen` | `true`, and only when `locale` is in `LOCALE_IDS` (`i18n/index.js`) | `false` |
   | `locale` | one of `LOCALE_IDS`, only with `localeChosen` | `'en'` |
   | `quality` | one of `QUALITY_CHOICES` in `shared/settings.js` | `'auto'` |
   | `calm`, `extraClear`, `leftHanded` | `true` | `false` |
   | `readAloud` | `false` | `true` |
   | `parental` | `{ limitMin, breakEvery }`, from `LIMIT_CHOICES` and `BREAK_CHOICES` in `shared/play-time.js` | `0` |
   | `playToday` | `{ day: 'YYYY-MM-DD', seconds, bonus, levels, sinceBreak }`, whole numbers from 0 | `{ day: '', 0, 0, 0, 0 }` |

   `mix`, `parental` and `playToday` can be taken over from Penguins' `store.js`: the functions `mix`, `parental`, `playToday` and `count`. **Leave out** `crashReports` and `crashPromptDismissed`: this game has no crash reports.
2. **Do not raise `VERSION`.** An old save simply lacks the new fields, and `sanitize()` fills them in.
3. Three functions more on the store: `exportText()` (what `pack` gives for the save of now), `importText(text)` (`'ok'`, `'invalid'` or `'storage_failed'`), and `works()` (whether a store and a read back succeeded). An import that is not whole changes nothing.
4. `reset(save)`: `step`, `kept`, `stamps` and `rounds` go back to empty. All settings, `parental` and `playToday` stay.
5. `src/app/merge-saves.js`: `mergeSaves(base, ours, theirs)`. `base` is what this tab last read or wrote. Start from `theirs`; a field that differs between `base` and `ours` takes `ours`. Then three exceptions: `stamps` are put together; `rounds` takes the higher number for each step; `kept` is merged for each step apart, in the same way as a field.
6. `state.js`: before every write, read what is stored. When it is not what this tab wrote last, merge. Listen to the `storage` event of the window (hand the window in, so that a test can). Penguins' `app/state.js` shows how (`catchUp`).
7. `state.js` gets `change(patch)` for the settings and `onChange(listener)`.

## Tests
- Every odd value of the table above, one by one, and a save that is `null`, a text, a list, half of a save, and a save of another Pip game (`game: 'pips-penguins'`): each gives a save that works, and a broken main copy is read from the backup.
- Two states on one storage: each earns another stamp; after both have written, both stamps are there.
- `reset` keeps the settings.

## Done when
- [ ] `npm run verify` is green.
- [ ] The import test still says that only `platform/store.js` touches `localStorage`.

**Commit message:** `T08: the save, complete`

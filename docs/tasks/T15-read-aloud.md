# T15 Reading aloud

**Goal.** A child who cannot read yet can hear the sum and the tip, with the voice of the device.
**Needs.** T11.
**Read first.** `docs/design.md` section 8, last part. The top of `../pips-engine/src/audio/read-aloud.js`. `../pips-engine/docs/how-to.md`, "A game takes the sound", step 4.

## Steps
1. In `src/main.js`:
   ```js
   const reader = createReader({
     getLocale,
     isEnabled: () => state.get().readAloud,
     isMuted: () => state.get().muted,
   });
   ```
   `createReader` comes from `pips-engine/audio/read-aloud.js`.
2. New texts in `src/i18n/sums-messages.js`, under `sums.say`: a sentence for each operation. **Words, not signs**, because a voice reads `:` and `−` wrong or not at all:

   | Key | en | nl |
   | --- | --- | --- |
   | `plus` | {a} plus {b} | {a} plus {b} |
   | `minus` | {a} minus {b} | {a} min {b} |
   | `times` | {a} times {b} | {a} keer {b} |
   | `divide` | {a} divided by {b} | {a} gedeeld door {b} |
   | `rest` | {a} divided by {b} is {whole}. How many are left over? | {a} gedeeld door {b} is {whole}. Hoeveel blijven er over? |

   `sumSpoken(sum)` in `src/i18n/sums.js` gives the sentence.
3. A button on the sum card, at the left (the `?` is at the right), 44 px, drawing `read`, `data-key="read-aloud"`. It reads the sum; when the picture is shown, it reads the tip. It is **only there when** `reader.canSpeak()` is true and the setting is on: ask again after `reader.onVoices(...)` and after a change of language or sound.
4. A new sum, home, and a right answer stop a voice that is still speaking.
5. `hasVoice` and `onVoices` of T11 come from the reader now.
6. **Never read the answer** before it is given. After the second mistake the tip says it: that may be read.
7. The sum card has room at both sides now: look again at the widest sums at 320 px. When it gets too tight, both buttons go under the sum, beside the dots.
8. The privacy page gets its paragraph about reading aloud back, in all sixteen languages of `tools/privacy/`: it was left out while the game did not read. Take it from the same files of Pip’s Penguins, where it follows the paragraph about progress, and change the date of every section.

## Tests
- `sumSpoken` for all steps in both languages has no sign of `SIGNS`, no `{` and not the answer (compare for `7 × 8`: no 56).
- With a stand-in voice: the button is there; without one it is not.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green, `layout.e2e.mjs` included.
- [ ] The report says on which device it was heard, or that nobody heard it.

**Commit message:** `T15: reading aloud`

# T21 The sound, by ear

**Goal.** The owner has heard the sounds and the music, and they are as loud as in the other games.
**Needs.** T07.
**What is there.** `src/audio/`: eight sounds and four themes: `menu`, `village` and `town` play a written tune (`tunes.js`), `street` is the City and is made up by the engine. They were checked by tests, **but nobody has heard them in the game yet**. At their `level` in `themes.js` all four measure between −23.6 and −22.1 LUFS.

## Steps
1. `tools/sound-levels.mjs` calls `soundLevels` of `pips-engine/sound/levels.mjs` with the four themes and the sounds of `src/audio/effects.js`. Measured once already: `wrong` is nearly silent on the speaker of a phone (−36 LUFS there) and a little too loud on the whole (−23). Put the targets beside the sounds as `target`, in LUFS:

   | Sound | `target` |
   | --- | --- |
   | `right`, `done`, `stamp` | −20 |
   | `wrong` | −25 |
   | `letter`, `button` | −23 |
   | `key` | −27 |
   | `tick` | −33 |

   The music lies between −25 and −21. Change `trim` of a sound, and the weights in `LAYERS`, until the tool finds nothing more. Never change the targets to get there.
2. Make a page `tools/sounds.html` with `soundBoard` of `pips-engine/sound/board.js`: one button for each sound and each theme, only for `npm run dev`. It does not go into the build.
3. Ask the owner to listen to it on a phone or tablet: is a mistake kind enough, is the key of the pad pleasant the twentieth time, is the music calm. Work in what they say.

## Do not
- No recordings, no sound files, no voices that are not of the device.
- The tunes come from AI-made tracks. `README.md` and `public/THIRD_PARTY_NOTICES.txt` say so, and must keep saying so.

## Done when
- [ ] The owner has heard it and says it is good.
- [ ] `npm run verify` is green.

**Commit message:** `T21: how loud everything is`

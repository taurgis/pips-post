# T16 When something goes wrong

**Goal.** The back button of the device, two fingers, a lost picture and an error at the start all end well.
**Needs.** T11.

## Files, all to copy from Penguins, at the same path
| File | Change |
| --- | --- |
| `src/platform/back-navigation.js` and `tests/platform/back-navigation.test.js` | none |
| `src/app/zoom.js` and `tests/app/zoom.test.js` | none |
| `src/app/button-sound.js` and `tests/app/button-sound.test.js` | none |
| `src/ui/base/no-zoom.css` | take out the lines with `.home-field`, `.home-colony-list` and `.play-card`; import it in `ui/base/index.css` |
| `src/ui/base/notice.js` | no `brand.js` here: hand in the emblem of `index.html`, `` `<svg class="brand-pip" viewBox="0 0 120 130" aria-hidden="true"><use href="#pip-emblem"/></svg>` `` |
| `src/app/recovery.js`, `src/app/startup-error.js` | the name of the game in the message for the console |

## Steps
1. **Back.** `const back = createBackNavigation();`. A round, the Choose screen, the settings, the sum for grown-ups: each is a layer (`back.push(kind, onBack)` gives a function that takes it off again). Back closes the top one. On the start screen back leaves the app. `onLayer` of T11 is `back.push`.
2. **Zoom.** `watchZoom(document, window.visualViewport)` at the start.
3. **A soft sound for every button.** `watchButtons(document, () => audio.sfx('button', { keep: true }))`. In `button-sound.js` the list `OWN_SOUND` is, for this game: `sound`, `read-aloud`. The three answers and the keys of the pad have their own sounds too: leave out buttons with class `play-option` and `play-key`.
4. **Lost picture.** `watchContext(canvas, { onLost, onRestored })`: stop the loop, start it again, and call `loop.redraw()`.
5. **Error at the start.** Put `start()` in a `try` and `catch` (it is `async`: use `.catch`) that calls `showStartupError(error)`.

## Tests
- Browser: from the start screen into a round, into Choose, back, back: the start screen is there again, and nothing of the round.
- Browser: `canvas.getContext('webgl2').getExtension('WEBGL_lose_context')` can lose and restore the picture. After it a sum can still be answered.
- A thrown error at the start shows the notice with a button to load again.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.

**Commit message:** `T16: back, zoom, a lost picture, an error at the start`

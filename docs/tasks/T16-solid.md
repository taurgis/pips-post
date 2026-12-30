# T16 When something goes wrong

**Goal.** The back button of the device, two fingers, a lost picture and an error at the start all end well.
**Needs.** R02, which brings in `createBackNavigation`.
**Read first.** pips-engine `docs/how-to.md`, "A game takes the platform and app parts". Everything here is in the engine: nothing is copied.

## Files
| From pips-engine | Here |
| --- | --- |
| `platform/back-navigation.js` | there since R02 for the menus; now for every screen |
| `ui/base/zoom.js`, `platform/zoom.js` | `guardZoom` at the start of `src/main.js` |
| `app/button-sound.js` | `src/app/button-sound.js`: `watchButtons(page, press, { own, settles: true })` |
| `app/recovery.js` | `src/app/recovery.js`: `watchContext` with this game's own `showNotice` |
| `app/startup-error.js` | `src/app/startup-error.js`: `showStartupError(error, 'the name of the game')` |

The notice shows Pip above the words, as in the other games: the emblem of `index.html`, `` `<svg class="brand-pip" viewBox="0 0 120 130" aria-hidden="true"><use href="#pip-emblem"/></svg>` ``.

## Steps
1. **Back.** A round, the Choose screen, the settings, the sum for grown-ups: each is a layer (`back.push(kind, onBack)` gives a function that takes it off again). Back closes the top one. On the start screen back leaves the app.
2. **Zoom.** Two fingers on two buttons do not zoom; the grown-ups corner does.
3. **A soft sound for every button.** `own` is, for this game: `sound`, `read-aloud`, the three answers and the keys of the pad, which have a sound of their own.
4. **Lost picture.** Stop the loop, start it again, and call `loop.redraw()`.
5. **Error at the start.** `start()` is `async`: `.catch(showStartupError)`.

## Tests
- Browser: from the start screen into a round, into Choose, back, back: the start screen is there again, and nothing of the round.
- Browser: `canvas.getContext('webgl2').getExtension('WEBGL_lose_context')` can lose and restore the picture. After it a sum can still be answered.
- A thrown error at the start shows the notice with a button to load again.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.

**Commit message:** `T16: back, zoom, a lost picture, an error at the start`

# T20 The name and the icon

**Goal.** The name in the letters of the series, a real icon, and pictures for installing and for the README.
**Needs.** T07. **The owner chooses.**
**Read first.** `../pips-penguins/tools/brand/` (all four files) and `index.html` there.

**What the owner chose (2026-12-30):** the T of POST is a letter box with a face, and on the icon Pip looks out of an envelope with a wax seal. The steps below are the proposal of before. What was made: [`../progress/T20.md`](../progress/T20.md).

## Steps
1. **Icon first.** Make three drawings as SVG and show them beside each other to the owner, at 180, 96 and 48 px, next to the icons of the other games:
   - A: the one of now, `public/favicon.svg` (Pip holds an envelope before him);
   - B: Pip's face larger, the envelope with its seal in his mouth;
   - C: the envelope large, with Pip's face as the seal.
   Ground colour `#f5b5c4`. It must differ from the seven colours that `docs/design.md` section 7 names. Wait for the choice.
2. **The name.** `PIP’S` small above `POST` large, as outlines of Bricolage Grotesque 800, so that it looks the same on every device. The `O` of POST may be the seal of an envelope, when it still reads as an O at 200 px wide. The letters `PIP’S` are ready in `tools/brand/name.mjs` of Penguins (`TOP`).
   For `POST`: get the outlines out of the font file in `node_modules/@fontsource-variable/bricolage-grotesque` with a tool such as `opentype.js`, which you use once outside this project and do not add to `package.json`.
3. `tools/brand/` as in pips-engine `docs/how-to.md`, "A game takes the page and the pictures": `makeImages` and the picture helpers come from the engine, `art.mjs` and the list of pictures are this game's own. Take nothing of the penguins, and add the script `"images": "node tools/brand/make-images.mjs"`. It writes the icons, the launch images for iOS, and the pictures for the install window and the README.
4. Put the name on the start screen as an SVG in the `h1`, with the text `Pip’s Post` for a screen reader.
5. `README.md`: the name, one picture, what it is, that there are no ads and no tracking, the licence, and how to run it. No names of people, no claims about schools.

## Done when
- [ ] The owner has chosen the icon.
- [ ] `npm run images` gives the same files twice.
- [ ] `npm run verify` and `npm run e2e` are green.

**Commit message:** `T20: the name and the icon`

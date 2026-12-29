# T23 Four languages: Polish, Turkish, Russian and Arabic

**Goal.** Every text of the game in Polish, Turkish, Russian and Arabic.
**Needs.** T22. All texts in English and Dutch are final: ask the owner whether that is so.
**Read first.** `docs/design.md` section 8. How Penguins keeps its texts: `src/ui/home/messages*.js`.

## Steps
1. For each feature with a `messages.js` (`i18n/sums-messages.js`, `ui/play`, `ui/choose`, `ui/home`, `ui/settings/own-messages.js`, `ui/prompts/own-messages.js`): a new file `messages-middle.js` beside it, imported and spread into the default export of `messages.js`. The language codes: `pl`, `tr`, `ru`, `ar`.
2. **One language at a time, all files of it, then the next.** Keep every `{a}`, `{b}`, `{step}` exactly as it is, and use each of them as often as English does.
3. Write for a child of 7: short sentences, familiar form of address, the words that a school there uses for plus, minus, table and remainder.
4. **The signs.** Fill `SIGNS` in `src/i18n/sums.js` for these languages. Starting point:

   | | times | divide |
   | --- | --- | --- |
   | `pl`, `ru` | `·` | `:` |
   | `tr`, `ar` | `×` | `÷` |

   Look each one up: a school site, a ministry or a publisher of school books in that country. Write the source in your report. When you find nothing, write "not found" and keep the starting point.
5. **The times tables.** Is `3 × 5` there part of "the table of 5" or "the table of 3"? Look it up as well. When it is the table of 3: do not change the sums, write it in the report and ask the owner.
6. `sums.sum.rest` (the word between the whole and what is left over) is a letter or a very short word: `17 : 5 = 3 rest ?` has to fit on one line at 320 px.
7. **Arabic runs from right to left, a sum does not.** `.play-line`, `.play-three`, `.play-pad`, `.play-drawing` and every example sum have `dir="ltr"` already. Look at each screen in Arabic: the top bar, the settings and the end card do turn round. A test: in Arabic `8 − 3 =` stands with the 8 at the left (compare the `getBoundingClientRect().left` of a `Range` round the 8 and round the 3).
8. A tip with a number in it (`{a} rows of {b}`) needs plural forms in Polish, Russian and Arabic. A text may be `{ one, few, many, other }`, chosen by `{count}`: see the top of `../pips-engine/src/i18n/index.js`. Easier: word it so that no plural is needed.


## Tests
- `tests/i18n/complete.test.js` (change: four languages more): every language of this task has exactly the same keys as English, with the same `{names}` in them, and no text is empty or equal to the English one, apart from a list of words that really are the same.
- `tests/e2e/layout.e2e.mjs` for the longest of these languages, at 320x568 and 667x375.

## Do not
- No school years or classes in any language. Add the words of these languages for "grade" and "class" to the test in `tests/tooling/imports.test.js`.
- Do not write that a native speaker has read it when that is not so.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] You looked at the start screen, Choose, a mistake and the end card in each language, at 375x667.
- [ ] The report has a table: language, signs, source, who read it.

**Commit message:** `T23: texts in Polish, Turkish, Russian and Arabic`

# T22 Six languages with Latin letters

**Goal.** Every text of the game in German, French, Spanish, Portuguese and Italian, and in Indonesian.
**Needs.** T16. All texts in English and Dutch are final: ask the owner whether that is so.
**Read first.** `docs/design.md` section 8. How Penguins keeps its texts: `src/ui/home/messages*.js`.

## Steps
1. For each feature with a `messages.js` (`i18n/sums-messages.js`, `ui/play`, `ui/choose`, `ui/home`, `ui/settings/own-messages.js`, `ui/prompts/own-messages.js`): a new file `messages-west.js` beside it, imported and spread into the default export of `messages.js`. The language codes: `de`, `fr`, `es`, `pt`, `it`, `id`.
2. **One language at a time, all files of it, then the next.** Keep every `{a}`, `{b}`, `{step}` exactly as it is, and use each of them as often as English does.
3. Write for a child of 7: short sentences, familiar form of address, the words that a school there uses for plus, minus, table and remainder.
4. **The signs.** Fill `SIGNS` in `src/i18n/sums.js` for these languages. Starting point:

   | | times | divide |
   | --- | --- | --- |
   | `de` | `·` | `:` |
   | `fr`, `it`, `id` | `×` | `:` |
   | `es`, `pt` | `×` | `÷` |

   Look each one up: a school site, a ministry or a publisher of school books in that country. Write the source in your report. When you find nothing, write "not found" and keep the starting point.
5. **The times tables.** Is `3 × 5` there part of "the table of 5" or "the table of 3"? Look it up as well. When it is the table of 3: do not change the sums, write it in the report and ask the owner.
6. `sums.sum.rest` (the word between the whole and what is left over) is a letter or a very short word: `17 : 5 = 3 rest ?` has to fit on one line at 320 px.
7. German words are long: this is the language to look at small screens with.


## Tests
- `tests/i18n/complete.test.js` (new): every language of this task has exactly the same keys as English, with the same `{names}` in them, and no text is empty or equal to the English one, apart from a list of words that really are the same.
- `tests/e2e/layout.e2e.mjs` for the longest of these languages, at 320x568 and 667x375.

## Do not
- No school years or classes in any language. Add the words of these languages for "grade" and "class" to the test in `tests/tooling/imports.test.js`.
- Do not write that a native speaker has read it when that is not so.

## Done when
- [ ] `npm run verify` and `npm run e2e` are green.
- [ ] You looked at the start screen, Choose, a mistake and the end card in each language, at 375x667.
- [ ] The report has a table: language, signs, source, who read it.

**Commit message:** `T22: texts in German, French, Spanish, Portuguese and Italian, and in Indonesian`

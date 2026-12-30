# The help after a mistake, checked (2026-12-30)

`Status: done`

**Checked:** about 22,000 sums, every step, tip against sum against picture (`tests/core/help.test.js`). In the built game every step and two mixes were answered wrong twice, by choosing and by typing, and what stood on the screen and was read aloud was worked out again from the sum on the screen: 375x667, and choosing also at 320x568, 667x375 and 1024x768. The numbers and pictures were right everywhere.

**Mended, in the words:**
- "That is 1 tens" for 1 × 10.
- Tips that stopped halfway: "Make 10 first: 8 and 2 more" now says what comes after it, and so does going back to 10.
- 46 + 7 only said "Start at 46 and jump on". It names the ten in between now, as the line does: "Jump to 50 first: that is 4. Then another 3."
- "First the tens, then the rest": the second number is split in words, and "the rest" is "the ones". In Dutch "rest" is also what is left after dividing.
- 23 × 10 said what becomes of the tens and not of the ones.
- Filling up asks how many were added: answering with the number that was counted to is a likely mistake.

**Not checked:** a real voice, a real child, a teacher. A tip is the same whatever wrong answer was given.

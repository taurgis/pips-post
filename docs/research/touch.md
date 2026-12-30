# What a house does when a child touches it

Asked by the owner: a touch on a house gave no answer of its own. Looked up on 30 December 2026.

## What others say
- Google, [Designing engaging apps](https://developers.google.com/building-for-kids/designing-engaging-apps): give feedback with sound and pictures after the child acts, keep it positive after a wrong tap and let the child go on quickly, and use only what is needed.
- Joan Ganz Cooney Center, [best practices for preschoolers](https://joanganzcooneycenter.org/publication/best-practices-designing-touch-tablet-experiences-for-preschoolers/) (a summary of a Sesame Workshop paper): show, do not only tell; children who cannot read need the picture.
- Neither page gives times. The 0.9 s here is our own choice.

## What was made of it
- **At once:** the house answers at the touch, before Pip sets off.
- **The same for right and wrong.** The game already says which with sound and on the card; the house only says "you touched me". So a wrong tap earns nothing extra, and nothing is taken away.
- **Short:** 0.9 s. It never holds up the next answer.
- **Three things at once:** a move of the house, its windows or lamps go on (with little strokes of light, so it is not only a colour), and small things fly up. Every village, the Town and the City have their own mix (`src/render/places/taps.js`).
- **The number stays readable:** what flies up is drawn under the number plate.
- **Calm motion:** only the lights go on.
- **Neighbours:** a house that rocks draws itself a little thinner, so that it never reaches into the house beside it.

## Not known
Nobody watched a child touch these. Whether children start tapping houses for fun instead of answering is worth watching in the child test.

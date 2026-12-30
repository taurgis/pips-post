# What a house does when a child touches it

Asked by the owner: a touch on a house gave no answer of its own. Later the same day: more than one animation per kind of house, and another one for a wrong answer. Looked up on 30 December 2026.

## What others say
- Google, [Designing engaging apps](https://developers.google.com/building-for-kids/designing-engaging-apps): give feedback with sound and pictures after the child acts, keep it positive after a wrong tap and let the child go on quickly, and use only what is needed.
- Joan Ganz Cooney Center, [best practices for preschoolers](https://joanganzcooneycenter.org/publication/best-practices-designing-touch-tablet-experiences-for-preschoolers/) (a summary of a Sesame Workshop paper): show, do not only tell; children who cannot read need the picture.
- Neither page gives times. The 0.9 s here is our own choice.

## Right beside wrong
- The first version did the same for right and wrong, so that a mistake earned nothing extra. The owner wanted the two to differ, so that rule is gone. What stays: a wrong answer must never be the more fun one, or a child picks it on purpose.
- Neither page below was found to study that risk. It is our own care.
- Benton and others, [a critical look at feedback in early reading games](https://discovery.ucl.ac.uk/id/eprint/10041423/1/A%20Critical%20Examination%20of%20Feedback%20in%20Early%20Reading%20Games%20camera%20ready.pdf) (CHI 2018): right answers got sound and colour, wrong ones mostly "try again", few gave help that fits the mistake, and games that punish can take away the wish to go on. Read in part.
- Harvard's Reach Every Reader, [feedback in games for preschoolers](https://reacheveryreader.gse.harvard.edu/review-of-feedback-in-edutainment-games-for-preschoolers-in-the-usa): most games only say right or wrong. Only the summary was read.

## What was made of it
- **At once:** the house answers at the pick, before Pip sets off or the help opens. The house on the start screen answers a tap as a right one does.
- **Right:** a glad move, the windows or lamps go on (with little strokes of light, so it is not only a colour), and small things fly up. Every village, the Town and the City have three of these of their own (`src/render/places/taps.js`). They take turns, never the same twice in a row.
- **Wrong:** a thought with three dots appears by the roof, "hmm, not here", and the house slowly shakes its head or shrugs. No lights, nothing that flies, and less movement than any right one (`tests/render/tap.test.js`). Nothing sad, broken or red. It is the same in every village: nothing to collect by being wrong.
- **The help stays in front:** the house is done in 0.9 s, and the picture and the tip on the card stay.
- **The number stays readable:** what flies up is drawn under the number plate. The thought stands above the plate, or beside it at the one house, and clear of it and of the buttons on a phone and a tablet (`tests/e2e/thought.e2e.mjs`). Where the help card lies over the houses (the one house on a phone, all of them on the smallest phone), it lies over part of the thought too.
- **Calm motion:** nothing moves. Right: the lights go on. Wrong: the thought appears.
- **Neighbours:** a house that rocks draws itself a little thinner, so that it never reaches into the house beside it.

## Not known
Nobody watched a child with these. Worth watching in the child test: whether children pick a wrong house to see it shake its head, or tap houses for fun instead of answering.

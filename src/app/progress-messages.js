/** @file The texts of "How it is going". English and Dutch; tasks T22 to T24 add the other fourteen languages. */
import { registerMessages } from '../i18n/index.js';

registerMessages('progress', {
  en: {
    well: 'Goes well',
    wellHelp: 'At least 7 of the last 8 sums right at once.',
    busy: 'Practising',
    stamp: 'Stamp',
    back: 'These sums come back',
    backHelp: 'The game asks them again by itself.',
    askSum: 'How do you work out {sum}?',
    askTip: 'Let your child explain it. The game says: “{tip}”',
    askAny: 'Which sum did you think up something clever for?',
    askMore: 'Let your child explain it.',
  },
  nl: {
    well: 'Gaat goed',
    wellHelp: 'Minstens 7 van de laatste 8 sommen meteen juist.',
    busy: 'Oefent nog',
    stamp: 'Stempel',
    back: 'Deze sommen komen terug',
    backHelp: 'Het spel vraagt ze vanzelf opnieuw.',
    askSum: 'Hoe reken jij {sum} uit?',
    askTip: 'Laat je kind het uitleggen. Het spel zegt: “{tip}”',
    askAny: 'Bij welke som bedacht jij iets slims?',
    askMore: 'Laat je kind het uitleggen.',
  },
});

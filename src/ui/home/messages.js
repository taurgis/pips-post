/** @file The texts of the start screen: the shared ones of pips-engine, with this game's own. */
import shared from 'pips-engine/ui/home/messages.js';
import { mergeMessages } from '../../i18n/index.js';

const own = {
  en: {
    name: 'Pip’s Post',
    choose: 'Choose sums',
  },
  nl: {
    name: 'Pip’s Post',
    choose: 'Kies sommen',
  },
};

export default mergeMessages(shared, own);
